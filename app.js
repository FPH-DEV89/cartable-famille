"use strict";

// ---------- thèmes enfants (lecture immédiate pour éviter tout flash)
const THEMES = [
  { id: "village", name: "Le village des amis", color: "#9DD8FF", icons: "🐰🏠", badge: "🏡 Le village des amis", sub: "Le village des amis" },
  { id: "foret", name: "L'aventure de la forêt", color: "#FFF1EA", icons: "🦉🌲", badge: "🌲 L'aventure de la forêt", sub: "L'aventure de la forêt" },
  { id: "papier", name: "Papier & gommettes", color: "#FBF9F5", icons: "✏️⭐", badge: "✏️ Papier & gommettes", sub: "Choisis une gommette pour réviser !" },
  { id: "espace", name: "Mission espace", color: "#150A38", icons: "🚀🪐", badge: "🚀 Mission Espace", sub: "Tes leçons de l'espace" }
];
function getTheme() {
  try {
    const saved = localStorage.getItem("cartable_theme");
    if (THEMES.some((t) => t.id === saved)) return saved;
  } catch {}
  return "village";
}
function curTheme() {
  return THEMES.find((x) => x.id === getTheme()) || THEMES[0];
}
function applyTheme(id) {
  const t = THEMES.find((x) => x.id === id) || THEMES[0];
  document.documentElement.dataset.theme = t.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t.color);
  document.querySelectorAll("[data-theme-badge]").forEach((el) => (el.textContent = t.badge));
  document.querySelectorAll("[data-theme-sub]").forEach((el) => (el.textContent = t.sub));
  return t.id;
}
function setTheme(id) {
  const active = applyTheme(id);
  try { localStorage.setItem("cartable_theme", active); } catch {}
  return active;
}
applyTheme(getTheme());

const B = "https://nsejfmvmlgpnvcikyyub.supabase.co";
const ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5zZWpmbXZtbGdwbnZjaWt5eXViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzODAzMjIsImV4cCI6MjExMTk1NjMyMn0.Oc0sC22jrSkJRM0f_o6XwgDU5sRMh2j1mhVOSH37PV0"; // clé publique anon (les droits réels passent par le code famille côté base)
const SUBJECTS = {
  "Français": ["#FFE8D6", "#9E3B0C", "📖"],
  "Maths": ["#DCEEFF", "#1A4D8F", "🔢"],
  "Histoire-Géo": ["#FFF0C2", "#854008", "🌍"],
  "Sciences": ["#D6F7E2", "#135D30", "🔬"],
  "Anglais": ["#EAE2FF", "#501CA8", "🇬🇧"],
  "Arts": ["#FFE0EE", "#961449", "🎨"],
  "Musique": ["#DFE5FF", "#302A96", "🎵"],
  "Sport": ["#CCF7EE", "#0E5752", "⚽"],
  "Autre": ["#F3EBDC", "#454E5C", "⭐"]
};
const COLORS = ["#E8763A", "#3A7BD5", "#3FAE6A", "#9B6BD6", "#E36E9A"];
const EMOJIS = ["🎒", "🦊", "🐼", "🦁", "🐸", "🦄", "🚀", "🌟", "🎨", "⚽", "🦖", "🦋"];
const $ = (s) => document.querySelector(s);
const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const app = $("#app");
let K = localStorage.getItem("cartable_k") || "";
let TOK = sessionStorage.getItem("cartable_tok") || "";
const starsCache = {}; // compteurs réels observés sans appel réseau supplémentaire

