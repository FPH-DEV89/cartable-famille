"use strict";
const B = "https://nsejfmvmlgpnvcikyyub.supabase.co";
const ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5zZWpmbXZtbGdwbnZjaWt5eXViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzODAzMjIsImV4cCI6MjExMTk1NjMyMn0.Oc0sC22jrSkJRM0f_o6XwgDU5sRMh2j1mhVOSH37PV0"; // clé publique anon (les droits réels passent par le code famille côté base)
const SUBJECTS = { "Français": ["#FDE8DC", "#B84A14"], "Maths": ["#DCEAFB", "#1E56A0"], "Histoire-Géo": ["#FEF3C7", "#92400E"], "Sciences": ["#DCFCE7", "#166534"],
  "Anglais": ["#EDE9FE", "#5B21B6"], "Arts": ["#FCE7F3", "#9D174D"], "Musique": ["#E0E7FF", "#3730A3"], "Sport": ["#CCFBF1", "#115E59"], "Autre": ["#F3ECE0", "#4B5563"] };
const COLORS = ["#E8763A", "#3A7BD5", "#3FAE6A", "#9B6BD6", "#E36E9A"];
const EMOJIS = ["🎒", "🦊", "🐼", "🦁", "🐸", "🦄", "🚀", "🌟", "🎨", "⚽", "🦖", "🦋"];
const $ = (s) => document.querySelector(s);
const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const app = $("#app");
let K = localStorage.getItem("cartable_k") || "";
let TOK = sessionStorage.getItem("cartable_tok") || "";

