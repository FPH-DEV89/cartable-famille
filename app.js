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

// ---------- icônes SVG inline (trait 2px arrondi)
const ICON = {
  lock: `<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>`,
  unlock: `<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.4-2"/>`,
  play: `<path d="M7.5 5.5v13l11-6.5-11-6.5Z" fill="currentColor"/>`,
  pause: `<path d="M8.5 6v12M15.5 6v12" stroke-width="2.5"/>`,
  stop: `<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/>`,
  volume: `<path d="M11 5L6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>`,
  edit: `<path d="M16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1 1-4 11.5-11.5Z"/>`,
  trash: `<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/>`,
  download: `<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>`,
  camera: `<path d="M4 8a2 2 0 0 1 2-2h2.5l1.5-2h4l1.5 2H18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z"/><circle cx="12" cy="13" r="3.5"/>`,
  folder: `<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>`,
  quiz: `<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.8-2.5 2.2-2.5 3.8"/><circle cx="12" cy="17.2" r="0.6" fill="currentColor"/>`,
  check: `<path d="M5 13l4.5 4.5L19 7.5"/>`,
  x: `<path d="M6 6l12 12M18 6L6 18"/>`,
  book: `<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5ZM20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5A2.5 2.5 0 0 1 20 22V5.5Z"/>`,
  bookmark: `<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4V4Z"/>`,
  clip: `<path d="M21 11.5l-8.8 8.8a5 5 0 0 1-7.1-7.1l9.2-9.2a3.3 3.3 0 0 1 4.7 4.7l-9.2 9.2a1.7 1.7 0 0 1-2.4-2.4l8.5-8.5"/>`,
  turtle: `<path d="M3 16h14a3 3 0 0 0 3-2.5A2 2 0 0 0 18 11.5h-1.2A6.5 6.5 0 0 0 4 14.5V16Z"/><path d="M6.5 16v3M14.5 16v3"/><circle cx="18.2" cy="13.2" r="0.7" fill="currentColor"/>`,
  hare: `<path d="M13 10L11.5 4M15.5 10L17 4.5"/><path d="M4 17h12a3.5 3.5 0 0 0 3.5-3.5A3 3 0 0 0 16.5 10.5H12a6 6 0 0 0-6 4.5L4 17Z"/><path d="M6 17l-1.5 2.5M14.5 17l2 2.5"/>`,
  plus: `<path d="M12 5v14M5 12h14"/>`,
  back: `<path d="M19 12H5M11 6l-6 6 6 6"/>`,
  search: `<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/>`,
  chevron: `<path d="M9 6l6 6-6 6"/>`,
  copy: `<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>`,
  pen: `<path d="M4 20h16M15.5 4.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4 9.5-9.5Z"/>`,
  math: `<path d="M5 8h6M8 5v6M14 8h5M5 16l5 4M10 16l-5 4M14 16h5M14 19h5"/>`,
  globe: `<circle cx="12" cy="12" r="9"/><path d="M3.5 12h17M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/>`,
  leaf: `<path d="M5 19c2-9 7-14 14-14 0 7-5 12-14 14Z"/><path d="M5 19l6-6"/>`,
  chat: `<path d="M5 6h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9l-4 3v-3H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"/>`,
  palette: `<path d="M12 3a9 9 0 0 0 0 18h1.5a2.5 2.5 0 0 0 0-5H13a2 2 0 0 1 0-4h4.5A3.5 3.5 0 0 0 21 8.5 5.5 5.5 0 0 0 15.5 3H12Z"/><circle cx="7.5" cy="10.5" r="1" fill="currentColor"/><circle cx="10.5" cy="7.5" r="1" fill="currentColor"/><circle cx="14.5" cy="7.5" r="1" fill="currentColor"/>`,
  music: `<path d="M9 17V6l11-2v11"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="15.5" r="2.5"/>`,
  sport: `<circle cx="12" cy="12" r="9"/><path d="M5.5 6.5c3.5 3 3.5 8 0 11M18.5 6.5c-3.5 3-3.5 8 0 11"/>`
};
const SUB_ICON = { "Français": "pen", "Maths": "math", "Histoire-Géo": "globe", "Sciences": "leaf", "Anglais": "chat", "Arts": "palette", "Musique": "music", "Sport": "sport", "Autre": "bookmark" };
function ic(name, label) {
  const a = label ? `role="img" aria-label="${h(label)}"` : `aria-hidden="true"`;
  return `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${a}>${ICON[name] || ""}</svg>`;
}
function brandLogo(cls = "brand-mark") {
  return `<svg class="${cls}" viewBox="0 0 100 100" fill="none" aria-hidden="true"><rect width="100" height="100" rx="24" fill="var(--accent)"/><path d="M36 33v-6a14 14 0 0 1 28 0v6" stroke="var(--bg)" stroke-width="5.5" stroke-linecap="round"/><rect x="20" y="33" width="60" height="44" rx="11" fill="var(--bg)"/><path d="M20 44a11 11 0 0 1 11-11h38a11 11 0 0 1 11 11v8c0 3.3-2.7 6-6 6H26c-3.3 0-6-2.7-6-6v-8Z" fill="var(--accent-soft)"/><path d="M22 52c8 4 18 6 28 6s20-2 28-6" stroke="var(--ink)" stroke-width="3.5" stroke-linecap="round"/><rect x="44" y="51" width="12" height="13" rx="3.5" fill="var(--ink)"/><circle cx="50" cy="57.5" r="2.2" fill="var(--mark)"/></svg>`;
}
const EMPTY_ART = `<svg class="empty-art" viewBox="0 0 72 72" fill="none" aria-hidden="true"><rect x="10" y="14" width="52" height="44" rx="10" fill="var(--surface-alt)"/><path d="M36 14v44" stroke="var(--bg)" stroke-width="3"/><path d="M18 26h12M18 34h10M42 26h12M42 34h12M42 42h8" stroke="var(--ink-3)" stroke-width="2.5" stroke-linecap="round"/></svg>`;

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
function noAccess(msg) {
  app.innerHTML = `<div class="view gate-screen">${brandLogo("gate-logo")}<h1>Cartable</h1>
    <div class="card gate-card"><div class="gate-ic">${ic("lock")}</div><p>${h(msg)}</p></div></div>`;
}