// ---------- icônes SVG inline (trait 2px arrondi)
const ICON = {
  lock: `<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>`,
  unlock: `<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.4-2"/>`,
  play: `<path d="M7.5 5.5v13l11-6.5-11-6.5Z" fill="currentColor"/>`,
  pause: `<path d="M8.5 6v12M15.5 6v12" stroke-width="2.5"/>`,
  stop: `<rect x="6.5" y="6.5" width="11" height="11" rx="2.5" fill="currentColor"/>`,
  volume: `<path d="M11 5L6 9H3v6h3l5 4V5Z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>`,
  edit: `<path d="M16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1 1-4 11.5-11.5Z"/>`,
  trash: `<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/>`,
  download: `<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>`,
  quiz: `<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.8-2.5 2.2-2.5 3.8"/><circle cx="12" cy="17.2" r="0.6" fill="currentColor"/>`,
  check: `<path d="M5 13l4.5 4.5L19 7.5" stroke-width="2.6"/>`,
  x: `<path d="M6 6l12 12M18 6L6 18" stroke-width="2.6"/>`,
  book: `<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5ZM20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5A2.5 2.5 0 0 1 20 22V5.5Z"/>`,
  clip: `<path d="M21 11.5l-8.8 8.8a5 5 0 0 1-7.1-7.1l9.2-9.2a3.3 3.3 0 0 1 4.7 4.7l-9.2 9.2a1.7 1.7 0 0 1-2.4-2.4l8.5-8.5"/>`,
  plus: `<path d="M12 5v14M5 12h14" stroke-width="2.6"/>`,
  back: `<path d="M19 12H5M11 6l-6 6 6 6" stroke-width="2.4"/>`,
  arrow: `<path d="M5 12h14M13 6l6 6-6 6" stroke-width="2.5"/>`,
  star: `<path d="M12 3.5l2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6-4.3-4.2 6-.9L12 3.5Z" fill="currentColor"/>`,
  search: `<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/>`,
  chevron: `<path d="M9 6l6 6-6 6"/>`,
  copy: `<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>`,
  palette: `<path d="M12 3a9 9 0 0 0 0 18h1.5a2.5 2.5 0 0 0 0-5H13a2 2 0 0 1 0-4h4.5A3.5 3.5 0 0 0 21 8.5 5.5 5.5 0 0 0 15.5 3H12Z"/><circle cx="7.5" cy="10.5" r="1.1" fill="currentColor"/><circle cx="10.5" cy="7.5" r="1.1" fill="currentColor"/><circle cx="14.5" cy="7.5" r="1.1" fill="currentColor"/>`
};
function ic(name, label) {
  const a = label ? `role="img" aria-label="${h(label)}"` : `aria-hidden="true"`;
  return `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${a}>${ICON[name] || ""}</svg>`;
}
function brandLogo(cls = "brand-mark") {
  return `<svg class="${cls}" viewBox="0 0 100 100" fill="none" aria-hidden="true"><rect width="100" height="100" rx="26" fill="var(--logo-bg)"/><circle cx="80" cy="20" r="9" fill="#FFE875" opacity="0.9"/><path d="M35 35v-6a15 15 0 0 1 30 0v6" stroke="var(--logo-stroke)" stroke-width="6" stroke-linecap="round"/><rect x="17" y="34" width="66" height="47" rx="15" fill="var(--logo-bag)" stroke="var(--logo-stroke)" stroke-width="4.5"/><path d="M17 47a13 13 0 0 1 13-13h40a13 13 0 0 1 13 13v7c0 4.4-3.6 8-8 8H25c-4.4 0-8-3.6-8-8v-7Z" fill="var(--logo-flap)" stroke="var(--logo-stroke)" stroke-width="4.5"/><rect x="43" y="54" width="14" height="15" rx="5" fill="var(--logo-clasp)" stroke="var(--logo-stroke)" stroke-width="3.5"/><circle cx="50" cy="61.5" r="2.6" fill="#FFFFFF"/></svg>`;
}
function themeBtnHtml() {
  return `<button type="button" class="icon-btn is-theme-btn" id="theme-btn" aria-label="Choisir le thème">${ic("palette")}</button>`;
}
function foretBannerHtml() {
  return `<div class="foret-banner" aria-hidden="true">
    <svg viewBox="0 0 640 230" preserveAspectRatio="xMidYMid slice" fill="none">
      <defs>
        <linearGradient id="fbSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF5D6"/><stop offset="100%" stop-color="#DDF2C8"/></linearGradient>
        <radialGradient id="fbGlow" cx="50%" cy="22%" r="60%"><stop offset="0%" stop-color="#FFE68C" stop-opacity="0.75"/><stop offset="100%" stop-color="#FFE68C" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="640" height="230" fill="url(#fbSky)"/>
      <circle cx="320" cy="40" r="190" fill="url(#fbGlow)"/>
      <path d="M0 170 Q160 132 340 162 T640 148 L640 230 L0 230 Z" fill="#9FD394"/>
      <path d="M0 194 Q210 166 420 192 T640 182 L640 230 L0 230 Z" fill="#70AD68"/>
      <path d="M276 230 L286 96 L342 96 L354 230 Z" fill="#8C562B" stroke="#301400" stroke-width="3"/>
      <path d="M294 126 Q230 112 186 128" stroke="#8C562B" stroke-width="14" stroke-linecap="round"/>
      <path d="M334 114 Q400 100 452 120" stroke="#8C562B" stroke-width="14" stroke-linecap="round"/>
      <g fill="#4E8E50" stroke="#301400" stroke-width="2.5">
        <circle cx="195" cy="64" r="56"/><circle cx="272" cy="42" r="64"/><circle cx="366" cy="40" r="66"/><circle cx="448" cy="64" r="54"/>
        <circle cx="120" cy="76" r="46" fill="#6BB065"/><circle cx="524" cy="76" r="48" fill="#6BB065"/>
      </g>
      <g transform="translate(314 58)">
        <rect x="6" y="28" width="76" height="54" rx="6" fill="#B5713B" stroke="#301400" stroke-width="3"/>
        <path d="M8 46h72M8 64h72" stroke="#78441E" stroke-width="2"/>
        <polygon points="-8,32 44,-6 96,32" fill="#6B3C1B" stroke="#301400" stroke-width="3" stroke-linejoin="round"/>
        <rect x="20" y="42" width="18" height="18" rx="4" fill="#FFE68C" stroke="#301400" stroke-width="2.5"/>
        <rect x="50" y="42" width="18" height="28" rx="5" fill="#5D3316" stroke="#301400" stroke-width="2.5"/>
        <path d="M18 82 v72 M36 82 v72 M18 96 h18 M18 112 h18 M18 128 h18 M18 144 h18" stroke="#6B3C1B" stroke-width="3.5" stroke-linecap="round"/>
      </g>
      <g transform="translate(150 166)">
        <rect x="9" y="12" width="8" height="14" rx="3" fill="#FFF6DF" stroke="#301400" stroke-width="2"/>
        <path d="M1 14C1 4 25 4 25 14Z" fill="#DF5646" stroke="#301400" stroke-width="2"/>
      </g>
      <g transform="translate(476 160)">
        <rect x="9" y="12" width="8" height="14" rx="3" fill="#FFF6DF" stroke="#301400" stroke-width="2"/>
        <path d="M1 14C1 4 25 4 25 14Z" fill="#DF5646" stroke="#301400" stroke-width="2"/>
      </g>
    </svg>
    <div class="foret-banner-foot">
      <span class="foret-banner-pill">L'aventure de la forêt</span>
      <span class="foret-banner-em">🦉 🦊</span>
    </div>
  </div>`;
}
function openThemePicker() {
  const cur = getTheme();
  dialog(`<h2>Choisis ton univers</h2>
    <p class="muted">Change les couleurs et le décor de ton cartable.</p>
    <div class="theme-grid" role="group" aria-label="Thèmes disponibles">${THEMES.map((t) => {
      const active = t.id === cur;
      return `<button type="button" class="theme-card ${active ? "is-current" : ""}" data-theme-pick="${t.id}" aria-pressed="${active}">
        <span class="theme-preview tp-${t.id}" aria-hidden="true">${t.icons}</span>
        <span class="theme-meta">
          <span class="theme-name">${h(t.name)}</span>
          ${active ? `<span class="theme-check" aria-label="Thème actif">${ic("check")}</span>` : ""}
        </span>
      </button>`;
    }).join("")}</div>
    <div class="row" style="margin-top:12px"><button type="button" class="grow" id="th-close">Fermer</button></div>`, (d) => {
    d.querySelector("#th-close").onclick = () => d.close();
    d.querySelectorAll("[data-theme-pick]").forEach((b) => {
      b.onclick = () => {
        setTheme(b.dataset.themePick);
        d.close();
      };
    });
  });
}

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
  if (!K) return noAccess("Ouvre le lien magique reçu d'un parent pour entrer dans ton cartable.");
  try { await rpc("cartable_profiles_list", { k: K }); } catch (e) { if (e instanceof Forbidden) { localStorage.removeItem("cartable_k"); K = ""; return noAccess("Cet appareil n'a plus accès (invitation expirée). Demande un nouveau lien à un parent."); } }
  route();
}
function noAccess(msg) {
  document.body.classList.remove("is-parent");
  app.innerHTML = `<div class="view gate-screen">${brandLogo("gate-logo")}<h1>Cartable</h1>
    <div class="card gate-card"><div class="gate-mascot mascot-slot m-gate" aria-hidden="true"></div><p>${h(msg)}</p></div></div>`;
}