// ---------- réseau
class Forbidden extends Error {}
async function rpc(fn, args = {}) {
  const r = await fetch(`${B}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  const t = await r.text(); const d = t ? JSON.parse(t) : null;
  if (!r.ok) { if (/forbidden/.test(d?.message || "")) throw new Forbidden(); throw new Error(d?.message || "Erreur réseau"); }
  return d;
}
async function edge(body, form) {
  const r = await fetch(`${B}/functions/v1/cartable`, { method: "POST", headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, ...(form ? {} : { "Content-Type": "application/json" }) }, body: form || JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401) throw new Forbidden();
  if (!r.ok) { const e = new Error(d.error || "Erreur"); e.data = d; throw e; }
  return d;
}
const P = () => ({ k: K, tok: TOK }); // identifiants parent

// ---------- accès (code famille via lien #k=… ou invitation #i=…)
async function gate() {
  const m = location.hash.match(/^#([ki])=([A-Za-z0-9]{16,64})$/);
  if (m) {
    try {
      if (m[1] === "k") K = m[2]; else K = await rpc("cartable_invite_consume", { token: m[2] });
      localStorage.setItem("cartable_k", K);
    } catch { history.replaceState(null, "", location.pathname); return noAccess("Ce lien d'invitation a déjà servi, expiré ou été révoqué."); }
    history.replaceState(null, "", location.pathname + "#/");
  }
  if (!K) return noAccess("Ouvre le lien reçu d'un parent pour accéder au cartable.");
  try { await rpc("cartable_profiles_list", { k: K }); } catch (e) { if (e instanceof Forbidden) { localStorage.removeItem("cartable_k"); K = ""; return noAccess("Cet appareil n'a plus accès (invitation expirée). Demande un nouveau lien."); } }
  route();
}
function noAccess(msg) { app.innerHTML = `<h1>🎒 Cartable</h1><div class="card">${h(msg)}</div>`; }

// ---------- utilitaires UI
function tag(s) { const [bg, fg] = SUBJECTS[s] || SUBJECTS.Autre; return `<span class="tag" style="background:${bg};color:${fg}">${h(s)}</span>`; }
const fdate = (d) => new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
function toast(msg, ok) { const d = document.createElement("div"); d.className = ok ? "ok" : "err"; d.textContent = msg; app.prepend(d); setTimeout(() => d.remove(), 5000); }
function dialog(html, onMount) { const d = document.createElement("dialog"); d.innerHTML = html; $("#dlg").append(d); d.addEventListener("close", () => d.remove()); d.showModal(); onMount?.(d); return d; }
async function guarded(fn) { try { return await fn(); } catch (e) { if (e instanceof Forbidden && K) { await askPin(); } else toast(e.message); } }
function askPin() {
  return new Promise((res) => dialog(`<h2>Code parent</h2><input id="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••"><div class="err" id="pe"></div>
    <div class="row" style="margin-top:12px"><button class="pri grow" id="go">Déverrouiller</button><button id="no">Annuler</button></div>`, (d) => {
    const pin = d.querySelector("#pin"); pin.focus();
    d.querySelector("#no").onclick = () => { d.close(); res(false); };
    d.querySelector("#go").onclick = async () => {
      try {
        const t = await rpc("cartable_parent_login", { k: K, pin: pin.value });
        if (!t) { d.querySelector("#pe").textContent = "Code incorrect."; return; }
        TOK = t; sessionStorage.setItem("cartable_tok", t); d.close(); res(true); setTimeout(route, 0); // après le changement de hash des appelants
      } catch (e) { d.querySelector("#pe").textContent = /locked/.test(e.message) ? "Trop d'essais. Réessaie dans 15 minutes." : e.message; }
    };
  }));
}
const isParent = () => !!TOK;
async function logoutParent() { try { await rpc("cartable_parent_logout", P()); } catch {} TOK = ""; sessionStorage.removeItem("cartable_tok"); route(); }

// ---------- routes
window.addEventListener("hashchange", () => { if (K) route(); else gate(); });
function route() {
  const [, a, b] = location.hash.split("/");
  const go = { "": home, p: profile, l: lesson, add: add, quiz: quiz, parent: parent }[a || ""] || home;
  guarded(() => go(b));
}

async function home() {
  const ps = await rpc("cartable_profiles_list", { k: K });
  app.innerHTML = `<div class="top"><h1>🎒 Cartable</h1><button id="par">${isParent() ? "🔓 Parent" : "🔒 Parent"}</button></div>
    <div class="grid">${ps.map((p) => `<button class="prof" style="background:${h(p.color)}" data-id="${h(p.id)}"><span>${h(p.emoji)}</span>${h(p.name)}</button>`).join("")}</div>
    ${ps.length ? "" : `<div class="card">Aucun profil. Un parent peut en créer dans l'espace Parent.</div>`}`;
  app.querySelectorAll(".prof").forEach((b) => (b.onclick = () => (location.hash = "#/p/" + b.dataset.id)));
  $("#par").onclick = async () => { if (isParent() || (await askPin())) location.hash = "#/parent"; };
}

let filt = { subject: "", status: "a_revoir", q: "" };
async function profile(pid) {
  const ps = await rpc("cartable_profiles_list", { k: K }); const p = ps.find((x) => x.id === pid);
  if (!p) return (location.hash = "#/");
  const ls = await rpc("cartable_lessons_list", { k: K, p_profile: pid, p_subject: filt.subject || null, p_status: filt.status || null, p_q: filt.q || null });
  app.innerHTML = `<div class="top"><button id="back">←</button><h1>${h(p.emoji)} ${h(p.name)}</h1><span></span></div>
    <input id="q" type="search" placeholder="Rechercher une leçon" value="${h(filt.q)}">
    <div class="row" style="margin:10px 0"><button class="chip ${filt.status === "a_revoir" ? "on" : ""}" data-s="a_revoir">À revoir</button><button class="chip ${filt.status === "acquis" ? "on" : ""}" data-s="acquis">Acquises</button></div>
    <div class="row" style="margin-bottom:6px"><button class="chip ${!filt.subject ? "on" : ""}" data-m="">Tout</button>${Object.keys(SUBJECTS).map((s) => `<button class="chip ${filt.subject === s ? "on" : ""}" data-m="${h(s)}">${h(s)}</button>`).join("")}</div>
    ${ls.map((l) => `<div class="card lc" data-id="${h(l.id)}" style="cursor:pointer">${tag(l.subject)} <span class="muted">${h(fdate(l.lesson_date))}</span><h2 style="margin:6px 0 2px">${h(l.title)}</h2>
      <div class="muted">${h((l.summary || l.content || "").slice(0, 110))}</div></div>`).join("") || `<div class="card muted">Aucune leçon ici.</div>`}
    <button class="pri fab" id="add">＋ Ajouter</button>`;
  $("#back").onclick = () => (location.hash = "#/");
  app.querySelectorAll(".lc").forEach((c) => (c.onclick = () => (location.hash = "#/l/" + c.dataset.id)));
  app.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => { filt.status = b.dataset.s; profile(pid); }));
  app.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { filt.subject = b.dataset.m; profile(pid); }));
  let t; $("#q").oninput = (e) => { clearTimeout(t); t = setTimeout(() => { filt.q = e.target.value; profile(pid).then(() => { const q = $("#q"); q.focus(); q.setSelectionRange(99, 99); }); }, 400); };
  $("#add").onclick = async () => { if (isParent() || (await askPin())) location.hash = "#/add/" + pid; };
}

async function lesson(id) {
  const l = await rpc("cartable_lesson_get", { k: K, p_id: id });
  if (!l) return (location.hash = "#/");
  app.innerHTML = `<div class="top"><button id="back">←</button><span class="muted">${h(fdate(l.lesson_date))}</span></div>
    <div style="margin-top:10px">${tag(l.subject)} <span class="muted">${l.status === "acquis" ? "✅ acquise" : "📖 à revoir"}</span></div>
    <h1>${h(l.title)}</h1>
    ${l.summary ? `<div class="card" style="background:#FFF7E6"><b>À retenir</b><pre id="ts">${h(l.summary)}</pre></div>` : ""}
    <div class="row"><button class="pri grow" id="quiz">🧠 Réviser (quiz)</button>${(l.content || l.summary) ? `<button id="say">🔊 Écouter la leçon</button><button id="pz" hidden>⏸ Pause</button>` : ""}</div>
    <label class="muted" style="display:block;margin-top:10px">🐢 Vitesse <b id="vv"></b><input id="vs" type="range" min="0.5" max="1.1" step="0.05" style="width:100%"></label>
    <div id="tl" hidden style="margin-top:10px"><progress id="tlb" value="0" max="1" style="width:100%"></progress><div class="muted" id="tlt" style="text-align:right"></div></div>
    <h2>Texte</h2><div class="card"><pre id="tc">${h(l.content) || "<i>(vide)</i>"}</pre></div>
    <div id="docs"></div>
    <div class="row" style="margin-top:16px"><button id="edit">✏️ Modifier</button><button class="dng" id="del">🗑 Supprimer</button></div>`;
  $("#back").onclick = () => (location.hash = "#/p/" + l.profile_id);
  $("#quiz").onclick = () => (location.hash = "#/quiz/" + id);
  // <audio> (et non speechSynthesis): joue même avec le mode silencieux iPhone; play() du 1er morceau dans le geste tactile
  let au = null, V = +localStorage.cartableV || 0.75; // lent par défaut (enfant de 6 ans), réglable et mémorisé
  const vs = $("#vs"); vs.value = V; $("#vv").textContent = Math.round(V * 100) + " %";
  vs.oninput = () => { V = +vs.value; localStorage.cartableV = V; $("#vv").textContent = Math.round(V * 100) + " %"; if (au) au.playbackRate = V; };
  // surligne le morceau lu dans "À retenir"/"Texte" (curseur par bloc: évite de retomber sur une phrase répétée)
  const blocks = [["#ts", l.summary], ["#tc", l.content]].map(([q, t]) => ({ el: $(q), t: t || "", pos: 0 }));
  const hl = (p) => {
    blocks.forEach((b) => { if (b.el) b.el.innerHTML = h(b.t); });
    if (!p.replace(/^À retenir\.\s*/, "")) return;
    for (const b of blocks) {
      const k = b.t.indexOf(p.replace(/^À retenir\.\s*/, ""), b.pos);
      if (k < 0 || !b.el) continue;
      const e = k + p.replace(/^À retenir\.\s*/, "").length; b.pos = e;
      b.el.innerHTML = h(b.t.slice(0, k)) + "<mark>" + h(b.t.slice(k, e)) + "</mark>" + h(b.t.slice(e));
      b.el.querySelector("mark").scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
  };
  const stop = () => { blocks.forEach((b) => { if (b.el) b.el.innerHTML = h(b.t); }); blocks.forEach((b) => (b.pos = 0)); if (au) { au.onended = au.onerror = null; au.pause(); au = null; } const b = $("#say"); if (b) b.textContent = "🔊 Écouter la leçon"; if ($("#tl")) $("#tl").hidden = $("#pz").hidden = true; };
  $("#say")?.addEventListener("click", async () => {
    if (au) return stop();
    const parts = ([l.summary && "À retenir. " + l.summary, l.content].filter(Boolean).join(". ").match(/[^.!?\n]{1,180}(?:[.!?]+|\s|$)/g) || []).map((x) => x.trim()).filter(Boolean);
    if (!parts.length) return;
    $("#say").textContent = "⏹ Stop";
    // iOS: l'élément doit démarrer dans le geste tactile; on le "réveille" avant l'attente réseau
    au = new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA="); au.play().catch(() => {});
    let urls = []; // MP3 neuronaux en cache (générés par scripts/tts_sync.py); '' => repli sur la voix Google
    try { urls = (await edge({ action: "tts", k: K, texts: parts })).urls; } catch (e) { if (e instanceof Forbidden) throw e; }
    if (!au) return; // Stop pressé pendant le chargement
    let i = 0, doneSec = 0, doneChars = 0;
    $("#tl").hidden = $("#pz").hidden = false; $("#pz").textContent = "⏸ Pause";

    const mmss = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
    // estimation: débit (caractères/s) mesuré sur les morceaux déjà lus, 15 par défaut
    const tick = () => {
      const rate = doneSec > 1 ? doneChars / doneSec : 15, cur = parts[i - 1].length;
      let rest = (au.duration || cur / rate) - au.currentTime + parts.slice(i).join("").length / rate;
      const el = (doneSec + au.currentTime) / V; rest /= V;
      $("#tlb").max = el + rest; $("#tlb").value = el; $("#tlt").textContent = mmss(el) + " · reste " + mmss(rest);
    };
    const next = () => {
      if (i) { doneSec += au.duration || 0; doneChars += parts[i - 1].length; }
      if (i >= parts.length) return stop();
      au.defaultPlaybackRate = au.playbackRate = V;
      hl(parts[i]);
      au.src = urls[i] || "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=fr&q=" + encodeURIComponent(parts[i]); i++;
      au.play().catch(() => { toast?.("Son indisponible"); stop(); });
    };
    au.ontimeupdate = tick; au.onended = next; au.onerror = () => { toast?.("Son indisponible"); stop(); };
    next();
  });
  $("#pz")?.addEventListener("click", () => {
    if (!au) return;
    if (au.paused) { au.play(); $("#pz").textContent = "⏸ Pause"; } else { au.pause(); $("#pz").textContent = "▶️ Reprendre"; }
  });
  addEventListener("hashchange", stop, { once: true });
  $("#edit").onclick = () => guarded(async () => { if (!isParent() && !(await askPin())) return; editLesson(l); });
  $("#del").onclick = () => guarded(async () => {
    if (!isParent() && !(await askPin())) return;
    if (!confirm("Supprimer cette leçon et ses documents ?")) return;
    await rpc("cartable_lesson_delete", { ...P(), p_id: id }); edge({ action: "purge", ...P(), profileId: l.profile_id }).catch(() => {});
    location.hash = "#/p/" + l.profile_id;
  });
  for (const d of l.documents) {
    try {
      const m = await edge({ action: "media", k: K, documentId: d.id });
      const el = document.createElement("div"); el.className = "card";
      el.innerHTML = m.mime.startsWith("image/") ? `<img class="thumb" src="${h(m.url)}" alt="${h(d.filename)}">`
        : m.mime.startsWith("audio/") ? `<audio controls src="${h(m.url)}"></audio>` : `<a href="${h(m.url)}" target="_blank" rel="noopener">📎 ${h(d.filename)}</a>`;
      $("#docs").append(el);
    } catch {}
  }
}

function editLesson(l) {
  dialog(`<h2>Modifier</h2><label>Matière</label><select id="s">${Object.keys(SUBJECTS).map((s) => `<option ${s === l.subject ? "selected" : ""}>${h(s)}</option>`).join("")}</select>
    <label>Titre</label><input id="t" value="${h(l.title)}"><label>Date</label><input id="d" type="date" value="${h(l.lesson_date)}">
    <label>Texte</label><textarea id="c">${h(l.content)}</textarea><label>À retenir</label><textarea id="r" style="min-height:80px">${h(l.summary)}</textarea>
    <label>Statut</label><select id="st"><option value="a_revoir" ${l.status === "a_revoir" ? "selected" : ""}>À revoir</option><option value="acquis" ${l.status === "acquis" ? "selected" : ""}>Acquise</option></select>
    <div class="err" id="e"></div><div class="row" style="margin-top:12px"><button class="pri grow" id="ok">Enregistrer</button><button id="no">Annuler</button></div>`, (d) => {
    d.querySelector("#no").onclick = () => d.close();
    d.querySelector("#ok").onclick = async () => {
      try {
        await rpc("cartable_lesson_save", { ...P(), p_id: l.id, p_profile: l.profile_id, p_subject: d.querySelector("#s").value, p_title: d.querySelector("#t").value,
          p_date: d.querySelector("#d").value, p_content: d.querySelector("#c").value, p_summary: d.querySelector("#r").value, p_status: d.querySelector("#st").value, p_docs: [] });
        d.close(); route();
      } catch (e) { d.querySelector("#e").textContent = e instanceof Forbidden ? "Session parent expirée, reconnecte-toi." : "Titre et matière obligatoires."; }
    };
  });
}

// ---------- ajout: envoi -> extraction IA -> relecture -> enregistrement
async function shrink(file) { // réduit les photos (≤2000 px, JPEG) : accélère l'envoi et convertit HEIC si le navigateur sait le lire
  if (!file.type.startsWith("image/") && !/\.(heic|heif)$/i.test(file.name)) return file;
  try {
    const bmp = await createImageBitmap(file); const s = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch { return file; }
}
async function add(pid) {
  app.innerHTML = `<div class="top"><button id="back">←</button><h1>Ajouter une leçon</h1><span></span></div>
    <div class="card"><label style="margin-top:0">📷 Photo du cahier</label><input id="cam" type="file" accept="image/*" capture="environment">
    <label>📁 Fichiers (photos, PDF, Word, PowerPoint, audio, texte) — plusieurs possibles</label><input id="fil" type="file" multiple accept="image/*,application/pdf,audio/*,text/plain,.docx,.pptx"></div>
    <div id="st"></div>`;
  $("#back").onclick = () => (location.hash = "#/p/" + pid);
  const run = async (files) => {
    if (!files.length) return; const st = $("#st"); const ids = [];
    if (files.length > 5) return (st.innerHTML = `<div class="err">5 fichiers maximum à la fois.</div>`);
    try {
      for (let i = 0; i < files.length; i++) {
        st.innerHTML = `<div class="card">⏳ Envoi ${i + 1}/${files.length}…</div>`;
        const f = await shrink(files[i]); const fd = new FormData();
        fd.append("k", K); fd.append("tok", TOK); fd.append("profileId", pid); fd.append("file", f);
        ids.push((await edge(null, fd)).document.id);
      }
      let mode = "split";
      if (ids.length > 1) mode = confirm("Plusieurs pages : OK = une seule leçon (pages assemblées), Annuler = une leçon par page.") ? "merge" : "split";
      st.innerHTML = `<div class="card">🤖 Lecture par l'IA… (10 à 30 s)</div>`;
      const { drafts } = await edge({ action: "extract", ...P(), documentIds: ids, mode });
      review(pid, drafts, 0);
    } catch (e) {
      if (e instanceof Forbidden) throw e;
      st.innerHTML = `<div class="err">${h(e.message)}</div>` + (e.data?.documentId ? `<div class="card"><button class="pri" id="manual">Créer la leçon à la main (fichier conservé)</button></div>` : "");
      $("#manual")?.addEventListener("click", () => review(pid, [{ subject: "Autre", title: "Nouvelle leçon", content: "", summary: "", documentIds: ids.length ? ids : [e.data.documentId] }], 0));
    }
  };
  $("#cam").onchange = (e) => guarded(() => run([...e.target.files]));
  $("#fil").onchange = (e) => guarded(() => run([...e.target.files]));
}
function review(pid, drafts, i) {
  const d = drafts[i];
  app.innerHTML = `<h1>Vérifie la leçon ${drafts.length > 1 ? `(${i + 1}/${drafts.length})` : ""}</h1>
    <label>Matière</label><select id="s">${Object.keys(SUBJECTS).map((s) => `<option ${s === d.subject ? "selected" : ""}>${h(s)}</option>`).join("")}</select>
    <label>Titre</label><input id="t" value="${h(d.title)}"><label>Date</label><input id="d" type="date" value="${new Date().toLocaleDateString("sv")}">
    <label>Texte</label><textarea id="c">${h(d.content)}</textarea><label>À retenir</label><textarea id="r" style="min-height:80px">${h(d.summary)}</textarea>
    <div class="err" id="e"></div><div class="row" style="margin-top:12px"><button class="pri grow" id="ok">Valider</button><button id="no">Annuler</button></div>`;
  $("#no").onclick = () => (location.hash = "#/p/" + pid);
  $("#ok").onclick = () => guarded(async () => {
    try {
      await rpc("cartable_lesson_save", { ...P(), p_id: null, p_profile: pid, p_subject: $("#s").value, p_title: $("#t").value, p_date: $("#d").value,
        p_content: $("#c").value, p_summary: $("#r").value, p_status: null, p_docs: d.documentIds });
      if (i + 1 < drafts.length) review(pid, drafts, i + 1); else location.hash = "#/p/" + pid;
    } catch (e) { if (e instanceof Forbidden) throw e; $("#e").textContent = "Titre et matière obligatoires."; }
  });
}