// ---------- utilitaires UI
function tag(s) { const [bg, fg] = SUBJECTS[s] || SUBJECTS.Autre; return `<span class="tag" style="background:${bg};color:${fg}">${h(s)}</span>`; }
function subTile(s) { const [bg, fg] = SUBJECTS[s] || SUBJECTS.Autre; return `<div class="sub-tile" style="background:${bg};color:${fg}" aria-hidden="true">${ic(SUB_ICON[s] || "bookmark")}</div>`; }
const fdate = (d) => new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
function relDate(d) {
  const dt = new Date(d + "T12:00:00"), now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
  const diff = Math.round((today - target) / 86400000);
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return "Hier";
  if (diff > 1 && diff < 7) return `Il y a ${diff} jours`;
  const opts = dt.getFullYear() === now.getFullYear() ? { day: "numeric", month: "long" } : { day: "numeric", month: "short", year: "numeric" };
  return dt.toLocaleDateString("fr-FR", opts);
}
function stepBar(active) {
  const names = ["Envoi", "Lecture IA", "Vérification"];
  return `<div class="steps" aria-label="Étapes d'ajout">${names.map((n, i) => {
    const idx = i + 1, cls = idx < active ? "is-done" : idx === active ? "is-active" : "";
    return `<div class="step ${cls}"${idx === active ? ' aria-current="step"' : ""}><span class="step-num">${idx < active ? ic("check") : idx}</span><span>${n}</span></div>`;
  }).join("")}</div>`;
}
function kbdClick(el, fn) {
  el.onclick = fn;
  el.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } };
}
function toast(msg, ok) {
  const d = document.createElement("div");
  d.className = "toast " + (ok ? "ok" : "err");
  d.setAttribute("role", ok ? "status" : "alert");
  d.innerHTML = `${ic(ok ? "check" : "x")}<span>${h(msg)}</span>`;
  ($("#toasts") || app).append(d);
  setTimeout(() => d.remove(), 5000);
}
function dialog(html, onMount) { const d = document.createElement("dialog"); d.innerHTML = `<div class="sheet-handle" aria-hidden="true"></div>${html}`; $("#dlg").append(d); d.addEventListener("close", () => d.remove()); d.showModal(); onMount?.(d); return d; }
async function guarded(fn) { try { return await fn(); } catch (e) { if (e instanceof Forbidden && K) { await askPin(); } else toast(e.message); } }
function askPin() {
  return new Promise((res) => dialog(`<h2>Code parent</h2><p class="muted">Saisis le code à 4 chiffres pour continuer.</p>
    <label class="sr-only" for="pin">Code parent à 4 chiffres</label>
    <input id="pin" class="pin-input" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••">
    <div class="err" id="pe" role="alert"></div>
    <div class="row" style="margin-top:16px"><button type="button" id="no">Annuler</button><button type="button" class="pri grow" id="go">Déverrouiller</button></div>`, (d) => {
    const pin = d.querySelector("#pin"); pin.focus();
    d.querySelector("#no").onclick = () => { d.close(); res(false); };
    const submit = async () => {
      try {
        const t = await rpc("cartable_parent_login", { k: K, pin: pin.value });
        if (!t) { d.querySelector("#pe").textContent = "Code incorrect."; return; }
        TOK = t; sessionStorage.setItem("cartable_tok", t); d.close(); res(true); setTimeout(route, 0); // après le changement de hash des appelants
      } catch (e) { d.querySelector("#pe").textContent = /locked/.test(e.message) ? "Trop d'essais. Réessaie dans 15 minutes." : e.message; }
    };
    d.querySelector("#go").onclick = submit;
    pin.onkeydown = (e) => { if (e.key === "Enter") submit(); };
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
  app.innerHTML = `<div class="view">
    <header class="top">
      <div class="brand">${brandLogo()}<span class="brand-name">Cartable</span></div>
      <button type="button" class="btn-ghost" id="par" aria-label="Accéder à l'espace parent">${ic(isParent() ? "unlock" : "lock")}<span>Parent</span></button>
    </header>
    <div class="home-intro"><h1>Bonjour !</h1><p class="lead">${ps.length ? "Choisis ton cartable pour réviser." : "Prêt pour une nouvelle année."}</p></div>
    ${ps.length ? `<div class="prof-grid">${ps.map((p) => `<button type="button" class="prof" data-id="${h(p.id)}">
      <span class="prof-av" style="background:${h(p.color)}" aria-hidden="true">${h(p.emoji)}</span>
      <span class="prof-name">${h(p.name)}</span>
    </button>`).join("")}</div>` : `<div class="card empty">${EMPTY_ART}<p class="empty-title">Aucun profil</p><p>Un parent peut créer un profil dans l'espace Parent.</p></div>`}
  </div>`;
  app.querySelectorAll(".prof").forEach((b) => (b.onclick = () => (location.hash = "#/p/" + b.dataset.id)));
  $("#par").onclick = async () => { if (isParent() || (await askPin())) location.hash = "#/parent"; };
}

let filt = { subject: "", status: "a_revoir", q: "" };
async function profile(pid) {
  const ps = await rpc("cartable_profiles_list", { k: K }); const p = ps.find((x) => x.id === pid);
  if (!p) return (location.hash = "#/");
  const ls = await rpc("cartable_lessons_list", { k: K, p_profile: pid, p_subject: filt.subject || null, p_status: filt.status || null, p_q: filt.q || null });
  const emptyMsg = (filt.q || filt.subject) ? ["Aucune leçon trouvée", "Essaie une autre matière ou efface la recherche."]
    : filt.status === "acquis" ? ["Aucune leçon acquise", "Réussis un quiz pour valider une leçon."]
    : ["Tout est à jour", "Appuie sur Ajouter pour photographier une nouvelle leçon."];
  app.innerHTML = `<div class="view">
    <header class="top sticky-top">
      <div class="top-main">
        <button type="button" class="icon-btn icon-btn-flat" id="back" aria-label="Retour à l'accueil">${ic("back")}</button>
        <span class="mini-av" style="background:${h(p.color)}" aria-hidden="true">${h(p.emoji)}</span>
        <h1 class="top-title">${h(p.name)}</h1>
      </div>
    </header>
    <div class="search-wrap">${ic("search")}<label class="sr-only" for="q">Rechercher une leçon</label><input id="q" type="search" placeholder="Rechercher une leçon…" value="${h(filt.q)}"></div>
    <div class="seg" role="group" aria-label="Statut des leçons">
      <button type="button" class="chip ${filt.status === "a_revoir" ? "on" : ""}" data-s="a_revoir" aria-pressed="${filt.status === "a_revoir"}">À revoir</button>
      <button type="button" class="chip ${filt.status === "acquis" ? "on" : ""}" data-s="acquis" aria-pressed="${filt.status === "acquis"}">Acquises</button>
    </div>
    <div class="chips-scroll" role="group" aria-label="Filtrer par matière">
      <button type="button" class="chip ${!filt.subject ? "on" : ""}" data-m="" aria-pressed="${!filt.subject}">Tout</button>${Object.keys(SUBJECTS).map((s) => `<button type="button" class="chip ${filt.subject === s ? "on" : ""}" data-m="${h(s)}" aria-pressed="${filt.subject === s}">${h(s)}</button>`).join("")}
    </div>
    ${ls.map((l) => {
      const done = l.status === "acquis";
      const excerpt = (l.summary || l.content || "").slice(0, 110);
      return `<article class="card lc" data-id="${h(l.id)}" tabindex="0" role="button">
        ${subTile(l.subject)}
        <div class="lc-body">
          <div class="lc-meta">${tag(l.subject)}<span class="muted lc-date">${h(relDate(l.lesson_date))}</span></div>
          <h2 class="lc-title">${h(l.title)}</h2>
          ${excerpt ? `<p class="muted lc-excerpt">${h(excerpt)}</p>` : ""}
          <div class="lc-foot"><span class="status-pill ${done ? "is-done" : "is-todo"}">${ic(done ? "check" : "book")}<span>${done ? "Acquise" : "À revoir"}</span></span></div>
        </div>
      </article>`;
    }).join("") || `<div class="card empty">${EMPTY_ART}<p class="empty-title">${emptyMsg[0]}</p><p>${emptyMsg[1]}</p></div>`}
    <button type="button" class="pri fab" id="add">${ic("plus")}<span>Ajouter</span></button>
  </div>`;
  $("#back").onclick = () => (location.hash = "#/");
  app.querySelectorAll(".lc").forEach((c) => kbdClick(c, () => (location.hash = "#/l/" + c.dataset.id)));
  app.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => { filt.status = b.dataset.s; profile(pid); }));
  app.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { filt.subject = b.dataset.m; profile(pid); }));
  let t; $("#q").oninput = (e) => { clearTimeout(t); t = setTimeout(() => { filt.q = e.target.value; profile(pid).then(() => { const q = $("#q"); q.focus(); q.setSelectionRange(99, 99); }); }, 400); };
  $("#add").onclick = async () => { if (isParent() || (await askPin())) location.hash = "#/add/" + pid; };
  if (filt.subject) $(".chips-scroll .chip.on")?.scrollIntoView({ inline: "center", block: "nearest" });
}

async function lesson(id) {
  const l = await rpc("cartable_lesson_get", { k: K, p_id: id });
  if (!l) return (location.hash = "#/");
  const done = l.status === "acquis";
  const playable = !!(l.content || l.summary);
  app.innerHTML = `<div class="view view-lesson">
    <header class="top sticky-top">
      <button type="button" class="icon-btn icon-btn-flat" id="back" aria-label="Retour aux leçons">${ic("back")}</button>
      <span class="muted num">${h(fdate(l.lesson_date))}</span>
    </header>
    <div class="lesson-meta">
      ${tag(l.subject)}
      <span class="status-pill ${done ? "is-done" : "is-todo"}">${ic(done ? "check" : "book")}<span>${done ? "Acquise" : "À revoir"}</span></span>
    </div>
    <h1 class="lesson-title">${h(l.title)}</h1>
    ${l.summary ? `<section class="card note-box"><div class="note-head">${ic("bookmark")}<span>À retenir</span></div><pre id="ts">${h(l.summary)}</pre></section>` : ""}
    <button type="button" class="pri quiz-cta" id="quiz">${ic("quiz")}<span>Réviser avec un quiz</span></button>
    <h2>Texte</h2>
    <div class="card reading-card"><pre id="tc">${h(l.content) || "<i>(vide)</i>"}</pre></div>
    <div id="docs"></div>
    <div class="lesson-actions">
      <button type="button" id="edit">${ic("edit")}<span>Modifier</span></button>
      <button type="button" class="dng dng-ghost" id="del">${ic("trash")}<span>Supprimer</span></button>
    </div>
    <section class="player" aria-label="Lecteur audio de la leçon">
      <div class="player-inner">
        <div class="player-main">
          ${playable ? `<button type="button" class="play-btn" id="say" aria-label="Écouter la leçon">${ic("play")}</button><button type="button" class="pause-btn" id="pz" hidden aria-label="Mettre en pause">${ic("pause")}</button>` : ""}
          <div class="player-track">
            <div class="player-title">${h(l.title)}</div>
            <div class="muted player-hint">${playable ? "Écouter la leçon à voix haute" : "Aucun texte à lire"}</div>
            <div id="tl" hidden><progress id="tlb" value="0" max="1"></progress><div class="muted player-time" id="tlt"></div></div>
          </div>
        </div>
        <label class="speed-row" for="vs">
          <span class="speed-side">${ic("turtle", "Lent")}<span>Vitesse</span></span>
          <input id="vs" type="range" min="0.5" max="1.1" step="0.05">
          <span class="speed-side">${ic("hare", "Rapide")}<b class="speed-val" id="vv"></b></span>
        </label>
      </div>
    </section>
  </div>`;
  $("#back").onclick = () => (location.hash = "#/p/" + l.profile_id);
  $("#quiz").onclick = () => (location.hash = "#/quiz/" + id);
  // <audio> (et non speechSynthesis): joue même avec le mode silencieux iPhone; play() du 1er morceau dans le geste tactile
  let au = null, V = +localStorage.cartableV || 0.75; // lent par défaut (enfant de 6 ans), réglable et mémorisé
  const vs = $("#vs"); vs.value = V; $("#vv").textContent = Math.round(V * 100) + "\u00A0%";
  vs.oninput = () => { V = +vs.value; localStorage.cartableV = V; $("#vv").textContent = Math.round(V * 100) + "\u00A0%"; if (au) au.playbackRate = V; };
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
  const stop = () => {
    blocks.forEach((b) => { if (b.el) b.el.innerHTML = h(b.t); }); blocks.forEach((b) => (b.pos = 0));
    if (au) { au.ontimeupdate = au.onended = au.onerror = null; au.pause(); au = null; }
    const b = $("#say");
    if (b) { b.innerHTML = ic("play"); b.setAttribute("aria-label", "Écouter la leçon"); b.classList.remove("is-playing"); }
    $(".player")?.classList.remove("is-playing");
    if ($("#tl")) $("#tl").hidden = $("#pz").hidden = true;
  };
  $("#say")?.addEventListener("click", async () => {
    if (au) return stop();
    const parts = ([l.summary && "À retenir. " + l.summary, l.content].filter(Boolean).join(". ").match(/[^.!?\n]{1,180}(?:[.!?]+|\s|$)/g) || []).map((x) => x.trim()).filter(Boolean);
    if (!parts.length) return;
    const sb = $("#say"); sb.innerHTML = ic("stop"); sb.setAttribute("aria-label", "Arrêter la lecture"); sb.classList.add("is-playing");
    $(".player")?.classList.add("is-playing");
    // iOS: l'élément doit démarrer dans le geste tactile; on le "réveille" avant l'attente réseau
    au = new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA="); au.play().catch(() => {});
    let urls = []; // MP3 neuronaux en cache (générés par scripts/tts_sync.py); '' => repli sur la voix Google
    try { urls = (await edge({ action: "tts", k: K, texts: parts })).urls; } catch (e) { if (e instanceof Forbidden) throw e; }
    if (!au) return; // Stop pressé pendant le chargement
    let i = 0, doneSec = 0, doneChars = 0;
    $("#tl").hidden = $("#pz").hidden = false;
    $("#pz").innerHTML = ic("pause"); $("#pz").setAttribute("aria-label", "Mettre en pause");

    const mmss = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
    // estimation: débit (caractères/s) mesuré sur les morceaux déjà lus, 15 par défaut
    const tick = () => {
      if (!au) return;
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
    if (au.paused) { au.play(); $("#pz").innerHTML = ic("pause"); $("#pz").setAttribute("aria-label", "Mettre en pause"); }
    else { au.pause(); $("#pz").innerHTML = ic("play"); $("#pz").setAttribute("aria-label", "Reprendre la lecture"); }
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
        : m.mime.startsWith("audio/") ? `<audio class="doc-audio" controls src="${h(m.url)}"></audio>`
        : `<a class="doc-link" href="${h(m.url)}" target="_blank" rel="noopener">${ic("clip")}<span>${h(d.filename)}</span></a>`;
      $("#docs").append(el);
    } catch {}
  }
}

function editLesson(l) {
  dialog(`<h2>Modifier la leçon</h2>
    <div class="form-grid">
      <div class="field"><label for="s">Matière</label><select id="s">${Object.keys(SUBJECTS).map((s) => `<option ${s === l.subject ? "selected" : ""}>${h(s)}</option>`).join("")}</select></div>
      <div class="field"><label for="d">Date</label><input id="d" type="date" value="${h(l.lesson_date)}"></div>
    </div>
    <label for="t">Titre</label><input id="t" value="${h(l.title)}">
    <label for="c">Texte</label><textarea id="c">${h(l.content)}</textarea>
    <label for="r">À retenir</label><textarea id="r" class="ta-short">${h(l.summary)}</textarea>
    <label for="st">Statut</label><select id="st"><option value="a_revoir" ${l.status === "a_revoir" ? "selected" : ""}>À revoir</option><option value="acquis" ${l.status === "acquis" ? "selected" : ""}>Acquise</option></select>
    <div class="err" id="e" role="alert"></div>
    <div class="row" style="margin-top:16px"><button type="button" id="no">Annuler</button><button type="button" class="pri grow" id="ok">Enregistrer</button></div>`, (d) => {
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
  app.innerHTML = `<div class="view">
    <header class="top sticky-top">
      <div class="top-main">
        <button type="button" class="icon-btn icon-btn-flat" id="back" aria-label="Retour aux leçons">${ic("back")}</button>
        <h1 class="top-title">Ajouter une leçon</h1>
      </div>
    </header>
    <div id="add-steps">${stepBar(1)}</div>
    <div class="drop-grid">
      <label class="drop drop-pri" for="cam">
        <span class="drop-ic">${ic("camera")}</span>
        <span><span class="drop-title">Prendre en photo</span><span class="drop-hint">Photographie directement la page du cahier</span></span>
        <input id="cam" class="sr-file" type="file" accept="image/*" capture="environment">
      </label>
      <label class="drop" for="fil">
        <span class="drop-ic">${ic("folder")}</span>
        <span><span class="drop-title">Choisir des fichiers</span><span class="drop-hint">Photos, PDF, Word, PowerPoint, audio ou texte (5 max)</span></span>
        <input id="fil" class="sr-file" type="file" multiple accept="image/*,application/pdf,audio/*,text/plain,.docx,.pptx">
      </label>
    </div>
    <div id="st" aria-live="polite"></div>
  </div>`;
  $("#back").onclick = () => (location.hash = "#/p/" + pid);
  const setStep = (n) => { const el = $("#add-steps"); if (el) el.innerHTML = stepBar(n); };
  const run = async (files) => {
    if (!files.length) return; const st = $("#st"); const ids = [];
    if (files.length > 5) return (st.innerHTML = `<div class="err-box err" role="alert">5 fichiers maximum à la fois. Sélectionne moins de fichiers pour continuer.</div>`);
    try {
      setStep(1);
      for (let i = 0; i < files.length; i++) {
        st.innerHTML = `<div class="card status-card"><span class="spin" aria-hidden="true"></span><div><b>Envoi ${i + 1}/${files.length}…</b><div class="muted">Préparation du fichier</div></div></div>`;
        const f = await shrink(files[i]); const fd = new FormData();
        fd.append("k", K); fd.append("tok", TOK); fd.append("profileId", pid); fd.append("file", f);
        ids.push((await edge(null, fd)).document.id);
      }
      let mode = "split";
      if (ids.length > 1) mode = confirm("Plusieurs pages : OK = une seule leçon (pages assemblées), Annuler = une leçon par page.") ? "merge" : "split";
      setStep(2);
      st.innerHTML = `<div class="card status-card"><span class="spin" aria-hidden="true"></span><div><b>Lecture par l'IA…</b><div class="muted">Cela prend généralement 10 à 30 secondes.</div></div></div>`;
      const { drafts } = await edge({ action: "extract", ...P(), documentIds: ids, mode });
      review(pid, drafts, 0);
    } catch (e) {
      if (e instanceof Forbidden) throw e;
      st.innerHTML = `<div class="err-box err" role="alert">${h(e.message)}</div>`
        + (e.data?.documentId ? `<div class="card"><p class="muted">Le fichier a bien été conservé. Tu peux saisir la leçon manuellement.</p><button type="button" class="pri" id="manual">Créer la leçon à la main (fichier conservé)</button></div>` : "");
      $("#manual")?.addEventListener("click", () => review(pid, [{ subject: "Autre", title: "Nouvelle leçon", content: "", summary: "", documentIds: ids.length ? ids : [e.data.documentId] }], 0));
    }
  };
  $("#cam").onchange = (e) => guarded(() => run([...e.target.files]));
  $("#fil").onchange = (e) => guarded(() => run([...e.target.files]));
}
function review(pid, drafts, i) {
  const d = drafts[i];
  app.innerHTML = `<div class="view view-sticky">
    <header class="top sticky-top">
      <div class="top-main"><h1 class="top-title">Vérifie la leçon ${drafts.length > 1 ? `(${i + 1}/${drafts.length})` : ""}</h1></div>
    </header>
    ${stepBar(3)}
    <div class="card form-group">
      <div class="form-grid">
        <div class="field"><label for="s">Matière</label><select id="s">${Object.keys(SUBJECTS).map((s) => `<option ${s === d.subject ? "selected" : ""}>${h(s)}</option>`).join("")}</select></div>
        <div class="field"><label for="d">Date</label><input id="d" type="date" value="${new Date().toLocaleDateString("sv")}"></div>
      </div>
      <label for="t">Titre</label><input id="t" value="${h(d.title)}">
    </div>
    <div class="card form-group">
      <label for="c">Texte</label><textarea id="c">${h(d.content)}</textarea>
      <label for="r">À retenir</label><textarea id="r" class="ta-short">${h(d.summary)}</textarea>
    </div>
    <div class="err" id="e" role="alert"></div>
    <div class="sticky-bar"><div class="sticky-bar-inner">
      <button type="button" id="no">Annuler</button>
      <button type="button" class="pri grow" id="ok">Valider</button>
    </div></div>
  </div>`;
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
  app.innerHTML = `<div class="view">
    <header class="top sticky-top">
      <div class="top-main">
        <button type="button" class="icon-btn icon-btn-flat" id="back" aria-label="Retour à la leçon">${ic("back")}</button>
        <h1 class="top-title">Quiz</h1>
      </div>
    </header>
    <h2>${h(l.title)}</h2>
    <div class="card status-card"><span class="spin" aria-hidden="true"></span><div><b>Préparation des questions…</b><div class="muted">Quelques secondes suffisent.</div></div></div>
  </div>`;
  $("#back").onclick = () => (location.hash = "#/l/" + lid);
  let qs; try { qs = (await edge({ action: "quiz", k: K, lessonId: lid })).questions; } catch (e) { if (e instanceof Forbidden) throw e; app.insertAdjacentHTML("beforeend", `<div class="err-box err" role="alert">${h(e.message)}</div>`); return; }
  let n = 0, score = 0;
  const letters = ["A", "B", "C", "D"];
  const show = () => {
    const q = qs[n];
    app.innerHTML = `<div class="view view-sticky">
      <header class="top sticky-top">
        <button type="button" class="icon-btn icon-btn-flat" id="back" aria-label="Quitter le quiz">${ic("x")}</button>
        <span class="muted quiz-count">Question ${n + 1}/5</span>
      </header>
      <div class="quiz-steps" aria-hidden="true">${[0, 1, 2, 3, 4].map((k) => `<span class="qseg ${k < n ? "done" : k === n ? "cur" : ""}"></span>`).join("")}</div>
      <h1 class="quiz-q">${h(q.question)}</h1>
      <div>${q.options.map((o, i) => `<button type="button" class="opt" data-i="${i}"><span class="opt-key">${letters[i] || i + 1}</span><span class="opt-txt">${h(o)}</span><span class="opt-mark" aria-hidden="true"></span></button>`).join("")}</div>
      <div id="fb" aria-live="polite"></div>
    </div>`;
    $("#back").onclick = () => (location.hash = "#/l/" + lid);
    app.querySelectorAll(".opt").forEach((b) => (b.onclick = () => {
      const i = +b.dataset.i, good = i === q.correct;
      app.querySelectorAll(".opt").forEach((x) => {
        x.disabled = true;
        if (+x.dataset.i === q.correct) { x.classList.add("good"); x.querySelector(".opt-mark").innerHTML = ic("check", "Bonne réponse"); }
      });
      if (good) score++;
      else { b.classList.add("bad"); b.querySelector(".opt-mark").innerHTML = ic("x", "Mauvaise réponse"); }
      $("#fb").innerHTML = `<div class="card fb-card"><div class="fb-head ${good ? "ok" : "err"}">${ic(good ? "check" : "x")}<span>${good ? "Bonne réponse !" : "Pas tout à fait"}</span></div><p>${h(q.explication)}</p></div>
        <div class="sticky-bar"><div class="sticky-bar-inner"><button type="button" class="pri grow" id="nx">${n < 4 ? "Suivante" : "Terminer"}</button></div></div>`;
      $("#nx").onclick = () => (++n < 5 ? show() : end());
    }));
  };
  const end = async () => {
    let r = null; try { r = await rpc("cartable_review_record", { k: K, p_lesson: lid, p_score: score, p_total: 5 }); } catch {}
    const circ = 2 * Math.PI * 58;
    const offset = (circ * (1 - score / 5)).toFixed(1);
    const title = score >= 4 ? "🎉 Bravo !" : score === 3 ? "Bien joué !" : "Continue comme ça !";
    app.innerHTML = `<div class="view">
      <h1 class="score-title">${title}</h1>
      <div class="card score-card">
        <div class="score-ring">
          <svg viewBox="0 0 140 140" aria-hidden="true">
            <circle class="ring-bg" cx="70" cy="70" r="58" fill="none" stroke-width="11"/>
            <circle class="ring-fg ${score >= 4 ? "is-great" : ""}" cx="70" cy="70" r="58" fill="none" stroke-width="11" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset}"/>
          </svg>
          <div class="score-val"><strong>${score}</strong><span>sur 5</span></div>
        </div>
        ${r ? (r.status === "acquis" ? `<div class="ok status-inline">${ic("check")}<span>Leçon acquise !</span></div>`
          : `<p class="lead">${score >= 4 ? "Encore une bonne révision et elle sera acquise." : "On la revoit bientôt ensemble."}</p>`) : ""}
      </div>
      <div class="row" style="margin-top:16px">
        <button type="button" class="pri grow" id="again">Rejouer</button>
        <button type="button" class="grow" id="bk">Retour</button>
      </div>
    </div>`;
    $("#again").onclick = () => quiz(lid); $("#bk").onclick = () => (location.hash = "#/l/" + lid);
  };
  show();
}

// ---------- espace parent
async function parent() {
  if (!isParent()) return (location.hash = "#/");
  const [ps, inv, dash] = await Promise.all([rpc("cartable_profiles_list", { k: K }), rpc("cartable_invites_list", P()), rpc("cartable_dashboard", P())]);
  const now = Date.now();
  const stPill = { active: "is-done", utilisée: "is-neutral", expirée: "is-todo", révoquée: "is-bad" };
  app.innerHTML = `<div class="view">
    <header class="top sticky-top">
      <div class="top-main">
        <button type="button" class="icon-btn icon-btn-flat" id="back" aria-label="Retour à l'accueil">${ic("back")}</button>
        <h1 class="top-title">Espace parent</h1>
      </div>
      <button type="button" class="btn-ghost" id="lock">${ic("lock")}<span>Verrouiller</span></button>
    </header>
    ${dash.length ? `<h2>Avancement</h2>${dash.map((d) => {
      const done = Math.max(0, (d.lessons || 0) - (d.to_review || 0));
      const ratio = d.lessons ? done / d.lessons : 0;
      const pct = Math.round(ratio * 100);
      return `<div class="card dash" data-go="${h(d.profile_id)}" tabindex="0" role="button">
        <div class="dash-head">
          <span class="dash-who"><span class="dash-emoji" aria-hidden="true">${h(d.emoji)}</span><span>${h(d.name)}</span></span>
          ${d.due_today ? `<span class="status-pill is-todo num">${d.due_today} à réviser</span>` : ic("chevron")}
        </div>
        <div class="pbar-head"><span class="muted num">${done} / ${d.lessons} acquise${done > 1 ? "s" : ""}</span><span class="pbar-pct">${pct}&nbsp;%</span></div>
        <div class="pbar" aria-hidden="true"><div class="pbar-fill" style="transform:scaleX(${ratio.toFixed(3)})"></div></div>
        <div class="dash-stats">
          <div class="muted">${d.lessons} leçon${d.lessons > 1 ? "s" : ""} · ${d.to_review} à revoir · <b>${d.due_today} à réviser aujourd'hui</b></div>
          <div class="muted">${d.last_quiz_at ? `Dernier quiz : ${h(fdate(d.last_quiz_at.slice(0, 10)))} · moyenne ${d.avg_pct}&nbsp;%` : "Aucun quiz effectué"}</div>
        </div>
      </div>`;
    }).join("")}` : ""}
    <h2>Profils</h2>
    ${ps.map((p) => `<div class="card row prof-row">
      <span class="mini-av" style="background:${h(p.color)}" aria-hidden="true">${h(p.emoji)}</span>
      <b class="grow prof-row-name">${h(p.name)}</b>
      <button type="button" class="icon-btn icon-btn-flat" data-e="${h(p.id)}" aria-label="Modifier ${h(p.name)}">${ic("edit")}</button>
      <button type="button" class="icon-btn dng" data-d="${h(p.id)}" aria-label="Supprimer ${h(p.name)}">${ic("trash")}</button>
    </div>`).join("")}
    <button type="button" id="np" style="margin-top:8px">${ic("plus")}<span>Nouveau profil</span></button>
    <h2>Inviter un appareil</h2>
    <div class="card">
      <p class="muted">Lien à usage unique, valable 7 jours : l'appareil qui l'ouvre accède au cartable 30 jours.</p>
      <div class="row" style="margin-top:12px">
        <label class="sr-only" for="il">Nom de l'appareil ou de la personne</label>
        <input class="grow" id="il" placeholder="Pour qui ? (ex : tablette, mamie)">
        <button type="button" class="pri" id="mk">Créer le lien</button>
      </div>
    </div>
    <div id="link"></div>
    ${inv.map((i) => {
      const st = i.revoked_at ? "révoquée" : i.used_at ? "utilisée" : new Date(i.expires_at) < now ? "expirée" : "active";
      return `<div class="card row inv-row">
        <div class="grow inv-meta"><b>${h(i.label || "Appareil invité")}</b><span class="status-pill ${stPill[st]}">${st}</span></div>
        ${st === "active" ? `<button type="button" class="dng btn-sm" data-r="${h(i.id)}">Révoquer</button>` : ""}
      </div>`;
    }).join("")}
    <h2>Données</h2>
    <button type="button" id="ex">${ic("download")}<span>Exporter tout (JSON)</span></button>
  </div>`;
  $("#back").onclick = () => (location.hash = "#/"); $("#lock").onclick = logoutParent;
  app.querySelectorAll("[data-go]").forEach((c) => kbdClick(c, () => (location.hash = "#/p/" + c.dataset.go)));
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
    $("#link").innerHTML = `<div class="card invite-result"><div class="muted">Copie et envoie ce lien (il ne s'affichera qu'une fois) :</div>
      <input readonly value="${h(url)}" aria-label="Lien d'invitation" onfocus="this.select()">
      <button type="button" class="pri" id="cp" style="margin-top:10px">${ic("copy")}<span>Copier le lien</span></button></div>`;
    $("#cp").onclick = () => navigator.clipboard?.writeText(url).then(() => toast("Lien copié", true));
  });
  $("#ex").onclick = () => guarded(async () => {
    const d = await rpc("cartable_export", P()); const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: "application/json" })); a.download = "cartable-export.json"; a.click();
  });
}
function profForm(p) {
  let emoji = p?.emoji || EMOJIS[0], color = p?.color || COLORS[0];
  dialog(`<h2>${p ? "Modifier le profil" : "Nouveau profil"}</h2>
    <label for="n">Prénom</label><input id="n" maxlength="40" value="${h(p?.name || "")}">
    <label>Emoji</label><div class="row picker-grid" id="em">${EMOJIS.map((e) => `<button type="button" class="chip emoji-chip" data-e="${e}" aria-label="Emoji ${e}">${e}</button>`).join("")}</div>
    <label>Couleur</label><div class="row picker-grid" id="co">${COLORS.map((c, idx) => `<button type="button" class="chip swatch" data-c="${c}" style="background:${c}" aria-label="Couleur ${idx + 1}"></button>`).join("")}</div>
    <div class="err" id="e" role="alert"></div>
    <div class="row" style="margin-top:16px"><button type="button" id="no">Annuler</button><button type="button" class="pri grow" id="ok">Enregistrer</button></div>`, (d) => {
    const mark = () => {
      d.querySelectorAll("[data-e]").forEach((b) => { const on = b.dataset.e === emoji; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      d.querySelectorAll("[data-c]").forEach((b) => { const on = b.dataset.c === color; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    };
    d.querySelectorAll("[data-e]").forEach((b) => (b.onclick = () => { emoji = b.dataset.e; mark(); }));
    d.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => { color = b.dataset.c; mark(); }));
    mark();
    d.querySelector("#no").onclick = () => d.close();
    d.querySelector("#ok").onclick = async () => {
      const name = d.querySelector("#n").value.trim(); if (!name) return (d.querySelector("#e").textContent = "Prénom obligatoire.");
      try { await rpc("cartable_profile_save", { ...P(), p_id: p?.id || null, p_name: name, p_emoji: emoji, p_color: color }); d.close(); parent(); } catch (e) { d.querySelector("#e").textContent = "Session parent expirée, reconnecte-toi."; }
    };
  });
}

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
gate();