// ---------- utilitaires UI
function subInfo(s) { return SUBJECTS[s] || SUBJECTS.Autre; }
function tag(s) { const [bg, fg, em] = subInfo(s); return `<span class="tag" style="background:${bg};color:${fg}"><span aria-hidden="true">${em}</span><span>${h(s)}</span></span>`; }
function subTile(s) { const [bg, fg, em] = subInfo(s); return `<div class="sub-tile" style="background:${bg};color:${fg}" aria-hidden="true">${em}</div>`; }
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
  document.body.classList.toggle("is-parent", a === "parent");
  window.scrollTo(0, 0);
  const go = { "": home, p: profile, l: lesson, add: add, quiz: quiz, parent: parent }[a || ""] || home;
  guarded(() => go(b));
}

async function home() {
  const ps = await rpc("cartable_profiles_list", { k: K });
  ps.forEach((p) => {
    if (typeof p.acquired_count === "number") starsCache[p.id] = { ...(starsCache[p.id] || {}), done: p.acquired_count };
    else if (typeof p.acquis_count === "number") starsCache[p.id] = { ...(starsCache[p.id] || {}), done: p.acquis_count };
  });
  const hasStars = ps.some((p) => typeof starsCache[p.id]?.done === "number");
  const totalStars = ps.reduce((sum, p) => (typeof starsCache[p.id]?.done === "number" ? sum + starsCache[p.id].done : sum), 0);
  const th = curTheme();
  app.innerHTML = `<div class="view">
    <header class="top">
      <div class="brand">
        ${brandLogo()}
        ${hasStars ? `<div class="star-pill" aria-label="${totalStars} étoile${totalStars > 1 ? "s" : ""}">${ic("star")}<span class="num">${totalStars}</span></div>` : `<span class="brand-name">Cartable</span>`}
      </div>
      <div class="top-actions">
        ${themeBtnHtml()}
        <button type="button" class="parent-pill is-parent-btn" id="par" aria-label="Accéder à l'espace parent">${ic(isParent() ? "unlock" : "lock")}<span>Parent</span></button>
      </div>
    </header>
    ${foretBannerHtml()}
    <div class="home-hero">
      <span class="theme-pill" data-theme-badge>${h(th.badge)}</span>
      <h1>Cartable</h1>
      <p class="lead">${ps.length ? "Qui travaille aujourd'hui ?" : "Prêt pour une belle année d'école."}</p>
    </div>
    ${ps.length ? `<div class="prof-grid">${ps.map((p) => {
      const st = starsCache[p.id]?.done;
      return `<button type="button" class="prof" data-id="${h(p.id)}" style="--pc:${h(p.color)}">
        <span class="prof-main">
          <span class="prof-av" aria-hidden="true">${h(p.emoji)}</span>
          <span class="prof-info">
            <span class="prof-name">${h(p.name)}</span>
            ${typeof st === "number" ? `<span class="prof-sub">${ic("star")}<span class="num">${st} étoile${st > 1 ? "s" : ""}</span></span>` : ""}
          </span>
        </span>
        <span class="prof-go" aria-hidden="true">${ic("arrow")}</span>
      </button>`;
    }).join("")}</div>` : `<div class="card empty"><div class="empty-mascot mascot-slot" aria-hidden="true"></div><p class="empty-title">Aucun profil</p><p>Un parent peut créer un profil avec le cadenas en haut à droite.</p></div>`}
  </div>`;
  app.querySelectorAll(".prof").forEach((b) => (b.onclick = () => (location.hash = "#/p/" + b.dataset.id)));
  $("#theme-btn").onclick = openThemePicker;
  $("#par").onclick = async () => { if (isParent() || (await askPin())) location.hash = "#/parent"; };
}