// ---------- quiz
async function quiz(lid) {
  const l = await rpc("cartable_lesson_get", { k: K, p_id: lid });
  app.innerHTML = `<div class="top"><button id="back">←</button><span></span></div><h1>Quiz : ${h(l.title)}</h1><div class="card">🤖 Préparation des questions…</div>`;
  $("#back").onclick = () => (location.hash = "#/l/" + lid);
  let qs; try { qs = (await edge({ action: "quiz", k: K, lessonId: lid })).questions; } catch (e) { if (e instanceof Forbidden) throw e; app.insertAdjacentHTML("beforeend", `<div class="err">${h(e.message)}</div>`); return; }
  let n = 0, score = 0;
  const show = () => {
    const q = qs[n];
    app.innerHTML = `<div class="top"><button id="back">✕</button><span class="muted">Question ${n + 1}/5</span></div><h1>${h(q.question)}</h1>
      ${q.options.map((o, i) => `<button class="opt" data-i="${i}">${h(o)}</button>`).join("")}<div id="fb"></div>`;
    $("#back").onclick = () => (location.hash = "#/l/" + lid);
    app.querySelectorAll(".opt").forEach((b) => (b.onclick = () => {
      const i = +b.dataset.i; app.querySelectorAll(".opt").forEach((x) => { x.disabled = true; if (+x.dataset.i === q.correct) x.classList.add("good"); });
      if (i === q.correct) score++; else b.classList.add("bad");
      $("#fb").innerHTML = `<div class="card">${h(q.explication)}</div><button class="pri" id="nx">${n < 4 ? "Suivante" : "Terminer"}</button>`;
      $("#nx").onclick = () => (++n < 5 ? show() : end());
    }));
  };
  const end = async () => {
    let r = null; try { r = await rpc("cartable_review_record", { k: K, p_lesson: lid, p_score: score, p_total: 5 }); } catch {}
    app.innerHTML = `<h1>${score >= 4 ? "🎉 Bravo !" : "💪 Continue !"}</h1><div class="card"><h2>${score} / 5</h2>${r ? (r.status === "acquis" ? "<div class='ok'>✅ Leçon acquise !</div>" : score >= 4 ? "Encore une bonne révision et elle sera acquise." : "On la revoit bientôt.") : ""}</div>
      <div class="row"><button class="pri" id="again">Rejouer</button><button id="bk">Retour</button></div>`;
    $("#again").onclick = () => quiz(lid); $("#bk").onclick = () => (location.hash = "#/l/" + lid);
  };
  show();
}