let filt = { subject: "", status: "a_revoir", q: "" };
async function profile(pid) {
  const ps = await rpc("cartable_profiles_list", { k: K }); const p = ps.find((x) => x.id === pid);
  if (!p) return (location.hash = "#/");
  const ls = await rpc("cartable_lessons_list", { k: K, p_profile: pid, p_subject: filt.subject || null, p_status: filt.status || null, p_q: filt.q || null });
  // Mise à jour du compteur réel d'étoiles uniquement depuis les données déjà reçues (zéro requête supplémentaire)
  if (typeof p.acquired_count === "number") starsCache[pid] = { ...(starsCache[pid] || {}), done: p.acquired_count };
  else if (typeof p.acquis_count === "number") starsCache[pid] = { ...(starsCache[pid] || {}), done: p.acquis_count };
  if (!filt.subject && !filt.q) {
    if (filt.status === "acquis") starsCache[pid] = { ...(starsCache[pid] || {}), done: ls.length };
    else if (filt.status === "a_revoir") starsCache[pid] = { ...(starsCache[pid] || {}), todo: ls.length };
  }
  const sc = starsCache[pid];
  let starHtml = "";
  if (sc && typeof sc.done === "number") {
    const doneCount = sc.done;
    const hasTotal = typeof sc.todo === "number" && (doneCount + sc.todo) > 0;
    const total = hasTotal ? doneCount + sc.todo : Math.max(5, Math.ceil((doneCount + 1) / 5) * 5);
    const ratio = total > 0 ? Math.min(1, doneCount / total) : 0;
    starHtml = `<div class="star-bar" aria-label="${doneCount} étoile${doneCount > 1 ? "s" : ""} gagnée${doneCount > 1 ? "s" : ""}">
      <span class="star-badge">${ic("star")}</span>
      <div class="star-bar-stack">
        <div class="star-bar-top"><span class="num">${doneCount} étoile${doneCount > 1 ? "s" : ""}</span><span class="star-goal num">${hasTotal ? `${doneCount}/${total}` : `Cap ${total}`}</span></div>
        <div class="star-track" aria-hidden="true"><div class="star-fill" style="transform:scaleX(${ratio.toFixed(3)})"></div></div>
      </div>
    </div>`;
  }
  const emptyMsg = (filt.q || filt.subject) ? ["Aucune leçon ici", "Essaie une autre matière ou efface la recherche."]
    : filt.status === "acquis" ? ["Pas encore d'étoile ici", "Réussis un quiz pour gagner ta première leçon acquise !"]
    : ["Bravo, tout est à jour !", "Appuie sur le bouton Ajouter pour enregistrer une leçon."];
  const th = curTheme();
  app.innerHTML = `<div class="view">
    <header class="top sticky-top">
      <button type="button" class="icon-btn icon-btn-flat" id="back" aria-label="Retour à l'accueil">${ic("back")}</button>
      ${starHtml}
      <div class="top-actions">${themeBtnHtml()}</div>
    </header>
    <section class="list-hero">
      <span class="list-hero-av" aria-hidden="true">${h(p.emoji)}</span>
      <div>
        <h1 class="top-title">Les leçons de ${h(p.name)}</h1>
        <p class="list-hero-sub" data-theme-sub>${h(th.sub)}</p>
      </div>
    </section>
    <div class="chips-scroll" role="group" aria-label="Filtrer par matière">
      <button type="button" class="chip ${!filt.subject ? "on" : ""}" data-m="" aria-pressed="${!filt.subject}"><span class="chip-em" aria-hidden="true">✨</span><span>Toutes</span></button>${Object.keys(SUBJECTS).map((s) => {
        const [bg, fg, em] = subInfo(s);
        return `<button type="button" class="chip ${filt.subject === s ? "on" : ""}" data-m="${h(s)}" aria-pressed="${filt.subject === s}" style="--sub-bg:${bg};--sub-fg:${fg}"><span class="chip-em" aria-hidden="true">${em}</span><span>${h(s)}</span></button>`;
      }).join("")}
    </div>
    <div class="seg" role="group" aria-label="Statut des leçons">
      <button type="button" class="chip ${filt.status === "a_revoir" ? "on" : ""}" data-s="a_revoir" aria-pressed="${filt.status === "a_revoir"}">À revoir</button>
      <button type="button" class="chip ${filt.status === "acquis" ? "on" : ""}" data-s="acquis" aria-pressed="${filt.status === "acquis"}">Acquises ⭐</button>
    </div>
    <div class="search-wrap">${ic("search")}<label class="sr-only" for="q">Rechercher une leçon</label><input id="q" type="search" placeholder="Rechercher une leçon…" value="${h(filt.q)}"></div>
    ${ls.map((l) => {
      const done = l.status === "acquis";
      const [bg, fg] = subInfo(l.subject);
      const excerpt = (l.summary || l.content || "").slice(0, 95);
      return `<article class="card lc" data-id="${h(l.id)}" tabindex="0" role="button" style="--sub-bg:${bg};--sub-fg:${fg}">
        ${subTile(l.subject)}
        <div class="lc-body">
          <div class="lc-meta">${tag(l.subject)}<span class="muted lc-date">${h(relDate(l.lesson_date))}</span></div>
          <h2 class="lc-title">${h(l.title)}</h2>
          ${excerpt ? `<p class="muted lc-excerpt">${h(excerpt)}</p>` : ""}
        </div>
        <span class="lc-go ${done ? "is-done" : ""}" aria-hidden="true">${ic(done ? "star" : "play")}</span>
      </article>`;
    }).join("") || `<div class="card empty"><div class="empty-mascot mascot-slot m-list" aria-hidden="true"></div><p class="empty-title">${emptyMsg[0]}</p><p>${emptyMsg[1]}</p></div>`}
    <button type="button" class="pri fab" id="add">${ic("plus")}<span>Ajouter</span></button>
  </div>`;
  $("#back").onclick = () => (location.hash = "#/");
  $("#theme-btn").onclick = openThemePicker;
  app.querySelectorAll(".lc").forEach((c) => kbdClick(c, () => (location.hash = "#/l/" + c.dataset.id)));
  app.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => { filt.status = b.dataset.s; profile(pid); }));
  app.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { filt.subject = b.dataset.m; profile(pid); }));
  let t; $("#q").oninput = (e) => { clearTimeout(t); t = setTimeout(() => { filt.q = e.target.value; profile(pid).then(() => { const q = $("#q"); q?.focus(); q?.setSelectionRange(99, 99); }); }, 400); };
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
      ${themeBtnHtml()}
    </header>
    <div class="lesson-meta">
      ${tag(l.subject)}
      <span class="status-pill ${done ? "is-done" : "is-todo"}">${ic(done ? "check" : "book")}<span>${done ? "Acquise ⭐" : "À revoir"}</span></span>
    </div>
    <h1 class="lesson-title">${h(l.title)}</h1>
    ${l.summary ? `<section class="card note-box"><div class="note-head"><span class="note-bulb" aria-hidden="true">💡</span><span>À retenir</span></div><pre id="ts">${h(l.summary)}</pre></section>` : ""}
    <button type="button" class="pri quiz-cta" id="quiz">${ic("quiz")}<span>Réviser avec le quiz</span></button>
    <h2>Texte de la leçon</h2>
    <div class="card reading-card"><pre id="tc">${h(l.content) || "<i>(vide)</i>"}</pre></div>
    <div id="docs"></div>
    <div class="lesson-actions">
      <button type="button" id="edit">${ic("edit")}<span>Modifier</span></button>
      <button type="button" class="dng dng-ghost" id="del">${ic("trash")}<span>Supprimer</span></button>
    </div>
    <section class="player" aria-label="Lecteur audio de la leçon">
      <div class="player-inner">
        <div class="player-main">
          ${playable ? `<button type="button" class="play-btn" id="say" aria-label="Écouter la leçon">${ic("volume")}</button><button type="button" class="pause-btn" id="pz" hidden aria-label="Mettre en pause">${ic("pause")}</button>` : ""}
          <div class="player-track">
            <div class="player-title">${h(l.title)}</div>
            <div class="muted player-hint">${playable ? "Écouter la leçon à voix haute" : "Aucun texte à lire"}</div>
            <div id="tl" hidden><progress id="tlb" value="0" max="1"></progress><div class="muted player-time" id="tlt"></div></div>
          </div>
        </div>
        <label class="speed-row" for="vs">
          <span class="speed-side"><span class="speed-animal" role="img" aria-label="Lent">🐢</span><span>Vitesse</span></span>
          <input id="vs" type="range" min="0.5" max="1.1" step="0.05">
          <span class="speed-side"><span class="speed-animal" role="img" aria-label="Rapide">🐇</span><b class="speed-val" id="vv"></b></span>
        </label>
      </div>
    </section>
  </div>`;
  $("#back").onclick = () => (location.hash = "#/p/" + l.profile_id);
  $("#theme-btn").onclick = openThemePicker;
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
    if (b) { b.innerHTML = ic("volume"); b.setAttribute("aria-label", "Écouter la leçon"); b.classList.remove("is-playing"); }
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
    delete starsCache[l.profile_id];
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
        delete starsCache[l.profile_id];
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
function thinkingCard(title, sub, slot = "m-add") {
  return `<div class="card status-card">
    <div class="think-mascot" aria-hidden="true"><span class="mascot-slot ${slot}"></span><span class="think-bubble">💭</span></div>
    <div><b>${h(title)}</b><div class="muted">${h(sub)}</div></div>
  </div>`;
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
        <span class="drop-ic" aria-hidden="true">📷</span>
        <span><span class="drop-title">Prendre en photo</span><span class="drop-hint">Photographie directement la page du cahier</span></span>
        <input id="cam" class="sr-file" type="file" accept="image/*" capture="environment">
      </label>
      <label class="drop" for="fil">
        <span class="drop-ic" aria-hidden="true">📁</span>
        <span><span class="drop-title">Mes fichiers</span><span class="drop-hint">Photos, PDF, Word, PowerPoint, audio ou texte (5 max)</span></span>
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
        st.innerHTML = thinkingCard(`J'envoie le fichier ${i + 1}/${files.length}…`, "Je prépare ta page tout doucement !");
        const f = await shrink(files[i]); const fd = new FormData();
        fd.append("k", K); fd.append("tok", TOK); fd.append("profileId", pid); fd.append("file", f);
        ids.push((await edge(null, fd)).document.id);
      }
      let mode = "split";
      if (ids.length > 1) mode = confirm("Plusieurs pages : OK = une seule leçon (pages assemblées), Annuler = une leçon par page.") ? "merge" : "split";
      setStep(2);
      st.innerHTML = thinkingCard("Je lis attentivement ta leçon…", "Encore 10 à 30 secondes et ce sera prêt !");
      const { drafts } = await edge({ action: "extract", ...P(), documentIds: ids, mode });
      review(pid, drafts, 0);
    } catch (e) {
      if (e instanceof Forbidden) throw e;
      st.innerHTML = `<div class="err-box err" role="alert">${h(e.message)}</div>`
        + (e.data?.documentId ? `<div class="card"><p class="muted">Le fichier a bien été conservé. Tu peux saisir la leçon à la main.</p><button type="button" class="pri" id="manual">Créer la leçon à la main (fichier conservé)</button></div>` : "");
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
      delete starsCache[pid];
      if (i + 1 < drafts.length) review(pid, drafts, i + 1); else location.hash = "#/p/" + pid;
    } catch (e) { if (e instanceof Forbidden) throw e; $("#e").textContent = "Titre et matière obligatoires."; }
  });
}