// ---------- espace parent
async function parent() {
  if (!isParent()) return (location.hash = "#/");
  const [ps, inv, dash] = await Promise.all([rpc("cartable_profiles_list", { k: K }), rpc("cartable_invites_list", P()), rpc("cartable_dashboard", P())]);
  const now = Date.now();
  app.innerHTML = `<div class="top"><button id="back">←</button><h1>Espace parent</h1><button id="lock">Verrouiller</button></div>
    ${dash.length ? `<h2>Avancement</h2>${dash.map((d) => `<div class="card dash" data-go="${h(d.profile_id)}" style="cursor:pointer"><b>${h(d.emoji)} ${h(d.name)}</b><div class="muted">${d.lessons} leçon${d.lessons > 1 ? "s" : ""} · ${d.to_review} à revoir · <b>${d.due_today} à réviser aujourd'hui</b></div><div class="muted">${d.last_quiz_at ? `Dernier quiz : ${h(fdate(d.last_quiz_at.slice(0, 10)))} · moyenne ${d.avg_pct}%` : "Aucun quiz"}</div></div>`).join("")}` : ""}
    <h2>Profils</h2>${ps.map((p) => `<div class="card row"><span style="font-size:30px">${h(p.emoji)}</span><b class="grow">${h(p.name)}</b><button data-e="${h(p.id)}">✏️</button><button class="dng" data-d="${h(p.id)}">🗑</button></div>`).join("")}
    <button id="np">＋ Nouveau profil</button>
    <h2>Inviter un appareil</h2><div class="card"><div class="muted">Lien à usage unique, valable 7 jours : l'appareil qui l'ouvre accède au cartable 30 jours.</div>
    <div class="row" style="margin-top:8px"><input class="grow" id="il" placeholder="Pour qui ? (ex: tablette, mamie)"><button class="pri" id="mk">Créer le lien</button></div><div id="link"></div></div>
    ${inv.map((i) => { const st = i.revoked_at ? "révoquée" : i.used_at ? "utilisée" : new Date(i.expires_at) < now ? "expirée" : "active";
      return `<div class="card row"><span class="grow">${h(i.label || "—")} <span class="muted">· ${st}</span></span>${st === "active" ? `<button class="dng" data-r="${h(i.id)}">Révoquer</button>` : ""}</div>`; }).join("")}
    <h2>Données</h2><button id="ex">⬇️ Exporter tout (JSON)</button>`;
  $("#back").onclick = () => (location.hash = "#/"); $("#lock").onclick = logoutParent;
  app.querySelectorAll("[data-go]").forEach((c) => (c.onclick = () => (location.hash = "#/p/" + c.dataset.go)));
  $("#np").onclick = () => profForm();
  app.querySelectorAll("[data-e]").forEach((b) => (b.onclick = () => profForm(ps.find((p) => p.id === b.dataset.e))));
  app.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => guarded(async () => {
    if (!confirm("Supprimer ce profil et TOUTES ses leçons ?")) return;
    await rpc("cartable_profile_delete", { ...P(), p_id: b.dataset.d }); edge({ action: "purge", ...P(), profileId: b.dataset.d }).catch(() => {}); parent();
  })));
  app.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => guarded(async () => { await rpc("cartable_invite_revoke", { ...P(), p_id: b.dataset.r }); parent(); })));
  $("#mk").onclick = () => guarded(async () => {
    const t = await rpc("cartable_invite_create", { ...P(), p_label: $("#il").value });
    const url = location.origin + location.pathname + "#i=" + t;
    $("#link").innerHTML = `<div class="card"><div class="muted">Copie et envoie ce lien (il ne s'affichera qu'une fois) :</div><input readonly value="${h(url)}" onfocus="this.select()"><button id="cp" style="margin-top:8px">Copier</button></div>`;
    $("#cp").onclick = () => navigator.clipboard?.writeText(url).then(() => toast("Lien copié", true));
  });
  $("#ex").onclick = () => guarded(async () => {
    const d = await rpc("cartable_export", P()); const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: "application/json" })); a.download = "cartable-export.json"; a.click();
  });
}
function profForm(p) {
  let emoji = p?.emoji || EMOJIS[0], color = p?.color || COLORS[0];
  dialog(`<h2>${p ? "Modifier" : "Nouveau"} profil</h2><label>Prénom</label><input id="n" maxlength="40" value="${h(p?.name || "")}">
    <label>Emoji</label><div class="row" id="em">${EMOJIS.map((e) => `<button class="chip" data-e="${e}">${e}</button>`).join("")}</div>
    <label>Couleur</label><div class="row" id="co">${COLORS.map((c) => `<button class="chip" data-c="${c}" style="background:${c};width:44px"></button>`).join("")}</div>
    <div class="err" id="e"></div><div class="row" style="margin-top:12px"><button class="pri grow" id="ok">Enregistrer</button><button id="no">Annuler</button></div>`, (d) => {
    const mark = () => { d.querySelectorAll("[data-e]").forEach((b) => b.classList.toggle("on", b.dataset.e === emoji)); d.querySelectorAll("[data-c]").forEach((b) => (b.style.outline = b.dataset.c === color ? "3px solid #1F2A33" : "")); };
    d.querySelectorAll("[data-e]").forEach((b) => (b.onclick = () => { emoji = b.dataset.e; mark(); })); d.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => { color = b.dataset.c; mark(); })); mark();
    d.querySelector("#no").onclick = () => d.close();
    d.querySelector("#ok").onclick = async () => {
      const name = d.querySelector("#n").value.trim(); if (!name) return (d.querySelector("#e").textContent = "Prénom obligatoire.");
      try { await rpc("cartable_profile_save", { ...P(), p_id: p?.id || null, p_name: name, p_emoji: emoji, p_color: color }); d.close(); parent(); } catch (e) { d.querySelector("#e").textContent = "Session parent expirée, reconnecte-toi."; }
    };
  });
}

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
gate();