// ---------- quiz
function confettiHtml() {
  const cols = ["#FFD447", "#FF7B93", "#6CD68E", "#5EC2FF", "#C39BFF", "#FFA552"];
  return `<div class="confetti-layer" aria-hidden="true">${Array.from({ length: 14 }, (_, k) =>
    `<span class="confetti-dot" style="left:${6 + k * 6.8}%;background:${cols[k % cols.length]};animation-delay:${(k % 5) * 140}ms"></span>`
  ).join("")}</div>`;
}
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
    ${thinkingCard("Je prépare 5 petites questions…", "Tiens-toi prêt, ça arrive tout de suite !", "m-quiz")}
  </div>`;
  $("#back").onclick = () => (location.hash = "#/l/" + lid);
  let qs; try { qs = (await edge({ action: "quiz", k: K, lessonId: lid })).questions; } catch (e) { if (e instanceof Forbidden) throw e; app.insertAdjacentHTML("beforeend", `<div class="err-box err" role="alert">${h(e.message)}</div>`); return; }
  let n = 0, score = 0;
  const letters = ["A", "B", "C", "D"];
  const show = () => {
    const q = qs[n];
    const shortOpts = q.options.every((o) => String(o).length <= 28);
    const sc = l?.profile_id ? starsCache[l.profile_id] : null;
    const subEm = subInfo(l?.subject)[2];
    app.innerHTML = `<div class="view view-sticky">
      <header class="top sticky-top">
        <button type="button" class="icon-btn icon-btn-flat" id="back" aria-label="Quitter le quiz">${ic("back")}</button>
        ${sc && typeof sc.done === "number" ? `<div class="star-pill" aria-label="${sc.done} étoile${sc.done > 1 ? "s" : ""}">${ic("star")}<span class="num">${sc.done}</span></div>` : `<span class="quiz-count">Quiz · ${n + 1}/5</span>`}
        ${themeBtnHtml()}
      </header>
      <section class="quiz-progress-card" aria-label="Progression : question ${n + 1} sur 5">
        <span class="quiz-count">Question ${n + 1} sur 5</span>
        <div class="quiz-bar-track" aria-hidden="true"><div class="quiz-bar-fill" style="transform:scaleX(${((n + 1) / 5).toFixed(2)})"></div></div>
        <div class="quiz-steps">${[0, 1, 2, 3, 4].map((k) =>
          `<span class="qseg ${k < n ? "done" : k === n ? "cur" : ""}" aria-hidden="true">${k <= n ? "★" : "☆"}</span>`
        ).join("")}</div>
      </section>
      <section class="quiz-hero">
        <span class="quiz-mascot mascot-slot m-quiz" aria-hidden="true"></span>
        <span class="quiz-tag"><span aria-hidden="true">${subEm}</span><span>${h(l?.subject || "Quiz")} · Question ${n + 1}/5</span></span>
        <h1 class="quiz-q">${h(q.question)}</h1>
      </section>
      <div class="opt-grid ${shortOpts ? "is-grid2" : ""}">${q.options.map((o, i) => `<button type="button" class="opt" data-i="${i}"><span class="opt-key">${letters[i] || i + 1}</span><span class="opt-txt">${h(o)}</span><span class="opt-mark" aria-hidden="true"></span></button>`).join("")}</div>
      <div id="fb" aria-live="polite"></div>
    </div>`;
    $("#back").onclick = () => (location.hash = "#/l/" + lid);
    $("#theme-btn").onclick = openThemePicker;
    app.querySelectorAll(".opt").forEach((b) => (b.onclick = () => {
      const i = +b.dataset.i, good = i === q.correct;
      app.querySelectorAll(".opt").forEach((x) => {
        x.disabled = true;
        if (+x.dataset.i === q.correct) { x.classList.add("good"); x.querySelector(".opt-mark").innerHTML = ic("check", "Bonne réponse"); }
      });
      if (good) score++;
      else { b.classList.add("bad"); b.querySelector(".opt-mark").innerHTML = ic("x", "Mauvaise réponse"); }
      $("#fb").innerHTML = `<div class="card fb-card"><div class="fb-head ${good ? "ok" : "err"}">${ic(good ? "check" : "x")}<span>${good ? "Bravo, bonne réponse !" : "Pas tout à fait, regardons ensemble"}</span></div><p>${h(q.explication)}</p></div>
        <div class="sticky-bar"><div class="sticky-bar-inner"><button type="button" class="btn-sun grow" id="nx"><span>${n < 4 ? "Question suivante" : "Voir ma récompense !"}</span>${ic("arrow")}</button></div></div>`;
      $("#nx").onclick = () => (++n < 5 ? show() : end());
    }));
  };
  const end = async () => {
    let r = null; try { r = await rpc("cartable_review_record", { k: K, p_lesson: lid, p_score: score, p_total: 5 }); } catch {}
    if (r?.status === "acquis" && l?.profile_id) delete starsCache[l.profile_id];
    const circ = 2 * Math.PI * 56;
    const offset = (circ * (1 - score / 5)).toFixed(1);
    const trophy = score >= 4 ? "🏆" : score === 3 ? "🌟" : "⭐";
    const title = score >= 4 ? "Bravo champion !" : score === 3 ? "Super travail !" : "Bien essayé, continue !";
    app.innerHTML = `<div class="view">
      <h1 class="score-title">${title}</h1>
      <div class="score-wrap">
        ${score >= 3 ? confettiHtml() : ""}
        <div class="card score-card">
          <div class="score-trophy" aria-hidden="true">${trophy}</div>
          <div class="score-stars" aria-label="${score} étoiles sur 5">${[0, 1, 2, 3, 4].map((k) => `<span class="${k < score ? "" : "s-off"}" aria-hidden="true">⭐</span>`).join("")}</div>
          <div class="score-ring">
            <svg viewBox="0 0 140 140" aria-hidden="true">
              <circle class="ring-bg" cx="70" cy="70" r="56" fill="none" stroke-width="12"/>
              <circle class="ring-fg ${score >= 4 ? "is-great" : ""}" cx="70" cy="70" r="56" fill="none" stroke-width="12" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset}"/>
            </svg>
            <div class="score-val"><strong>${score}</strong><span>sur 5</span></div>
          </div>
          ${r ? (r.status === "acquis" ? `<div class="ok status-inline">${ic("check")}<span>Leçon acquise ! ⭐</span></div>`
            : `<p class="lead">${score >= 4 ? "Encore une belle révision et elle sera acquise !" : "On la revoit bientôt ensemble, tu vas y arriver !"}</p>`) : ""}
        </div>
      </div>
      <div class="row" style="margin-top:16px">
        <button type="button" class="btn-sun grow" id="again">Rejouer</button>
        <button type="button" class="grow" id="bk">Retour à la leçon</button>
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
  const colorById = Object.fromEntries(ps.map((p) => [p.id, p.color]));
  dash.forEach((d) => { starsCache[d.profile_id] = { done: Math.max(0, (d.lessons || 0) - (d.to_review || 0)), todo: d.to_review || 0 }; });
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
      const barColor = colorById[d.profile_id] || "";
      return `<div class="card dash" data-go="${h(d.profile_id)}" tabindex="0" role="button">
        <div class="dash-head">
          <span class="dash-who"><span class="dash-emoji" aria-hidden="true">${h(d.emoji)}</span><span>${h(d.name)}</span></span>
          ${d.due_today ? `<span class="status-pill is-todo num">${d.due_today} à réviser</span>` : ic("chevron")}
        </div>
        <div class="pbar-head"><span class="muted num">${done} / ${d.lessons} acquise${done > 1 ? "s" : ""}</span><span class="pbar-pct">${pct}&nbsp;%</span></div>
        <div class="pbar" aria-hidden="true"><div class="pbar-fill" style="${barColor ? `--bar-c:${h(barColor)};` : ""}transform:scaleX(${ratio.toFixed(3)})"></div></div>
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
