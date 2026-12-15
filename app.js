"use strict";

// ---------- thèmes enfants (lecture immédiate + CSS statique par thème)
const THEMES = [
  { id: "village", name: "Le village des amis", color: "#f9f9ff", icons: "🐰🏠", badge: "🏡 Le village des amis", sub: "Le village des amis" },
  { id: "foret", name: "L'aventure de la forêt", color: "#fff8f5", icons: "🦉🌲", badge: "🌲 L'aventure de la forêt", sub: "L'aventure de la forêt" },
  { id: "papier", name: "Papier & gommettes", color: "#fbf9f5", icons: "✏️⭐", badge: "✏️ Papier & gommettes", sub: "Choisis une gommette pour réviser !" },
  { id: "espace", name: "Mission espace", color: "#150a38", icons: "🚀🪐", badge: "🚀 Mission Espace", sub: "Tes leçons de l'espace" }
];
let activeRerender = null;
let lastProfileId = "";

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
  const root = document.documentElement;
  root.dataset.theme = t.id;
  root.classList.toggle("dark", t.id === "espace");
  root.classList.toggle("light", t.id !== "espace");
  const link = document.getElementById("themecss");
  if (link) {
    const target = `theme-${t.id}.css`;
    if (link.getAttribute("href") !== target) link.setAttribute("href", target);
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t.color);
  return t.id;
}
function setTheme(id) {
  const active = applyTheme(id);
  try { localStorage.setItem("cartable_theme", active); } catch {}
  if (activeRerender) activeRerender();
  else if (K) route();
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
const SUBJECT_MAT_ICON = {
  "Français": "menu_book",
  "Maths": "calculate",
  "Histoire-Géo": "public",
  "Sciences": "eco",
  "Anglais": "translate",
  "Arts": "palette",
  "Musique": "music_note",
  "Sport": "sports_soccer",
  "Autre": "auto_stories"
};
const SUBJECT_ESPACE_ICON = {
  "Français": "edit_note",
  "Maths": "smart_toy",
  "Histoire-Géo": "explore",
  "Sciences": "public",
  "Anglais": "translate",
  "Arts": "palette",
  "Musique": "music_note",
  "Sport": "sports_soccer",
  "Autre": "auto_stories"
};
const COLORS = ["#E8763A", "#3A7BD5", "#3FAE6A", "#9B6BD6", "#E36E9A"];
const EMOJIS = ["🎒", "🦊", "🐼", "🦁", "🐸", "🦄", "🚀", "🌟", "🎨", "⚽", "🦖", "🦋"];
const $ = (s) => document.querySelector(s);
const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const app = $("#app");
let K = localStorage.getItem("cartable_k") || "";
let TOK = sessionStorage.getItem("cartable_tok") || "";
const starsCache = {}; // compteurs réels observés sans appel réseau supplémentaire

// ---------- helpers icônes Material Symbols & SVG de secours
function ms(name, cls = "", filled = false) {
  const st = filled ? ` style="font-variation-settings: 'FILL' 1;"` : "";
  return `<span class="material-symbols-outlined ${cls}" aria-hidden="true"${st}>${name}</span>`;
}
function brandLogo(cls = "w-12 h-12 shrink-0") {
  return `<svg class="${cls}" viewBox="0 0 100 100" fill="none" aria-hidden="true"><rect width="100" height="100" rx="26" fill="#5ab2ff"/><circle cx="80" cy="20" r="9" fill="#FFE875" opacity="0.9"/><path d="M35 35v-6a15 15 0 0 1 30 0v6" stroke="#111c2d" stroke-width="6" stroke-linecap="round"/><rect x="17" y="34" width="66" height="47" rx="15" fill="#ffe16d" stroke="#111c2d" stroke-width="4.5"/><path d="M17 47a13 13 0 0 1 13-13h40a13 13 0 0 1 13 13v7c0 4.4-3.6 8-8 8H25c-4.4 0-8-3.6-8-8v-7Z" fill="#fff0a8" stroke="#111c2d" stroke-width="4.5"/><rect x="43" y="54" width="14" height="15" rx="5" fill="#ff7b93" stroke="#111c2d" stroke-width="3.5"/><circle cx="50" cy="61.5" r="2.6" fill="#FFFFFF"/></svg>`;
}

// ---------- composants Stitch par thème (classes Tailwind littérales pour le scanner)
const UI = {
  village: {
    body: "bg-surface text-on-surface min-h-screen relative overflow-x-hidden flex flex-col antialiased selection:bg-primary-fixed",
    bodyHome: "bg-surface text-on-surface min-h-screen relative overflow-x-hidden flex flex-col antialiased",
    bodyParent: "is-parent bg-surface text-on-surface min-h-screen relative overflow-x-hidden flex flex-col antialiased",
    backdrop: `<div class="fixed inset-x-0 top-0 h-64 bg-gradient-to-b from-surface-container to-surface pointer-events-none -z-10"></div>`,
    header: "sticky top-0 z-40 bg-surface-container-low/95 backdrop-blur-md shadow-md w-full px-5 py-3 flex justify-between items-center gap-3",
    iconBtn: "w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-lowest text-on-surface flex items-center justify-center border-b-4 border-outline-variant ambient-card-shadow active:translate-y-0.5 transition-all duration-150 hover:bg-surface-container shrink-0",
    card: "bg-surface-container-lowest rounded-lg p-5 border-b-4 border-surface-dim ambient-card-shadow",
    noteCard: "bg-tertiary-fixed text-on-tertiary-fixed rounded-lg p-5 border-b-4 border-tertiary-fixed-dim ambient-card-shadow",
    btnPri: "min-h-[56px] px-6 rounded-full bg-primary-container text-on-primary-container font-headline-sm text-headline-sm border-b-4 border-primary tactile-shadow-lg tactile-press transition-all duration-150 hover:bg-primary-fixed-dim inline-flex items-center justify-center gap-2",
    btnSun: "min-h-[60px] px-6 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-headline-sm text-headline-sm border-b-4 border-tertiary-fixed-dim tactile-shadow-lg tactile-press transition-all duration-150 hover:bg-tertiary-fixed-dim inline-flex items-center justify-center gap-2",
    btnSec: "min-h-[56px] px-5 rounded-full bg-surface-container-lowest text-on-surface font-label-lg text-label-lg border-b-4 border-surface-dim tactile-shadow tactile-press transition-all duration-150 hover:bg-surface-container-low inline-flex items-center justify-center gap-2",
    btnDng: "min-h-[56px] px-5 rounded-full bg-error-container text-on-error-container font-label-lg text-label-lg border-b-4 border-error/30 tactile-shadow tactile-press transition-all duration-150 inline-flex items-center justify-center gap-2",
    input: "w-full min-h-[52px] px-4 py-3 rounded-lg bg-surface-container-lowest border-2 border-outline-variant text-on-surface font-body-md text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20",
    player: "player fixed bottom-0 left-0 right-0 z-40 bg-surface-container-low border-t-2 border-surface-dim rounded-t-lg ambient-float-shadow",
    stickyBar: "fixed bottom-0 left-0 right-0 z-40 bg-surface-container-low/95 backdrop-blur-md border-t border-outline-variant/40",
    pillDone: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md",
    pillTodo: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-md text-label-md",
    pillNeutral: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md",
    pillBad: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-error-container text-on-error-container font-label-md text-label-md",
    errBox: "bg-error-container text-on-error-container border-2 border-error/40 rounded-lg p-4 font-body-md text-body-md",
    dropPri: "relative flex items-center gap-4 p-5 min-h-[112px] rounded-lg bg-error-container text-on-error-container border-b-4 border-error/25 ambient-card-shadow cursor-pointer active:translate-y-0.5 transition-all duration-150",
    dropSec: "relative flex items-center gap-4 p-5 min-h-[112px] rounded-lg bg-primary-fixed text-on-primary-fixed border-b-4 border-primary/25 ambient-card-shadow cursor-pointer active:translate-y-0.5 transition-all duration-150",
    stepActive: "bg-tertiary-fixed text-on-tertiary-fixed border-b-4 border-tertiary-fixed-dim",
    stepDone: "bg-secondary-container text-on-secondary-container border-b-4 border-secondary/40",
    stepIdle: "bg-surface-container-lowest text-on-surface-variant border-b-4 border-surface-dim",
    toastOk: "bg-secondary text-on-secondary shadow-lg",
    toastErr: "bg-error text-on-error shadow-lg",
    mascotImg: "assets/img1.jpg",
    mascotEmoji: "🐰"
  },
  foret: {
    body: "bg-background text-on-background min-h-screen relative overflow-x-hidden flex flex-col antialiased selection:bg-tertiary-fixed selection:text-on-tertiary-fixed",
    bodyHome: "bg-surface text-on-surface font-body-md text-body-md min-h-screen flex flex-col selection:bg-tertiary-fixed selection:text-on-tertiary-fixed",
    bodyParent: "is-parent bg-surface text-on-surface min-h-screen relative overflow-x-hidden flex flex-col antialiased",
    backdrop: "",
    header: "sticky top-0 z-40 bg-surface-container-low shadow-sm w-full px-5 py-3 flex justify-between items-center gap-3",
    iconBtn: "tactile-btn w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-lowest border-2 border-on-surface flex items-center justify-center text-on-surface transition-all duration-150 shrink-0",
    card: "bg-surface-container-lowest rounded-xl border-2 border-on-surface p-5 tactile-shadow",
    noteCard: "bg-tertiary-fixed text-on-tertiary-fixed rounded-xl border-2 border-on-surface p-5 tactile-shadow",
    btnPri: "tactile-btn min-h-[56px] px-6 rounded-full bg-secondary-container text-on-secondary-container border-2 border-on-surface font-label-lg text-label-lg transition-all duration-150 inline-flex items-center justify-center gap-2",
    btnSun: "tactile-btn min-h-[60px] px-6 rounded-full bg-tertiary-fixed-dim text-on-tertiary-fixed border-2 border-on-surface font-label-lg text-label-lg transition-all duration-150 inline-flex items-center justify-center gap-2",
    btnSec: "tactile-btn min-h-[56px] px-5 rounded-full bg-surface-container-lowest text-on-surface border-2 border-on-surface font-label-lg text-label-lg transition-all duration-150 inline-flex items-center justify-center gap-2",
    btnDng: "tactile-btn min-h-[56px] px-5 rounded-full bg-error-container text-on-error-container border-2 border-error font-label-lg text-label-lg transition-all duration-150 inline-flex items-center justify-center gap-2",
    input: "w-full min-h-[52px] px-4 py-3 rounded-xl bg-surface-container-lowest border-2 border-on-surface text-on-surface font-body-md text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20",
    player: "player fixed bottom-0 left-0 right-0 z-40 bg-surface-container-low border-t-2 border-on-surface rounded-t-xl shadow-lg",
    stickyBar: "fixed bottom-0 left-0 right-0 z-40 bg-surface-container-low border-t-2 border-on-surface",
    pillDone: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed border border-on-surface font-label-md text-label-md",
    pillTodo: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed border border-on-surface font-label-md text-label-md",
    pillNeutral: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-on-surface-variant border border-on-surface/40 font-label-md text-label-md",
    pillBad: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-error-container text-on-error-container border border-error font-label-md text-label-md",
    errBox: "bg-error-container text-on-error-container border-2 border-error rounded-xl p-4 font-body-md text-body-md",
    dropPri: "tactile-card relative flex items-center gap-4 p-5 min-h-[112px] rounded-xl bg-surface-container-low border-2 border-on-surface text-on-surface cursor-pointer transition-all duration-150",
    dropSec: "tactile-card relative flex items-center gap-4 p-5 min-h-[112px] rounded-xl bg-primary-fixed border-2 border-on-surface text-on-primary-fixed cursor-pointer transition-all duration-150",
    stepActive: "bg-tertiary-fixed-dim text-on-tertiary-fixed border-2 border-on-surface tactile-shadow-sm",
    stepDone: "bg-primary-fixed text-on-primary-fixed border-2 border-on-surface",
    stepIdle: "bg-surface-container-lowest text-on-surface-variant border-2 border-on-surface/40",
    toastOk: "bg-primary text-on-primary border-2 border-on-surface tactile-shadow-sm",
    toastErr: "bg-error text-on-error border-2 border-on-surface tactile-shadow-sm",
    mascotImg: "assets/img7.jpg",
    mascotEmoji: "🦉"
  },
  papier: {
    body: "notebook-paper text-on-background min-h-screen relative overflow-x-hidden flex flex-col antialiased selection:bg-primary-fixed selection:text-on-primary-fixed",
    bodyHome: "notebook-paper-home min-h-screen text-on-surface flex flex-col justify-between antialiased selection:bg-primary-fixed selection:text-on-primary-fixed",
    bodyParent: "is-parent bg-surface text-on-surface min-h-screen relative overflow-x-hidden flex flex-col antialiased",
    backdrop: "",
    header: "sticky top-0 z-40 bg-surface-container-lowest shadow-sm w-full px-margin py-space-sm flex justify-between items-center gap-3",
    iconBtn: "min-h-[56px] min-w-[56px] w-14 h-14 rounded-full bg-surface-container-low hover:bg-surface-container active:translate-y-0.5 transition-all duration-150 flex items-center justify-center text-primary sticker-shadow shrink-0",
    card: "bg-surface-container-lowest rounded-xl p-5 sticker-shadow",
    noteCard: "relative bg-surface-container-lowest rounded-xl p-5 pt-7 floating-shadow",
    btnPri: "tactile-btn min-h-[56px] px-6 rounded-xl bg-primary-container text-on-primary-container font-label-lg text-label-lg hover:bg-primary-fixed-dim transition-all duration-150 inline-flex items-center justify-center gap-2",
    btnSun: "tactile-btn min-h-[60px] px-6 rounded-xl bg-primary-container text-on-primary-container font-label-lg text-label-lg hover:bg-primary-fixed-dim transition-all duration-150 inline-flex items-center justify-center gap-2",
    btnSec: "sticker-shadow min-h-[56px] px-5 rounded-xl bg-surface-container-lowest text-on-surface font-label-lg text-label-lg hover:bg-surface-container active:translate-y-0.5 transition-all duration-150 inline-flex items-center justify-center gap-2",
    btnDng: "sticker-shadow min-h-[56px] px-5 rounded-xl bg-error-container text-on-error-container font-label-lg text-label-lg active:translate-y-0.5 transition-all duration-150 inline-flex items-center justify-center gap-2",
    input: "w-full min-h-[52px] px-4 py-3 rounded-xl bg-surface-container-lowest border-2 border-outline-variant text-on-surface font-body-md text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20",
    player: "player fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest border-t border-outline-variant/50 rounded-t-xl floating-shadow",
    stickyBar: "fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md border-t border-outline-variant/50",
    pillDone: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant font-label-md text-label-md",
    pillTodo: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-md text-label-md",
    pillNeutral: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md",
    pillBad: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-error-container text-on-error-container font-label-md text-label-md",
    errBox: "bg-error-container text-on-error-container border-2 border-error/40 rounded-xl p-4 font-body-md text-body-md",
    dropPri: "sticker-card relative flex items-center gap-4 p-5 pt-6 min-h-[112px] rounded-xl bg-secondary-fixed text-on-secondary-fixed cursor-pointer",
    dropSec: "sticker-card relative flex items-center gap-4 p-5 pt-6 min-h-[112px] rounded-xl bg-primary-fixed text-on-primary-fixed cursor-pointer",
    stepActive: "bg-primary-container text-on-primary-container sticker-shadow",
    stepDone: "bg-tertiary-fixed text-on-tertiary-fixed-variant sticker-shadow",
    stepIdle: "bg-surface-container-lowest text-on-surface-variant sticker-shadow",
    toastOk: "bg-tertiary-container text-on-tertiary floating-shadow",
    toastErr: "bg-error text-on-error floating-shadow",
    mascotImg: "assets/img3.jpg",
    mascotEmoji: "🦊"
  },
  espace: {
    body: "bg-background text-on-background min-h-screen relative overflow-x-hidden flex flex-col antialiased",
    bodyHome: "bg-surface text-on-surface min-h-screen flex flex-col justify-between relative overflow-x-hidden select-none",
    bodyParent: "is-parent bg-surface text-on-surface min-h-screen relative overflow-x-hidden flex flex-col antialiased",
    backdrop: `<div class="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <div class="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-surface-container-high opacity-40 blur-3xl"></div>
      <div class="absolute top-1/3 -right-20 w-64 h-64 rounded-full bg-secondary-container opacity-15 blur-3xl"></div>
      <div class="absolute bottom-24 left-10 w-48 h-48 rounded-full bg-primary-container opacity-10 blur-3xl"></div>
      <span class="absolute top-20 left-8 w-2 h-2 rounded-full bg-primary-container star-twinkle"></span>
      <span class="absolute top-36 right-12 w-1.5 h-1.5 rounded-full bg-secondary star-twinkle" style="animation-delay: 0.8s;"></span>
      <span class="absolute top-64 left-1/4 w-1.5 h-1.5 rounded-full bg-primary star-twinkle" style="animation-delay: 1.5s;"></span>
      <span class="absolute bottom-44 right-10 w-2 h-2 rounded-full bg-primary-container star-twinkle" style="animation-delay: 2.1s;"></span>
      <span class="absolute bottom-60 left-12 w-1.5 h-1.5 rounded-full bg-tertiary-fixed star-twinkle" style="animation-delay: 1.1s;"></span>
    </div>`,
    header: "sticky top-0 z-40 w-full bg-surface-container rounded-b-lg shadow-md px-margin py-space-sm flex justify-between items-center gap-space-sm",
    iconBtn: "sticker-btn w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-high hover:bg-surface-bright text-primary flex items-center justify-center border-2 border-primary/40 transition-all duration-150 shrink-0",
    card: "bg-surface-container rounded-lg p-5 border-4 border-primary/70 sticker-shadow",
    noteCard: "bg-surface-container-high rounded-lg p-5 border-4 border-primary-container glow-primary text-on-surface",
    btnPri: "sticker-shadow-gold min-h-[56px] px-6 rounded-full bg-primary-container text-on-primary-fixed border-4 border-primary font-label-lg text-label-lg active:translate-y-1 transition-all duration-150 inline-flex items-center justify-center gap-2",
    btnSun: "sticker-shadow-gold min-h-[60px] px-6 rounded-full bg-primary-container text-on-primary-fixed border-4 border-primary font-label-lg text-label-lg active:translate-y-1 transition-all duration-150 inline-flex items-center justify-center gap-2",
    btnSec: "sticker-btn min-h-[56px] px-5 rounded-full bg-surface-container-high text-on-surface border-2 border-outline-variant hover:bg-surface-bright font-label-lg text-label-lg transition-all duration-150 inline-flex items-center justify-center gap-2",
    btnDng: "sticker-btn min-h-[56px] px-5 rounded-full bg-error-container text-on-error-container border-2 border-error font-label-lg text-label-lg transition-all duration-150 inline-flex items-center justify-center gap-2",
    input: "w-full min-h-[52px] px-4 py-3 rounded-lg bg-surface-container-low border-2 border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body-md text-body-md focus:border-secondary focus:ring-2 focus:ring-secondary/25",
    player: "player fixed bottom-0 left-0 right-0 z-40 bg-surface-container border-t-4 border-secondary rounded-t-lg shadow-lg",
    stickyBar: "fixed bottom-0 left-0 right-0 z-40 bg-surface-container border-t-2 border-surface-container-highest",
    pillDone: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-fixed font-label-md text-label-md",
    pillTodo: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary-fixed font-label-md text-label-md",
    pillNeutral: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-md text-label-md",
    pillBad: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-error-container text-on-error-container font-label-md text-label-md",
    errBox: "bg-error-container text-on-error-container border-2 border-error rounded-lg p-4 font-body-md text-body-md",
    dropPri: "glow-primary relative flex items-center gap-4 p-5 min-h-[112px] rounded-lg bg-surface-container border-4 border-primary-container text-on-surface cursor-pointer active:translate-y-1 transition-all duration-150",
    dropSec: "glow-secondary relative flex items-center gap-4 p-5 min-h-[112px] rounded-lg bg-surface-container border-4 border-secondary text-on-surface cursor-pointer active:translate-y-1 transition-all duration-150",
    stepActive: "bg-primary-container text-on-primary-fixed border-2 border-primary",
    stepDone: "bg-secondary text-on-secondary border-2 border-secondary-fixed",
    stepIdle: "bg-surface-container text-on-surface-variant border-2 border-surface-variant",
    toastOk: "bg-secondary text-on-secondary border-2 border-secondary-fixed shadow-lg",
    toastErr: "bg-error text-on-error border-2 border-error-container shadow-lg",
    mascotImg: "assets/img11.jpg",
    mascotEmoji: "🚀"
  }
};
function ui() { return UI[getTheme()] || UI.village; }
function setBodyMode(mode) {
  const u = ui();
  document.body.className = mode === "parent" ? u.bodyParent : mode === "home" ? u.bodyHome : u.body;
}

// ---------- sélecteur de thème (4 cartes-aperçus conservées et stylées Stitch)
function openThemePicker() {
  const cur = getTheme();
  const u = ui();
  const cardCls = cur === "foret"
    ? "rounded-xl border-2 border-on-surface bg-surface-container-lowest tactile-shadow-sm"
    : cur === "espace"
    ? "rounded-lg border-2 border-outline-variant bg-surface-container-high sticker-btn"
    : cur === "papier"
    ? "rounded-xl bg-surface-container-lowest sticker-shadow border border-outline-variant/40"
    : "rounded-lg bg-surface-container-lowest border-b-4 border-surface-dim ambient-card-shadow";
  const activeRing = cur === "espace"
    ? "border-primary-container ring-2 ring-primary-container"
    : cur === "foret"
    ? "border-primary ring-2 ring-primary"
    : "border-primary ring-2 ring-primary/40";
  dialog(`<h2 class="font-headline-md text-headline-md text-on-surface mb-1">Choisis ton univers</h2>
    <p class="font-body-md text-body-md text-on-surface-variant mb-4">Change les couleurs et le décor de ton cartable.</p>
    <div class="grid grid-cols-2 gap-3 my-3" role="group" aria-label="Thèmes disponibles">${THEMES.map((t) => {
      const active = t.id === cur;
      return `<button type="button" class="theme-card relative flex flex-col items-stretch gap-2 p-2 min-h-[144px] text-left cursor-pointer transition-all duration-150 active:translate-y-0.5 ${cardCls} ${active ? "is-current " + activeRing : ""}" data-theme-pick="${t.id}" aria-pressed="${active}">
        <span class="tp-${t.id} h-20 rounded-lg overflow-hidden flex items-center justify-center gap-2 text-3xl" aria-hidden="true">${t.icons}</span>
        <span class="flex items-center justify-between gap-1.5 px-1 pb-1">
          <span class="font-label-md text-label-md text-on-surface leading-tight">${h(t.name)}</span>
          ${active ? `<span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary-container text-on-primary-container shrink-0" aria-label="Thème actif">${ms("check", "text-[16px]", true)}</span>` : ""}
        </span>
      </button>`;
    }).join("")}</div>
    <div class="flex gap-3 mt-4"><button type="button" class="${u.btnSec} flex-1" id="th-close">Fermer</button></div>`, (d) => {
    d.querySelector("#th-close").onclick = () => d.close();
    d.querySelectorAll("[data-theme-pick]").forEach((b) => {
      b.onclick = () => {
        d.close();
        setTheme(b.dataset.themePick);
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
  // iOS: l'app installée a un stockage séparé de Safari → on embarque le code dans start_url du manifest
  if (K) fetch("manifest.json").then((r) => r.json()).then((mf) => { mf.start_url = location.origin + location.pathname + "#k=" + K; mf.icons.forEach((i) => (i.src = new URL(i.src, location.href).href)); document.querySelector('link[rel=manifest]').href = URL.createObjectURL(new Blob([JSON.stringify(mf)], { type: "application/manifest+json" })); }).catch(() => {});
  if (!K) return noAccess("Ouvre le lien magique reçu d'un parent pour entrer dans ton cartable.");
  try { await rpc("cartable_profiles_list", { k: K }); } catch (e) { if (e instanceof Forbidden) { localStorage.removeItem("cartable_k"); K = ""; return noAccess("Cet appareil n'a plus accès (invitation expirée). Demande un nouveau lien à un parent."); } }
  route();
}
function noAccess(msg) {
  activeRerender = () => noAccess(msg);
  setBodyMode("default");
  const u = ui();
  app.innerHTML = `${u.backdrop}<main class="relative z-10 flex-1 w-full max-w-md mx-auto px-margin py-space-xl flex flex-col items-center justify-center text-center gap-space-md">
    ${brandLogo("w-20 h-20")}
    <h1 class="font-headline-lg text-headline-lg text-primary">Cartable</h1>
    <div class="${u.card} w-full flex flex-col items-center gap-4">
      <div class="w-24 h-24 rounded-full bg-primary-fixed flex items-center justify-center text-5xl shadow-sm" aria-hidden="true">${u.mascotEmoji}</div>
      <p class="font-body-md text-body-md text-on-surface">${h(msg)}</p>
      <input id="lk" class="w-full rounded-xl border p-3 text-center" placeholder="Colle ici le lien magique" aria-label="Lien magique" autocapitalize="off" autocorrect="off">
      <button id="lkgo" type="button" class="font-body-md text-primary underline">Entrer</button>
    </div>
  </main>`;
  // iOS: l'app installée n'a pas le stockage de Safari → on colle le lien reçu
  $("#lkgo").onclick = () => { const m = $("#lk").value.match(/#?([ki])=([A-Za-z0-9]{16,64})/); if (m) { location.hash = "#" + m[1] + "=" + m[2]; location.reload(); } };
}

// ---------- utilitaires UI
function subInfo(s) { return SUBJECTS[s] || SUBJECTS.Autre; }
function subMatIcon(s) { return SUBJECT_MAT_ICON[s] || "auto_stories"; }
function subEspaceIcon(s) { return SUBJECT_ESPACE_ICON[s] || "auto_stories"; }
function tag(s) {
  const th = getTheme();
  const [, , em] = subInfo(s);
  if (th === "foret") return `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed border border-on-surface font-label-md text-label-md"><span aria-hidden="true">${em}</span><span>${h(s)}</span></span>`;
  if (th === "espace") return `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container/20 text-primary-container border border-primary-container/40 font-label-md text-label-md"><span aria-hidden="true">${em}</span><span>${h(s)}</span></span>`;
  if (th === "papier") return `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-md text-label-md"><span aria-hidden="true">${em}</span><span>${h(s)}</span></span>`;
  return `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-md text-label-md"><span aria-hidden="true">${em}</span><span>${h(s)}</span></span>`;
}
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
  const u = ui();
  const names = ["Envoi", "Lecture IA", "Vérification"];
  return `<div class="grid grid-cols-3 gap-2 mb-5" aria-label="Étapes d'ajout">${names.map((n, i) => {
    const idx = i + 1;
    const cls = idx < active ? u.stepDone : idx === active ? u.stepActive : u.stepIdle;
    return `<div class="flex flex-col sm:flex-row items-center justify-center text-center gap-1.5 px-2 py-2.5 rounded-xl font-label-sm text-label-sm ${cls}"${idx === active ? ' aria-current="step"' : ""}>
      <span class="w-7 h-7 rounded-full bg-surface-container-lowest/80 text-on-surface inline-flex items-center justify-center font-label-md text-label-md shrink-0">${idx < active ? ms("check", "text-[16px]", true) : idx}</span>
      <span>${n}</span>
    </div>`;
  }).join("")}</div>`;
}
function kbdClick(el, fn) {
  el.onclick = fn;
  el.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } };
}
function toast(msg, ok) {
  const u = ui();
  const d = document.createElement("div");
  d.className = "pointer-events-auto flex items-center gap-2 px-5 py-3 rounded-full font-label-md text-label-md " + (ok ? u.toastOk : u.toastErr);
  d.setAttribute("role", ok ? "status" : "alert");
  d.innerHTML = `${ms(ok ? "check_circle" : "error", "text-[20px]", true)}<span>${h(msg)}</span>`;
  ($("#toasts") || app).append(d);
  setTimeout(() => d.remove(), 5000);
}
function dialog(html, onMount) {
  const d = document.createElement("dialog");
  d.innerHTML = `<div class="w-11 h-1.5 rounded-full bg-outline-variant/60 mx-auto mb-4 md:hidden" aria-hidden="true"></div>${html}`;
  $("#dlg").append(d);
  d.addEventListener("close", () => d.remove());
  d.showModal();
  onMount?.(d);
  return d;
}
async function guarded(fn) { try { return await fn(); } catch (e) { if (e instanceof Forbidden && K) { await askPin(); } else toast(e.message); } }
function askPin() {
  const u = ui();
  return new Promise((res) => dialog(`<h2 class="font-headline-md text-headline-md text-on-surface mb-1">Code parent</h2>
    <p class="font-body-md text-body-md text-on-surface-variant mb-4">Saisis le code à 4 chiffres pour continuer.</p>
    <label class="sr-only" for="pin">Code parent à 4 chiffres</label>
    <input id="pin" class="${u.input} text-center font-headline-lg text-headline-lg tracking-[0.45em] min-h-[68px]" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••">
    <div class="text-error font-label-md text-label-md mt-2 min-h-[20px]" id="pe" role="alert"></div>
    <div class="flex gap-3 mt-4">
      <button type="button" class="${u.btnSec}" id="no">Annuler</button>
      <button type="button" class="${u.btnPri} flex-1" id="go">Déverrouiller</button>
    </div>`, (d) => {
    const pin = d.querySelector("#pin"); pin.focus();
    d.querySelector("#no").onclick = () => { d.close(); res(false); };
    const submit = async () => {
      try {
        const t = await rpc("cartable_parent_login", { k: K, pin: pin.value });
        if (!t) { d.querySelector("#pe").textContent = "Code incorrect."; return; }
        TOK = t; sessionStorage.setItem("cartable_tok", t); d.close(); res(true); setTimeout(route, 0);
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
  activeRerender = null;
  const [, a, b] = location.hash.split("/");
  document.body.classList.toggle("is-parent", a === "parent");
  window.scrollTo(0, 0);
  const go = { "": home, p: profile, l: lesson, add: add, quiz: quiz, dictee: dictee, parent: parent }[a || ""] || home;
  guarded(() => go(b));
}

// ---------- helpers BottomNavBar Stitch (liés aux vraies routes Cartable)
function wireBottomNav(ctx) {
  app.querySelectorAll("[data-nav]").forEach((a) => {
    a.onclick = (e) => {
      e.preventDefault();
      const target = a.dataset.nav;
      if (target === "home") { location.hash = "#/"; return; }
      const pid = ctx.pid || lastProfileId || ctx.firstPid || "";
      if (target === "lecons") {
        if (pid) { filt.status = "a_revoir"; if (location.hash === "#/p/" + pid) profile(pid); else location.hash = "#/p/" + pid; }
        else toast("Choisis d'abord un profil !", true);
        return;
      }
      if (target === "etoiles") {
        if (pid) { filt.status = "acquis"; if (location.hash === "#/p/" + pid) profile(pid); else location.hash = "#/p/" + pid; }
        else toast("Choisis d'abord un profil !", true);
        return;
      }
      if (target === "ecouter") {
        if (ctx.lessonId) { location.hash = "#/l/" + ctx.lessonId; return; }
        if (ctx.firstLessonId) { location.hash = "#/l/" + ctx.firstLessonId; return; }
        toast("Choisis une leçon à écouter !", true);
        return;
      }
      if (target === "quiz") {
        if (ctx.lessonId) return;
        if (ctx.firstLessonId) { location.hash = "#/quiz/" + ctx.firstLessonId; return; }
        if (pid) { location.hash = "#/p/" + pid; return; }
        toast("Choisis une leçon pour lancer un quiz !", true);
      }
    };
  });
}

// =========================================================================
// 1. ACCUEIL (home) — code Stitch fidèle pour les 4 thèmes
// =========================================================================
async function home() {
  const ps = await rpc("cartable_profiles_list", { k: K });
  ps.forEach((p) => {
    if (typeof p.acquired_count === "number") starsCache[p.id] = { ...(starsCache[p.id] || {}), done: p.acquired_count };
    else if (typeof p.acquis_count === "number") starsCache[p.id] = { ...(starsCache[p.id] || {}), done: p.acquis_count };
  });
  const renderHome = () => {
    const th = getTheme();
    setBodyMode("home");
    const hasStars = ps.some((p) => typeof starsCache[p.id]?.done === "number");
    const totalStars = ps.reduce((sum, p) => (typeof starsCache[p.id]?.done === "number" ? sum + starsCache[p.id].done : sum), 0);
    const starDisplay = hasStars ? String(totalStars) : "★";
    const lockEmoji = isParent() ? "🔓" : "🔒";
    const lockIcon = isParent() ? "lock_open" : "lock";
    const emptyBlock = `<div class="${ui().card} text-center flex flex-col items-center gap-3 w-full">
      <div class="w-20 h-20 rounded-full bg-primary-fixed flex items-center justify-center text-4xl" aria-hidden="true">${ui().mascotEmoji}</div>
      <p class="font-headline-sm text-headline-sm text-on-surface">Aucun profil</p>
      <p class="font-body-md text-body-md text-on-surface-variant">Un parent peut créer un profil avec le cadenas Parent.</p>
    </div>`;

    if (th === "village") {
      const tileStyles = [
        "bg-error-container text-on-error-container border-b-4 border-error/25",
        "bg-primary-fixed text-on-primary-fixed border-b-4 border-primary/25",
        "bg-secondary-container text-on-secondary-container border-b-4 border-secondary/25"
      ];
      app.innerHTML = `
      <!-- Soft 3D Cartoon Village Background -->
      <div class="fixed inset-0 z-0 pointer-events-none">
        <div class="w-full h-full bg-cover bg-center opacity-35" style="background-image: url('assets/img8.jpg')"></div>
        <div class="absolute inset-0 bg-gradient-to-b from-surface/40 via-surface/20 to-surface/80"></div>
      </div>
      <!-- TopAppBar -->
      <header class="relative z-20 bg-surface-container-low/90 backdrop-blur-md shadow-md w-full px-5 py-3 flex justify-between items-center">
        <div class="flex items-center gap-2 bg-tertiary-fixed text-on-tertiary-fixed px-4 py-2 rounded-full shadow-sm border-b-4 border-tertiary-fixed-dim min-h-[56px]">
          <span class="material-symbols-outlined text-tertiary text-2xl" style="font-variation-settings: 'FILL' 1;">star</span>
          <span class="font-headline-sm text-headline-sm font-extrabold">${hasStars ? h(totalStars) : "Cartable"}</span>
        </div>
        <span class="font-headline-md text-headline-md font-bold text-on-surface hidden sm:block">Mon Cartable</span>
        <button aria-label="Changer d'univers" class="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-lowest text-primary flex items-center justify-center shadow-md border-b-4 border-surface-dim hover:bg-surface-container active:translate-y-0.5 transition-all duration-150" data-open-theme type="button">
          <span class="material-symbols-outlined text-2xl">settings</span>
        </button>
      </header>
      <!-- Main Content -->
      <main class="relative z-10 flex-1 flex flex-col items-center justify-between px-margin pt-space-lg pb-28 max-w-2xl mx-auto w-full">
        <section class="text-center mt-space-sm mb-space-lg">
          <h1 class="font-display-lg-mobile text-display-lg-mobile md:font-display-lg md:text-display-lg text-primary drop-shadow-sm">Cartable</h1>
          <p class="font-headline-sm text-headline-sm text-on-surface-variant mt-space-xs">${ps.length ? "Qui travaille aujourd'hui ?" : "Prêt pour une belle année d'école."}</p>
        </section>
        ${ps.length ? `<section class="grid grid-cols-1 sm:grid-cols-3 gap-gutter w-full my-auto">${ps.map((p, idx) => `
          <button class="prof group flex sm:flex-col items-center justify-start sm:justify-center gap-space-md p-space-lg rounded-lg ${tileStyles[idx % tileStyles.length]} shadow-lg hover:brightness-95 active:translate-y-1 transition-all duration-150 min-h-[88px] sm:min-h-[180px] w-full" data-id="${h(p.id)}" style="--pc:${h(p.color)}" type="button">
            <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-surface-container-lowest/80 flex items-center justify-center shadow-sm text-4xl sm:text-5xl group-hover:scale-105 transition-transform" aria-hidden="true">${h(p.emoji)}</div>
            <span class="font-headline-lg text-headline-lg text-on-surface">${h(p.name)}</span>
          </button>`).join("")}</section>` : emptyBlock}
        <section class="flex items-center justify-between w-full mt-space-xl pt-space-md">
          <button id="theme-btn" aria-label="Choisir le thème" class="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-lowest shadow-md border-b-4 border-surface-dim flex items-center justify-center text-2xl hover:bg-surface-container active:translate-y-0.5 transition-all duration-150" type="button">🎨</button>
          <button id="par" aria-label="Accéder à l'espace parent" class="min-h-[56px] px-5 py-2 rounded-full bg-surface-container-lowest text-on-surface-variant shadow-md border-b-4 border-surface-dim flex items-center gap-2 font-label-lg text-label-lg hover:bg-surface-container active:translate-y-0.5 transition-all duration-150" type="button">
            <span aria-hidden="true">${lockEmoji}</span><span>Parent</span>
          </button>
        </section>
      </main>
      <!-- BottomNavBar -->
      <nav aria-label="Navigation principale" class="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-2 bg-surface-container-low rounded-t-lg shadow-lg md:hidden">
        <a data-nav="home" aria-current="page" class="flex flex-col items-center justify-center bg-primary-container text-on-primary-container rounded-full px-4 py-2 active:translate-y-0.5 transition-all duration-150 min-w-[56px] min-h-[56px]" href="#/">
          <span class="material-symbols-outlined text-2xl">home</span>
          <span class="font-label-sm text-label-sm">Village</span>
        </a>
        <a data-nav="lecons" class="flex flex-col items-center justify-center text-on-surface-variant px-4 py-2 hover:bg-surface-container rounded-full active:translate-y-0.5 transition-all duration-150 min-w-[56px] min-h-[56px]" href="#/">
          <span class="material-symbols-outlined text-2xl">school</span>
          <span class="font-label-sm text-label-sm">Activités</span>
        </a>
        <a data-nav="etoiles" class="flex flex-col items-center justify-center text-on-surface-variant px-4 py-2 hover:bg-surface-container rounded-full active:translate-y-0.5 transition-all duration-150 min-w-[56px] min-h-[56px]" href="#/">
          <span class="material-symbols-outlined text-2xl">star</span>
          <span class="font-label-sm text-label-sm">Étoiles</span>
        </a>
      </nav>`;
    } else if (th === "foret") {
      const avBgs = ["bg-secondary-fixed", "bg-primary-fixed", "bg-tertiary-fixed"];
      app.innerHTML = `
      <!-- TopAppBar -->
      <header class="docked full-width top-0 sticky z-40 bg-surface-container-low shadow-sm">
        <div class="flex justify-between items-center w-full px-4 sm:px-5 py-3 max-w-5xl mx-auto gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <div class="w-11 h-11 rounded-full bg-primary-fixed border-2 border-inverse-surface flex items-center justify-center shadow-sm shrink-0">
              <span class="material-symbols-outlined text-primary">backpack</span>
            </div>
            <span class="font-headline-sm sm:font-headline-md text-headline-sm sm:text-headline-md font-extrabold tracking-tight text-primary whitespace-nowrap">Mon Cartable</span>
          </div>
          <nav class="hidden md:flex items-center gap-2">
            <a data-nav="home" class="flex items-center gap-2 bg-secondary-container text-on-secondary-container rounded-full px-4 py-2 font-label-md text-label-md font-bold transition-all duration-150 active:translate-y-1" href="#/">
              <span class="material-symbols-outlined icon-filled">backpack</span><span>Cartable</span>
            </a>
            <a data-nav="lecons" class="flex items-center gap-2 text-on-surface-variant hover:bg-surface-container hover:text-on-surface rounded-full px-4 py-2 font-label-md text-label-md transition-all duration-150 active:translate-y-1" href="#/">
              <span class="material-symbols-outlined">menu_book</span><span>Leçons</span>
            </a>
            <a data-nav="quiz" class="flex items-center gap-2 text-on-surface-variant hover:bg-surface-container hover:text-on-surface rounded-full px-4 py-2 font-label-md text-label-md transition-all duration-150 active:translate-y-1" href="#/">
              <span class="material-symbols-outlined">quiz</span><span>Quiz</span>
            </a>
            <a data-nav="etoiles" class="flex items-center gap-2 text-on-surface-variant hover:bg-surface-container hover:text-on-surface rounded-full px-4 py-2 font-label-md text-label-md transition-all duration-150 active:translate-y-1" href="#/">
              <span class="material-symbols-outlined">star</span><span>Étoiles</span>
            </a>
          </nav>
          <div class="flex items-center gap-space-sm">
            <div class="flex items-center gap-1.5 bg-tertiary-fixed border-2 border-inverse-surface rounded-full px-3.5 py-1.5 shadow-sm">
              <span class="material-symbols-outlined icon-filled text-tertiary">star</span>
              <span class="font-label-lg text-label-lg text-on-tertiary-fixed">${h(starDisplay)}</span>
            </div>
            <button aria-label="Changer d'univers" class="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-lowest border-2 border-inverse-surface border-b-4 flex items-center justify-center text-on-surface-variant hover:bg-surface-container active:translate-y-1 active:border-b-2 transition-all duration-150" data-open-theme type="button">
              <span class="material-symbols-outlined">settings</span>
            </button>
          </div>
        </div>
      </header>
      <!-- Main Content -->
      <main class="flex-1 w-full max-w-5xl mx-auto px-margin pt-space-md pb-28 md:pb-space-xl flex flex-col gap-space-lg">
        <!-- Illustrated Forest Scene Banner -->
        <section class="relative w-full rounded-xl overflow-hidden border-2 border-inverse-surface border-b-4 bg-primary-fixed shadow-sm">
          <div class="relative h-44 sm:h-52 w-full">
            <img class="w-full h-full object-cover" alt="Forêt enchantée avec cabane, hibou et renard" src="assets/img15.jpg"/>
            <div class="absolute inset-0 bg-gradient-to-t from-surface/90 via-surface/30 to-transparent"></div>
            <div class="absolute bottom-3 left-4 right-4 flex items-end justify-between">
              <div class="bg-surface-container-lowest/95 border-2 border-inverse-surface rounded-xl px-4 py-2 shadow-sm">
                <p class="font-label-md text-label-md text-primary">L'aventure de la forêt</p>
              </div>
              <div class="flex items-center gap-1 bg-surface-container-lowest/95 border-2 border-inverse-surface rounded-full px-3 py-1 shadow-sm">
                <span aria-hidden="true" class="text-lg">🦉</span>
                <span aria-hidden="true" class="text-lg">🦊</span>
              </div>
            </div>
          </div>
        </section>
        <section class="text-center flex flex-col items-center gap-space-xs">
          <h1 class="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-primary">Cartable</h1>
          <p class="font-headline-sm text-headline-sm text-on-surface">${ps.length ? "Qui travaille aujourd'hui ?" : "Prêt pour une belle année d'école."}</p>
        </section>
        ${ps.length ? `<section aria-label="Choix du profil" class="grid grid-cols-1 sm:grid-cols-3 gap-space-md">${ps.map((p, idx) => {
          const st = starsCache[p.id]?.done;
          const badgeTxt = typeof st === "number" ? `⭐ ${st} étoile${st > 1 ? "s" : ""}` : "Mon cartable";
          return `<button class="prof profile-tile group relative bg-surface-container-low hover:bg-surface-container border-2 border-inverse-surface border-b-4 rounded-xl p-space-lg flex sm:flex-col items-center justify-between sm:justify-center gap-space-md min-h-[104px] sm:min-h-[180px] text-left sm:text-center shadow-sm active:translate-y-1 active:border-b-2 transition-all duration-150" data-id="${h(p.id)}" style="--pc:${h(p.color)}" type="button">
            <div class="w-20 h-20 rounded-full ${avBgs[idx % avBgs.length]} border-2 border-inverse-surface flex items-center justify-center text-4xl shadow-sm group-hover:scale-105 transition-transform duration-150 shrink-0" aria-hidden="true">${h(p.emoji)}</div>
            <div class="flex-1 sm:flex-initial min-w-0">
              <span class="block font-headline-md text-headline-md text-on-surface truncate">${h(p.name)}</span>
              <span class="inline-block mt-1 px-3 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm border border-inverse-surface">${h(badgeTxt)}</span>
            </div>
            <span class="material-symbols-outlined text-on-surface-variant sm:hidden">arrow_forward</span>
          </button>`;
        }).join("")}</section>` : emptyBlock}
        <section class="flex items-center justify-between pt-space-xs">
          <button id="theme-btn" aria-label="Choisir le thème" class="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-lowest border-2 border-inverse-surface border-b-4 flex items-center justify-center text-secondary hover:bg-surface-container active:translate-y-1 active:border-b-2 transition-all duration-150 shadow-sm" type="button">
            <span class="material-symbols-outlined">palette</span>
          </button>
          <button id="par" aria-label="Accéder à l'espace parent" class="min-h-[56px] px-5 py-2 rounded-full bg-surface-container-lowest border-2 border-inverse-surface border-b-4 flex items-center gap-2 text-on-surface-variant hover:bg-surface-container active:translate-y-1 active:border-b-2 transition-all duration-150 shadow-sm font-label-md text-label-md" type="button">
            <span class="material-symbols-outlined text-primary">${lockIcon}</span><span>Parent</span>
          </button>
        </section>
      </main>
      <nav aria-label="Navigation principale" class="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-2 bg-surface-container-low shadow-md rounded-t-xl">
        <a data-nav="home" aria-current="page" class="flex flex-col items-center justify-center bg-secondary-container text-on-secondary-container rounded-full px-4 py-2 min-w-[56px] min-h-[56px] active:translate-y-1 transition-all duration-150" href="#/">
          <span class="material-symbols-outlined icon-filled">backpack</span><span class="font-label-sm text-label-sm">Cartable</span>
        </a>
        <a data-nav="lecons" class="flex flex-col items-center justify-center text-on-surface-variant px-4 py-2 min-w-[56px] min-h-[56px] hover:bg-surface-container hover:text-on-surface rounded-full active:translate-y-1 transition-all duration-150" href="#/">
          <span class="material-symbols-outlined">menu_book</span><span class="font-label-sm text-label-sm">Leçons</span>
        </a>
        <a data-nav="quiz" class="flex flex-col items-center justify-center text-on-surface-variant px-4 py-2 min-w-[56px] min-h-[56px] hover:bg-surface-container hover:text-on-surface rounded-full active:translate-y-1 transition-all duration-150" href="#/">
          <span class="material-symbols-outlined">quiz</span><span class="font-label-sm text-label-sm">Quiz</span>
        </a>
        <a data-nav="etoiles" class="flex flex-col items-center justify-center text-on-surface-variant px-4 py-2 min-w-[56px] min-h-[56px] hover:bg-surface-container hover:text-on-surface rounded-full active:translate-y-1 transition-all duration-150" href="#/">
          <span class="material-symbols-outlined">star</span><span class="font-label-sm text-label-sm">Étoiles</span>
        </a>
      </nav>`;
    } else if (th === "papier") {
      const cardStyles = [
        { bg: "bg-secondary-fixed text-on-secondary-fixed hover:bg-secondary-fixed-dim/50", tape: "bg-secondary-container/45 -rotate-2", name: "text-on-secondary-fixed", sub: "text-on-secondary-fixed-variant", arrow: "text-on-secondary-fixed" },
        { bg: "bg-primary-fixed text-on-primary-fixed hover:bg-primary-fixed-dim/50", tape: "bg-primary-container/45 rotate-2", name: "text-on-primary-fixed", sub: "text-on-primary-fixed-variant", arrow: "text-on-primary-fixed" },
        { bg: "bg-tertiary-fixed text-on-tertiary-fixed hover:bg-tertiary-fixed-dim/50", tape: "bg-tertiary-container/45 -rotate-1", name: "text-on-tertiary-fixed", sub: "text-on-tertiary-fixed-variant", arrow: "text-on-tertiary-fixed" }
      ];
      app.innerHTML = `
      <header class="w-full px-margin pt-space-md pb-space-sm flex items-center justify-between max-w-md mx-auto">
        <div class="flex items-center gap-space-sm bg-surface-container-lowest rounded-full px-space-md py-space-sm sticker-shadow min-h-[56px]">
          <span aria-hidden="true" class="text-headline-sm leading-none">⭐</span>
          <div class="flex flex-col">
            <span class="font-label-lg text-label-lg text-on-surface leading-none">${h(starDisplay)}</span>
            <span class="font-label-sm text-label-sm text-on-surface-variant leading-none mt-space-xs">Étoiles</span>
          </div>
        </div>
        <div class="flex items-center gap-space-sm">
          <button id="theme-btn" aria-label="Choisir le thème" class="w-[56px] h-[56px] min-w-[56px] min-h-[56px] rounded-full bg-surface-container-lowest text-primary flex items-center justify-center sticker-shadow hover:bg-surface-container active:translate-y-0.5 transition-all duration-150" type="button">
            <span class="material-symbols-outlined text-[26px]">palette</span>
          </button>
          <button aria-label="Changer d'univers" class="w-[56px] h-[56px] min-w-[56px] min-h-[56px] rounded-full bg-surface-container-lowest text-on-surface-variant flex items-center justify-center sticker-shadow hover:bg-surface-container active:translate-y-0.5 transition-all duration-150" data-open-theme type="button">
            <span class="material-symbols-outlined text-[26px]">settings</span>
          </button>
        </div>
      </header>
      <main class="flex-1 w-full max-w-md mx-auto px-margin py-space-md flex flex-col items-center justify-center">
        <div class="text-center mb-space-xl relative">
          <div class="inline-flex items-center gap-space-xs bg-surface-container-lowest px-space-md py-space-xs rounded-full sticker-shadow mb-space-sm">
            <span aria-hidden="true" class="text-body-md">✏️</span>
            <span class="font-label-md text-label-md text-primary">Papier &amp; gommettes</span>
          </div>
          <h1 class="font-display-lg-mobile text-display-lg-mobile text-primary tracking-tight">Cartable</h1>
          <p class="font-headline-sm text-headline-sm text-on-surface-variant mt-space-xs">${ps.length ? "Qui travaille aujourd'hui ?" : "Prêt pour une belle année d'école."}</p>
        </div>
        ${ps.length ? `<div class="w-full flex flex-col gap-space-lg">${ps.map((p, idx) => {
          const st = starsCache[p.id]?.done;
          const s = cardStyles[idx % cardStyles.length];
          return `<button class="prof group relative w-full ${s.bg} rounded-xl p-space-md min-h-[104px] flex items-center justify-between sticker-shadow active:translate-y-0.5 transition-all duration-150" data-id="${h(p.id)}" style="--pc:${h(p.color)}" type="button">
            <span class="absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 ${s.tape} rounded-sm pointer-events-none"></span>
            <div class="flex items-center gap-space-md min-w-0">
              <div class="w-[68px] h-[68px] rounded-full bg-surface-container-lowest flex items-center justify-center text-[36px] sticker-shadow shrink-0" aria-hidden="true">${h(p.emoji)}</div>
              <div class="text-left min-w-0">
                <span class="block font-headline-md text-headline-md ${s.name} truncate">${h(p.name)}</span>
                <span class="inline-flex items-center gap-space-xs font-label-md text-label-md ${s.sub} mt-space-xs">${typeof st === "number" ? `<span>⭐ ${st}</span><span>•</span><span>étoile${st > 1 ? "s" : ""}</span>` : `<span>Ouvrir mon cahier</span>`}</span>
              </div>
            </div>
            <div class="w-[48px] h-[48px] rounded-full bg-surface-container-lowest/80 flex items-center justify-center ${s.arrow} group-hover:translate-x-0.5 transition-transform shrink-0">
              <span class="material-symbols-outlined">arrow_forward</span>
            </div>
          </button>`;
        }).join("")}</div>` : emptyBlock}
      </main>
      <footer class="w-full max-w-md mx-auto px-margin pb-space-lg pt-space-sm flex justify-center">
        <button id="par" aria-label="Accéder à l'espace parent" class="inline-flex items-center gap-space-sm bg-surface-container-lowest text-on-surface-variant rounded-full px-space-lg py-space-sm min-h-[56px] sticker-shadow hover:bg-surface-container active:translate-y-0.5 transition-all duration-150" type="button">
          <span class="font-label-lg text-label-lg">${lockEmoji} Parent</span>
        </button>
      </footer>`;
    } else {
      const cardStyles = [
        { border: "border-primary-container glow-primary", av: "bg-primary-container", sub: "text-primary-container", arrow: "text-primary-container" },
        { border: "border-secondary glow-secondary", av: "bg-secondary", sub: "text-secondary", arrow: "text-secondary" },
        { border: "border-tertiary-container glow-tertiary", av: "bg-tertiary-container", sub: "text-tertiary-container", arrow: "text-tertiary-container" }
      ];
      app.innerHTML = `
      <!-- Starry Night Background & Cosmic Decorations -->
      <div class="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div class="absolute -top-16 -left-16 w-72 h-72 rounded-full bg-surface-container-high opacity-50 blur-3xl"></div>
        <div class="absolute top-1/3 -right-20 w-80 h-80 rounded-full bg-secondary-container opacity-15 blur-3xl"></div>
        <div class="absolute -bottom-20 left-1/4 w-72 h-72 rounded-full bg-primary-container opacity-10 blur-3xl"></div>
        <span class="star-twinkle absolute top-12 left-8 w-2 h-2 rounded-full bg-primary" style="animation-delay: 0s;"></span>
        <span class="star-twinkle absolute top-24 right-14 w-1.5 h-1.5 rounded-full bg-secondary" style="animation-delay: 0.7s;"></span>
        <span class="star-twinkle absolute top-44 left-1/4 w-1.5 h-1.5 rounded-full bg-primary-container" style="animation-delay: 1.4s;"></span>
        <span class="star-twinkle absolute top-64 right-8 w-2 h-2 rounded-full bg-primary" style="animation-delay: 2.1s;"></span>
        <span class="star-twinkle absolute bottom-44 left-10 w-2 h-2 rounded-full bg-secondary" style="animation-delay: 0.9s;"></span>
        <span class="star-twinkle absolute bottom-28 right-12 w-1.5 h-1.5 rounded-full bg-primary-container" style="animation-delay: 1.8s;"></span>
        <div class="float-slow absolute top-28 right-5 opacity-30">
          <div class="w-10 h-10 rounded-full bg-secondary-container border-2 border-secondary relative">
            <div class="absolute -inset-x-3 top-1/2 -translate-y-1/2 h-2 rounded-full border-2 border-primary-container rotate-[-18deg]"></div>
          </div>
        </div>
      </div>
      <!-- Top Bar -->
      <header class="relative z-10 w-full max-w-md mx-auto px-margin pt-space-md pb-space-xs flex items-center justify-between">
        <div class="flex items-center gap-space-sm bg-surface-container border-2 border-primary-container rounded-full px-space-md py-space-xs sticker-shadow min-h-[56px]">
          <span class="material-symbols-outlined text-primary-container text-headline-md" style="font-variation-settings: 'FILL' 1;">star</span>
          <span class="font-headline-sm text-headline-sm text-primary">${h(starDisplay)}</span>
          <span class="font-label-md text-label-md text-on-surface-variant">étoiles</span>
        </div>
        <button aria-label="Changer d'univers" class="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-high border-2 border-outline-variant flex items-center justify-center text-on-surface hover:bg-surface-bright transition-all duration-150 sticker-shadow" data-open-theme type="button">
          <span class="material-symbols-outlined text-headline-md">settings</span>
        </button>
      </header>
      <!-- Main Content -->
      <main class="relative z-10 flex-1 w-full max-w-md mx-auto px-margin flex flex-col justify-center py-space-md">
        <div class="text-center mb-space-lg">
          <div class="inline-flex items-center gap-space-xs bg-surface-container-high border-2 border-secondary rounded-full px-space-md py-space-xs mb-space-sm">
            <span class="material-symbols-outlined text-secondary text-label-lg" style="font-variation-settings: 'FILL' 1;">rocket_launch</span>
            <span class="font-label-md text-label-md text-secondary">Mission Espace</span>
          </div>
          <h1 class="font-display-lg text-display-lg text-primary tracking-tight drop-shadow-md">Cartable</h1>
          <p class="font-headline-sm text-headline-sm text-on-surface-variant mt-space-xs">${ps.length ? "Qui travaille aujourd'hui ?" : "Prêt pour une belle année d'école."}</p>
        </div>
        ${ps.length ? `<div class="flex flex-col gap-space-md">${ps.map((p, idx) => {
          const st = starsCache[p.id]?.done;
          const s = cardStyles[idx % cardStyles.length];
          return `<button class="prof group w-full min-h-[88px] bg-surface-container hover:bg-surface-container-high border-4 ${s.border} rounded-lg px-space-lg py-space-md flex items-center justify-between transition-all duration-150 active:translate-y-1" data-id="${h(p.id)}" style="--pc:${h(p.color)}" type="button">
            <div class="flex items-center gap-space-md min-w-0">
              <div class="w-16 h-16 rounded-full ${s.av} flex items-center justify-center text-display-lg shadow-inner shrink-0" aria-hidden="true">${h(p.emoji)}</div>
              <div class="text-left min-w-0">
                <span class="block font-headline-lg text-headline-lg text-primary truncate">${h(p.name)}</span>
                <span class="block font-label-md text-label-md ${s.sub}">${typeof st === "number" ? `${st} étoile${st > 1 ? "s" : ""}` : "En mission"}</span>
              </div>
            </div>
            <div class="w-12 h-12 rounded-full bg-surface-container-highest flex items-center justify-center ${s.arrow} group-hover:translate-x-1 transition-transform shrink-0">
              <span class="material-symbols-outlined text-headline-md">arrow_forward</span>
            </div>
          </button>`;
        }).join("")}</div>` : emptyBlock}
      </main>
      <footer class="relative z-10 w-full max-w-md mx-auto px-margin pb-space-lg pt-space-sm flex items-center justify-between">
        <button id="theme-btn" aria-label="Choisir le thème" class="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-high border-2 border-secondary flex items-center justify-center text-secondary hover:bg-surface-bright transition-all duration-150 sticker-shadow" type="button">
          <span class="material-symbols-outlined text-headline-md">palette</span>
        </button>
        <button id="par" aria-label="Accéder à l'espace parent" class="min-h-[56px] px-space-md rounded-full bg-surface-container border-2 border-outline-variant flex items-center gap-space-xs text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all duration-150 sticker-shadow" type="button">
          <span aria-hidden="true" class="text-body-md">${lockEmoji}</span>
          <span class="font-label-md text-label-md">Parent</span>
        </button>
      </footer>`;
    }

    app.querySelectorAll(".prof").forEach((b) => (b.onclick = () => { lastProfileId = b.dataset.id; location.hash = "#/p/" + b.dataset.id; }));
    $("#theme-btn").onclick = openThemePicker;
    app.querySelectorAll("[data-open-theme]").forEach((b) => (b.onclick = openThemePicker));
    $("#par").onclick = async () => { if (isParent() || (await askPin())) location.hash = "#/parent"; };
    wireBottomNav({ firstPid: ps[0]?.id || "" });
  };
  activeRerender = renderHome;
  renderHome();
}

// =========================================================================
// 2. LISTE DES LEÇONS (profile) — code Stitch fidèle pour les 4 thèmes
// =========================================================================
let filt = { subject: "", status: "a_revoir", q: "" };
// Motivation: série de jours, quiz du jour, leçon à revoir, badges (calculés depuis cartable_progress, rien de stocké).
const BADGES = [["streak", 3, "🔥", "3 jours d'affilée"], ["streak", 7, "🏅", "7 jours d'affilée"], ["streak", 30, "👑", "30 jours d'affilée"], ["total", 10, "🎯", "10 quiz"], ["perfect", 1, "💯", "Un 5/5"]];
function progressHtml(g) {
  const got = BADGES.filter(([k, n]) => g[k] >= n);
  return `<section class="${ui().card} flex flex-col gap-2" aria-label="Ma progression">
    <p class="font-headline-sm text-headline-sm text-on-surface">${g.streak ? `🔥 ${g.streak} jour${g.streak > 1 ? "s" : ""} d'affilée` : "Fais un quiz pour lancer ta série !"}</p>
    <p class="font-body-md text-body-md text-on-surface-variant">${g.today ? "✅ Quiz du jour fait, bravo !" : "🎯 Objectif du jour : 1 quiz"}</p>
    ${g.due ? `<a class="font-body-md text-body-md text-primary underline" href="#/quiz/${h(g.due_id)}">📚 ${g.due} leçon${g.due > 1 ? "s" : ""} à revoir aujourd'hui, c'est parti !</a>` : ""}
    ${got.length ? `<p class="text-2xl" aria-label="Badges">${got.map(([, , e, t]) => `<span title="${h(t)}" role="img" aria-label="${h(t)}">${e}</span>`).join(" ")}</p>` : ""}
  </section>`;
}
async function showProgress(pid) { // best effort: un échec réseau ne casse jamais la page
  try { const g = await rpc("cartable_progress", { k: K, p_profile: pid }); app.querySelector("main")?.insertAdjacentHTML("afterbegin", progressHtml(g)); } catch {}
}

async function profile(pid) {
  lastProfileId = pid;
  const ps = await rpc("cartable_profiles_list", { k: K });
  const p = ps.find((x) => x.id === pid);
  if (!p) return (location.hash = "#/");
  const ls = await rpc("cartable_lessons_list", { k: K, p_profile: pid, p_subject: filt.subject || null, p_status: filt.status || null, p_q: filt.q || null });
  if (typeof p.acquired_count === "number") starsCache[pid] = { ...(starsCache[pid] || {}), done: p.acquired_count };
  else if (typeof p.acquis_count === "number") starsCache[pid] = { ...(starsCache[pid] || {}), done: p.acquis_count };
  if (!filt.subject && !filt.q) {
    if (filt.status === "acquis") starsCache[pid] = { ...(starsCache[pid] || {}), done: ls.length };
    else if (filt.status === "a_revoir") starsCache[pid] = { ...(starsCache[pid] || {}), todo: ls.length };
  }

  const renderProfile = () => {
    const th = getTheme();
    setBodyMode("default");
    const sc = starsCache[pid];
    const hasDone = sc && typeof sc.done === "number";
    const doneCount = hasDone ? sc.done : 0;
    const hasTotal = hasDone && typeof sc.todo === "number" && (doneCount + sc.todo) > 0;
    const total = hasTotal ? doneCount + sc.todo : Math.max(5, Math.ceil((doneCount + 1) / 5) * 5);
    const pct = hasDone && total > 0 ? Math.min(100, Math.round((doneCount / total) * 100)) : 25;
    const isRevoir = filt.status === "a_revoir";
    const isAcquis = filt.status === "acquis";
    const subjects = Object.keys(SUBJECTS);
    const emptyMsg = (filt.q || filt.subject) ? ["Aucune leçon ici", "Essaie une autre matière ou efface la recherche."]
      : isAcquis ? ["Pas encore d'étoile ici", "Réussis un quiz pour gagner ta première leçon acquise !"]
      : ["Bravo, tout est à jour !", "Appuie sur le bouton Ajouter pour enregistrer une leçon."];

    const searchHtml = (clsInput, clsWrap = "") => `<div class="relative ${clsWrap}">
      <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-[22px]">search</span>
      <label class="sr-only" for="q">Rechercher une leçon</label>
      <input id="q" type="search" placeholder="Rechercher une leçon…" value="${h(filt.q)}" class="${clsInput}">
    </div>`;

    const emptyCard = `<div class="${ui().card} text-center flex flex-col items-center gap-3 py-8">
      <div class="w-20 h-20 rounded-full bg-primary-fixed flex items-center justify-center text-4xl" aria-hidden="true">${ui().mascotEmoji}</div>
      <p class="font-headline-sm text-headline-sm text-on-surface">${emptyMsg[0]}</p>
      <p class="font-body-md text-body-md text-on-surface-variant max-w-xs">${emptyMsg[1]}</p>
    </div>`;

    if (th === "village") {
      const cardPalette = [
        { card: "bg-error-container border-outline-variant", tag: "text-on-error-container", date: "text-on-error-container", btn: "text-on-error-container border-outline-variant", img: "assets/img9.jpg" },
        { card: "bg-primary-fixed border-primary-fixed-dim", tag: "text-on-primary-fixed-variant", date: "text-on-primary-fixed-variant", btn: "text-primary border-primary-fixed-dim", img: "assets/img12.jpg" },
        { card: "bg-secondary-container border-secondary-fixed-dim", tag: "text-on-secondary-container", date: "text-on-secondary-container", btn: "text-secondary border-secondary-fixed-dim", img: "assets/img5.jpg" }
      ];
      const bySub = { "Français": 0, "Maths": 1, "Sciences": 2 };
      const searchBox = searchHtml("w-full min-h-[52px] pl-12 pr-4 rounded-full bg-surface-container-lowest border-2 border-outline-variant/60 text-on-surface font-body-md text-body-md ambient-card-shadow focus:border-primary");
      app.innerHTML = `
      <div class="fixed inset-x-0 top-0 h-64 bg-gradient-to-b from-surface-container to-surface pointer-events-none -z-10"></div>
      <header class="sticky top-0 z-40 bg-surface-container-low shadow-md flex justify-between items-center w-full px-5 py-3">
        <button id="back" aria-label="Retour à l'accueil" class="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-lowest text-on-surface flex items-center justify-center border-b-4 border-outline-variant ambient-card-shadow active:translate-y-0.5 transition-all duration-150 hover:bg-surface-container" type="button">
          <span class="material-symbols-outlined text-[28px]">arrow_back</span>
        </button>
        <div class="flex items-center gap-3">
          <div class="flex items-center gap-2 bg-tertiary-fixed px-3 py-2 rounded-full border-b-4 border-tertiary-fixed-dim ambient-card-shadow min-h-[48px]">
            <div class="w-8 h-8 rounded-full bg-tertiary-container flex items-center justify-center text-on-tertiary-fixed">
              <span class="material-symbols-outlined text-[22px]" style="font-variation-settings: 'FILL' 1;">star</span>
            </div>
            <div class="w-16 sm:w-24 h-3 bg-surface-container-lowest rounded-full overflow-hidden p-0.5">
              <div class="h-full bg-tertiary-container rounded-full" style="width:${pct}%"></div>
            </div>
            <span class="font-label-lg text-label-lg text-on-tertiary-fixed pr-1">${hasDone ? doneCount : ls.length}</span>
          </div>
          <button id="theme-btn" aria-label="Choisir le thème" class="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-lowest text-on-surface-variant flex items-center justify-center border-b-4 border-outline-variant ambient-card-shadow active:translate-y-0.5 transition-all duration-150 hover:bg-surface-container" type="button">
            <span class="material-symbols-outlined text-[26px]">settings</span>
          </button>
        </div>
      </header>
      <main class="px-5 pt-5 pb-32 space-y-5 max-w-2xl mx-auto w-full flex-1">
        <section class="flex items-center gap-4">
          <div class="w-16 h-16 min-w-[64px] rounded-full bg-primary-fixed border-b-4 border-primary-fixed-dim p-1 ambient-card-shadow overflow-hidden flex-shrink-0">
            <img class="w-full h-full object-cover rounded-full" alt="Mascotte" src="assets/img1.jpg"/>
          </div>
          <div class="min-w-0">
            <h1 class="font-display-lg-mobile text-display-lg-mobile text-on-surface leading-tight truncate">Les leçons de ${h(p.name)}</h1>
            <p class="font-body-sm text-body-sm text-on-surface-variant">Le village des amis</p>
          </div>
        </section>
        <section aria-label="Matières">
          <div class="chips-scroll flex items-center gap-3 overflow-x-auto no-scrollbar py-1" role="group">
            <button data-m="" aria-pressed="${!filt.subject}" class="chip ${!filt.subject ? "on bg-primary-container text-on-primary-container border-primary" : "bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:bg-surface-container"} flex-shrink-0 min-h-[56px] px-5 rounded-full font-label-lg text-label-lg border-b-4 ambient-card-shadow active:translate-y-0.5 transition-all duration-150" type="button">Toutes</button>
            ${subjects.map((s) => `<button data-m="${h(s)}" aria-pressed="${filt.subject === s}" class="chip ${filt.subject === s ? "on bg-primary-container text-on-primary-container border-primary" : "bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:bg-surface-container"} flex-shrink-0 min-h-[56px] px-5 rounded-full font-label-lg text-label-lg border-b-4 ambient-card-shadow active:translate-y-0.5 transition-all duration-150" type="button">${h(s)}</button>`).join("")}
          </div>
        </section>
        <section aria-label="Statut des leçons" class="flex justify-center">
          <div class="inline-flex w-full bg-surface-container-high p-1.5 rounded-full ambient-card-shadow" role="group">
            <button data-s="a_revoir" aria-pressed="${isRevoir}" class="flex-1 min-h-[56px] rounded-full font-label-lg text-label-lg transition-all duration-150 ${isRevoir ? "bg-surface-container-lowest text-primary border-b-4 border-primary-fixed-dim" : "text-on-surface-variant hover:text-on-surface"}" type="button">À revoir</button>
            <button data-s="acquis" aria-pressed="${isAcquis}" class="flex-1 min-h-[56px] rounded-full font-label-lg text-label-lg transition-all duration-150 ${isAcquis ? "bg-surface-container-lowest text-primary border-b-4 border-primary-fixed-dim" : "text-on-surface-variant hover:text-on-surface"}" type="button">Acquises</button>
          </div>
        </section>
        ${filt.q ? searchBox : ""}
        <section aria-label="Liste des leçons" class="space-y-4">
          ${ls.map((l, idx) => {
            const st = cardPalette[bySub[l.subject] ?? (idx % cardPalette.length)];
            const done = l.status === "acquis";
            return `<article class="lc ${st.card} rounded-lg p-4 border-b-4 ambient-card-shadow flex items-center gap-4 active:translate-y-0.5 transition-all duration-150 cursor-pointer" data-id="${h(l.id)}" tabindex="0" role="button">
              <div class="w-20 h-20 min-w-[80px] rounded-DEFAULT bg-surface-container-lowest p-1.5 ambient-card-shadow overflow-hidden flex-shrink-0">
                <img class="w-full h-full object-cover rounded-DEFAULT" alt="" src="${st.img}"/>
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-1">
                  <span class="inline-block px-3 py-1 rounded-full bg-surface-container-lowest ${st.tag} font-label-md text-label-md whitespace-nowrap shrink-0">${h(l.subject)}</span>
                  <span class="font-body-sm text-body-sm ${st.date} truncate">${h(relDate(l.lesson_date))}</span>
                </div>
                <h2 class="font-headline-md text-headline-md text-on-surface leading-snug line-clamp-2">${h(l.title)}</h2>
              </div>
              <span aria-hidden="true" class="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-lowest ${st.btn} flex items-center justify-center border-b-4 ambient-card-shadow flex-shrink-0">
                <span class="material-symbols-outlined text-[30px]" style="font-variation-settings: 'FILL' 1;">${done ? "star" : "play_arrow"}</span>
              </span>
            </article>`;
          }).join("") || emptyCard}
        </section>
        ${!filt.q ? searchBox : ""}
      </main>
      <button id="add" aria-label="Ajouter une leçon" class="fixed bottom-24 right-5 z-40 min-h-[56px] px-5 py-3 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-lg text-label-lg border-b-4 border-tertiary-fixed-dim ambient-float-shadow flex items-center gap-2 active:translate-y-0.5 transition-all duration-150 hover:bg-tertiary-fixed-dim" type="button">
        <span class="material-symbols-outlined text-[26px]">add</span><span>Ajouter</span>
      </button>
      <nav aria-label="Navigation principale" class="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-2 bg-surface-container-low shadow-lg rounded-t-lg">
        <a data-nav="home" class="flex flex-col items-center justify-center text-on-surface-variant px-4 py-2 hover:bg-surface-container rounded-full active:translate-y-0.5 transition-all duration-150 min-w-[64px] min-h-[56px]" href="#/">
          <span class="material-symbols-outlined text-[26px]">home</span><span class="font-label-sm text-label-sm mt-0.5">Village</span>
        </a>
        <a data-nav="lecons" ${isRevoir ? 'aria-current="page"' : ""} class="flex flex-col items-center justify-center ${isRevoir ? "bg-primary-container text-on-primary-container" : "text-on-surface-variant hover:bg-surface-container"} rounded-full px-4 py-2 active:translate-y-0.5 transition-all duration-150 min-w-[64px] min-h-[56px]" href="#/p/${h(pid)}">
          <span class="material-symbols-outlined text-[26px]"${isRevoir ? ` style="font-variation-settings: 'FILL' 1;"` : ""}>school</span><span class="font-label-sm text-label-sm mt-0.5">Activités</span>
        </a>
        <a data-nav="etoiles" ${isAcquis ? 'aria-current="page"' : ""} class="flex flex-col items-center justify-center ${isAcquis ? "bg-primary-container text-on-primary-container" : "text-on-surface-variant hover:bg-surface-container"} rounded-full px-4 py-2 active:translate-y-0.5 transition-all duration-150 min-w-[64px] min-h-[56px]" href="#/p/${h(pid)}">
          <span class="material-symbols-outlined text-[26px]"${isAcquis ? ` style="font-variation-settings: 'FILL' 1;"` : ""}>star</span><span class="font-label-sm text-label-sm mt-0.5">Étoiles</span>
        </a>
      </nav>`;
    } else if (th === "foret") {
      const cardPalette = [
        { bg: "bg-secondary-fixed", pill: "bg-secondary-fixed text-on-secondary-fixed", img: "assets/img2.jpg" },
        { bg: "bg-primary-fixed", pill: "bg-primary-fixed text-on-primary-fixed", img: "assets/img13.jpg" },
        { bg: "bg-tertiary-fixed", pill: "bg-tertiary-fixed text-on-tertiary-fixed", img: "assets/img6.jpg" }
      ];
      const bySub = { "Français": 0, "Maths": 1, "Sciences": 2 };
      const chipColor = { "Français": "text-secondary", "Maths": "text-primary", "Sciences": "text-primary-container" };
      const searchBox = searchHtml("w-full min-h-[52px] pl-12 pr-4 rounded-full bg-surface-container-lowest border-2 border-on-surface text-on-surface font-body-md text-body-md tactile-btn focus:border-primary");
      app.innerHTML = `
      <div class="max-w-md mx-auto w-full min-h-screen relative bg-background flex flex-col">
        <header class="bg-surface-container-low shadow-sm sticky top-0 z-40">
          <div class="flex justify-between items-center w-full px-5 py-3">
            <button id="back" aria-label="Retour à l'accueil" class="tactile-btn w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-lowest border-2 border-on-surface flex items-center justify-center text-on-surface transition-all duration-150 shrink-0" type="button">
              <span class="material-symbols-outlined">arrow_back</span>
            </button>
            <div class="flex items-center gap-2.5 min-w-0 px-2">
              <div class="w-11 h-11 rounded-full bg-secondary-fixed border-2 border-on-surface overflow-hidden flex-shrink-0 shadow-sm">
                <img class="w-full h-full object-cover" alt="" src="assets/img7.jpg"/>
              </div>
              <h1 class="font-headline-md text-headline-md text-primary font-extrabold tracking-tight truncate">Leçons de ${h(p.name)}</h1>
            </div>
            <button id="theme-btn" aria-label="Choisir le thème" class="tactile-btn w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-lowest border-2 border-on-surface flex items-center justify-center text-on-surface transition-all duration-150 shrink-0" type="button">
              <span class="material-symbols-outlined">settings</span>
            </button>
          </div>
          <div class="px-5 pb-3 pt-1">
            <div class="bg-surface-container rounded-xl p-2.5 border-2 border-on-surface flex items-center gap-3">
              <div class="w-9 h-9 rounded-full bg-tertiary-fixed-dim border-2 border-on-surface flex items-center justify-center flex-shrink-0">
                <span class="material-symbols-outlined text-on-tertiary-fixed" style="font-variation-settings: 'FILL' 1;">star</span>
              </div>
              <div class="flex-1">
                <div class="flex justify-between items-center mb-1">
                  <span class="font-label-sm text-label-sm text-on-surface">Sentier des Étoiles</span>
                  <span class="font-label-md text-label-md text-primary">${hasDone ? `${doneCount} / ${total}` : `${ls.length} leçon${ls.length > 1 ? "s" : ""}`}</span>
                </div>
                <div class="w-full h-4 bg-surface-container-highest rounded-full border-2 border-on-surface overflow-hidden p-0.5">
                  <div class="h-full bg-primary-container rounded-full transition-all duration-500" style="width: ${pct}%;"></div>
                </div>
              </div>
            </div>
          </div>
        </header>
        <main class="px-5 pt-space-md pb-36 space-y-space-lg flex-1">
          <section aria-label="Matières">
            <div class="chips-scroll flex items-center gap-space-sm overflow-x-auto no-scrollbar py-1" role="group">
              <button data-m="" aria-pressed="${!filt.subject}" class="chip tactile-btn min-h-[56px] px-4 rounded-full border-2 border-on-surface ${!filt.subject ? "on bg-tertiary-fixed-dim" : "bg-surface-container-lowest"} text-on-surface flex items-center gap-2 flex-shrink-0 transition-all duration-150" type="button">
                <span class="material-symbols-outlined text-[20px]">apps</span><span class="font-label-lg text-label-lg">Toutes</span>
              </button>
              ${subjects.map((s) => `<button data-m="${h(s)}" aria-pressed="${filt.subject === s}" class="chip tactile-btn min-h-[56px] px-4 rounded-full border-2 border-on-surface ${filt.subject === s ? "on bg-tertiary-fixed-dim" : "bg-surface-container-lowest"} text-on-surface flex items-center gap-2 flex-shrink-0 transition-all duration-150" type="button">
                <span class="material-symbols-outlined text-[20px] ${chipColor[s] || "text-primary"}">${subMatIcon(s)}</span><span class="font-label-lg text-label-lg">${h(s)}</span>
              </button>`).join("")}
            </div>
          </section>
          <section aria-label="État des leçons">
            <div class="bg-surface-container p-1.5 rounded-full border-2 border-on-surface flex items-center gap-2" role="group">
              <button data-s="a_revoir" aria-pressed="${isRevoir}" class="flex-1 min-h-[56px] rounded-full font-label-lg text-label-lg flex items-center justify-center gap-2 transition-all duration-150 ${isRevoir ? "bg-secondary-container text-on-secondary-container border-2 border-on-surface shadow-sm" : "bg-transparent text-on-surface-variant border-2 border-transparent"}" type="button">
                <span class="material-symbols-outlined text-[20px]">auto_stories</span><span>À revoir</span>
              </button>
              <button data-s="acquis" aria-pressed="${isAcquis}" class="flex-1 min-h-[56px] rounded-full font-label-lg text-label-lg flex items-center justify-center gap-2 transition-all duration-150 ${isAcquis ? "bg-secondary-container text-on-secondary-container border-2 border-on-surface shadow-sm" : "bg-transparent text-on-surface-variant border-2 border-transparent"}" type="button">
                <span class="material-symbols-outlined text-[20px]">verified</span><span>Acquises</span>
              </button>
            </div>
          </section>
          ${filt.q ? searchBox : ""}
          <section aria-label="Liste des leçons" class="space-y-space-md">
            ${ls.map((l, idx) => {
              const st = cardPalette[bySub[l.subject] ?? (idx % cardPalette.length)];
              const done = l.status === "acquis";
              return `<article class="lc lesson-card tactile-card bg-surface-container-lowest rounded-xl border-2 border-on-surface p-space-md flex items-center gap-space-md cursor-pointer transition-all duration-150" data-id="${h(l.id)}" tabindex="0" role="button">
                <div class="w-20 h-20 rounded-xl ${st.bg} border-2 border-on-surface overflow-hidden flex-shrink-0">
                  <img class="w-full h-full object-cover" alt="" src="${st.img}"/>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 mb-1">
                    <span class="px-2.5 py-0.5 rounded-full ${st.pill} font-label-sm text-label-sm border border-on-surface whitespace-nowrap shrink-0">${h(l.subject)}</span>
                    <span class="font-body-sm text-body-sm text-on-surface-variant truncate">${h(relDate(l.lesson_date))}</span>
                  </div>
                  <h2 class="font-headline-sm text-headline-sm text-on-surface leading-tight line-clamp-2">${h(l.title)}</h2>
                </div>
                <div class="w-12 h-12 rounded-full ${done ? "bg-primary-fixed" : "bg-tertiary-fixed"} border-2 border-on-surface flex items-center justify-center flex-shrink-0" aria-hidden="true">
                  <span class="material-symbols-outlined ${done ? "text-primary" : "text-on-tertiary-fixed"}" style="font-variation-settings: 'FILL' 1;">${done ? "star" : "schedule"}</span>
                </div>
              </article>`;
            }).join("") || emptyCard}
          </section>
          ${!filt.q ? searchBox : ""}
        </main>
        <div class="fixed bottom-24 right-5 z-40">
          <button id="add" aria-label="Ajouter une leçon" class="tactile-btn h-16 px-6 rounded-full bg-secondary-container text-on-secondary-container border-2 border-on-surface flex items-center gap-2 transition-all duration-150" type="button">
            <span class="material-symbols-outlined text-[28px]">add</span><span class="font-label-lg text-label-lg">Ajouter</span>
          </button>
        </div>
        <nav aria-label="Navigation principale" class="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-2 bg-surface-container-low shadow-md rounded-t-xl">
          <a data-nav="home" class="flex flex-col items-center justify-center text-on-surface-variant px-4 py-2 min-w-[56px] min-h-[56px] hover:bg-surface-container hover:text-on-surface rounded-full transition-all duration-150" href="#/">
            <span class="material-symbols-outlined">backpack</span><span class="font-label-sm text-label-sm">Cartable</span>
          </a>
          <a data-nav="lecons" ${isRevoir ? 'aria-current="page"' : ""} class="flex flex-col items-center justify-center ${isRevoir ? "bg-secondary-container text-on-secondary-container" : "text-on-surface-variant hover:bg-surface-container"} rounded-full px-4 py-2 min-w-[56px] min-h-[56px] transition-all duration-150" href="#/p/${h(pid)}">
            <span class="material-symbols-outlined"${isRevoir ? ` style="font-variation-settings: 'FILL' 1;"` : ""}>menu_book</span><span class="font-label-sm text-label-sm">Leçons</span>
          </a>
          <a data-nav="quiz" class="flex flex-col items-center justify-center text-on-surface-variant px-4 py-2 min-w-[56px] min-h-[56px] hover:bg-surface-container hover:text-on-surface rounded-full transition-all duration-150" href="#/p/${h(pid)}">
            <span class="material-symbols-outlined">quiz</span><span class="font-label-sm text-label-sm">Quiz</span>
          </a>
          <a data-nav="etoiles" ${isAcquis ? 'aria-current="page"' : ""} class="flex flex-col items-center justify-center ${isAcquis ? "bg-secondary-container text-on-secondary-container" : "text-on-surface-variant hover:bg-surface-container"} rounded-full px-4 py-2 min-w-[56px] min-h-[56px] transition-all duration-150" href="#/p/${h(pid)}">
            <span class="material-symbols-outlined"${isAcquis ? ` style="font-variation-settings: 'FILL' 1;"` : ""}>star</span><span class="font-label-sm text-label-sm">Étoiles</span>
          </a>
        </nav>
      </div>`;
    } else if (th === "papier") {
      const cardPalette = [
        { tape: "bg-secondary-fixed -rotate-2", box: "bg-secondary-fixed", pill: "bg-secondary-fixed text-on-secondary-fixed-variant", img: "assets/img3.jpg" },
        { tape: "bg-primary-fixed rotate-2", box: "bg-primary-fixed", pill: "bg-primary-fixed text-on-primary-fixed-variant", img: "assets/img16.jpg" },
        { tape: "bg-tertiary-fixed -rotate-1", box: "bg-tertiary-fixed", pill: "bg-tertiary-fixed text-on-tertiary-fixed-variant", img: "assets/img14.jpg" }
      ];
      const bySub = { "Français": 0, "Maths": 1, "Sciences": 2 };
      const chipIconColor = { "Français": "text-secondary", "Maths": "text-primary", "Sciences": "text-tertiary", "Arts": "text-secondary-container" };
      const searchBox = searchHtml("w-full min-h-[52px] pl-12 pr-4 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-on-surface font-body-md text-body-md sticker-shadow focus:border-primary", "mt-space-lg");
      app.innerHTML = `
      <header class="sticky top-0 z-40 docked full-width bg-surface-container-lowest shadow-sm flex justify-between items-center w-full px-margin py-space-sm">
        <button id="back" aria-label="Retour à l'accueil" class="min-h-[56px] min-w-[56px] rounded-full bg-surface-container-low flex items-center justify-center text-primary hover:bg-surface-container active:translate-y-0.5 transition-all duration-150" type="button">
          <span class="material-symbols-outlined">arrow_back</span>
        </button>
        <div class="flex items-center gap-space-sm bg-surface-container-low px-space-md py-space-xs rounded-full min-h-[48px] shadow-sm">
          <span class="material-symbols-outlined text-secondary-container" style="font-variation-settings: 'FILL' 1;">star</span>
          <div class="flex flex-col">
            <div class="flex items-center gap-space-xs">
              <span class="font-title-md text-title-md text-on-surface">${hasDone ? doneCount : ls.length}</span>
              <span class="font-label-sm text-label-sm text-on-surface-variant">${hasDone ? `/ ${total}` : "leçons"}</span>
            </div>
            <div class="w-24 h-2 bg-surface-container-high rounded-full overflow-hidden">
              <div class="h-full bg-primary-container rounded-full" style="width: ${pct}%;"></div>
            </div>
          </div>
        </div>
        <button id="theme-btn" aria-label="Choisir le thème" class="min-h-[56px] min-w-[56px] rounded-full bg-surface-container-low flex items-center justify-center text-primary hover:bg-surface-container active:translate-y-0.5 transition-all duration-150" type="button">
          <span class="material-symbols-outlined">settings</span>
        </button>
      </header>
      <main class="px-margin pt-space-lg pb-36 max-w-md mx-auto w-full flex-1">
        <div class="mb-space-lg">
          <h1 class="font-display-lg-mobile text-display-lg-mobile text-on-surface tracking-tight">Les leçons de ${h(p.name)}</h1>
          <p class="font-body-md text-body-md text-on-surface-variant mt-space-xs">Choisis une gommette pour réviser !</p>
        </div>
        <div aria-label="Filtres par matière" class="chips-scroll flex items-center gap-space-sm overflow-x-auto no-scrollbar pb-space-sm mb-space-md" role="group">
          <button data-m="" aria-pressed="${!filt.subject}" class="chip min-h-[56px] px-space-md py-space-sm rounded-full ${!filt.subject ? "on bg-primary-container text-on-primary-container" : "bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container"} font-label-lg text-label-lg flex items-center gap-space-sm shrink-0 shadow-sm active:translate-y-0.5 transition-all duration-150" type="button">
            <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">apps</span><span>Toutes</span>
          </button>
          ${subjects.map((s) => `<button data-m="${h(s)}" aria-pressed="${filt.subject === s}" class="chip min-h-[56px] px-space-md py-space-sm rounded-full ${filt.subject === s ? "on bg-primary-container text-on-primary-container" : "bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container"} font-label-lg text-label-lg flex items-center gap-space-sm shrink-0 shadow-sm active:translate-y-0.5 transition-all duration-150" type="button">
            <span class="material-symbols-outlined ${filt.subject === s ? "" : (chipIconColor[s] || "text-primary")}">${s === "Sciences" ? "science" : subMatIcon(s)}</span><span>${h(s)}</span>
          </button>`).join("")}
        </div>
        <div class="bg-surface-container p-space-xs rounded-xl flex items-center gap-space-xs mb-space-lg shadow-inner" role="group">
          <button data-s="a_revoir" aria-pressed="${isRevoir}" class="flex-1 min-h-[56px] rounded-lg font-title-md text-title-md flex items-center justify-center gap-space-xs active:translate-y-0.5 transition-all duration-150 ${isRevoir ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant hover:bg-surface-container-low"}" type="button">
            <span class="material-symbols-outlined">autorenew</span><span>À revoir</span>
          </button>
          <button data-s="acquis" aria-pressed="${isAcquis}" class="flex-1 min-h-[56px] rounded-lg font-title-md text-title-md flex items-center justify-center gap-space-xs active:translate-y-0.5 transition-all duration-150 ${isAcquis ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant hover:bg-surface-container-low"}" type="button">
            <span class="material-symbols-outlined">verified</span><span>Acquises</span>
          </button>
        </div>
        ${filt.q ? searchHtml("w-full min-h-[52px] pl-12 pr-4 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-on-surface font-body-md text-body-md sticker-shadow focus:border-primary", "mb-space-lg") : ""}
        <div class="flex flex-col gap-space-lg">
          ${ls.map((l, idx) => {
            const st = cardPalette[bySub[l.subject] ?? (idx % cardPalette.length)];
            const done = l.status === "acquis";
            return `<article class="lc lesson-card relative bg-surface-container-lowest rounded-xl p-space-md pt-space-lg sticker-card cursor-pointer" data-id="${h(l.id)}" tabindex="0" role="button">
              <div class="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 ${st.tape} opacity-90 rounded-sm shadow-sm pointer-events-none"></div>
              <div class="flex items-center gap-space-md">
                <div class="w-16 h-16 rounded-xl ${st.box} flex items-center justify-center shrink-0 overflow-hidden p-space-xs">
                  <img class="w-full h-full object-contain rounded-lg" alt="" src="${st.img}"/>
                </div>
                <div class="flex-1 min-w-0">
                  <span class="inline-block px-space-sm py-space-xs rounded-full ${st.pill} font-label-sm text-label-sm mb-space-xs">${h(l.subject)}</span>
                  <h2 class="font-title-lg text-title-lg text-on-surface truncate">${h(l.title)}</h2>
                  <p class="font-label-md text-label-md text-on-surface-variant mt-space-xs flex items-center gap-space-xs">
                    <span class="material-symbols-outlined text-sm">calendar_today</span>
                    <span>${h(relDate(l.lesson_date))}</span>
                  </p>
                </div>
                <div aria-hidden="true" class="min-h-[56px] min-w-[56px] rounded-full ${done ? "bg-tertiary-fixed text-on-tertiary-fixed-variant shadow-sm" : "bg-primary-container text-on-primary-container tactile-btn"} flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">${done ? "star" : "volume_up"}</span>
                </div>
              </div>
            </article>`;
          }).join("") || emptyCard}
        </div>
        ${!filt.q ? searchBox : ""}
      </main>
      <button id="add" aria-label="Ajouter une leçon" class="fixed bottom-24 right-margin z-40 min-h-[64px] px-space-lg rounded-full bg-primary-container text-on-primary-container font-label-lg text-label-lg flex items-center gap-space-sm shadow-lg tactile-btn" type="button">
        <span class="material-symbols-outlined">add</span><span>Ajouter</span>
      </button>
      <nav aria-label="Navigation principale" class="fixed bottom-0 left-0 w-full z-50 docked full-width rounded-t-xl bg-surface-container-lowest shadow-lg flex justify-around items-center px-space-sm py-space-xs">
        <a data-nav="lecons" ${isRevoir ? 'aria-current="page"' : ""} class="flex flex-col items-center justify-center ${isRevoir ? "bg-primary-container text-on-primary-container" : "text-on-surface-variant hover:bg-surface-container"} rounded-xl px-space-md py-space-sm min-h-[56px] min-w-[56px] active:translate-y-0.5 transition-all duration-150" href="#/p/${h(pid)}">
          <span class="material-symbols-outlined"${isRevoir ? ` style="font-variation-settings: 'FILL' 1;"` : ""}>menu_book</span><span class="font-label-sm text-label-sm mt-space-xs">Leçons</span>
        </a>
        <a data-nav="quiz" class="flex flex-col items-center justify-center text-on-surface-variant px-space-md py-space-sm min-h-[56px] min-w-[56px] hover:bg-surface-container rounded-xl active:translate-y-0.5 transition-all duration-150" href="#/p/${h(pid)}">
          <span class="material-symbols-outlined">quiz</span><span class="font-label-sm text-label-sm mt-space-xs">Quiz</span>
        </a>
        <a data-nav="etoiles" ${isAcquis ? 'aria-current="page"' : ""} class="flex flex-col items-center justify-center ${isAcquis ? "bg-primary-container text-on-primary-container" : "text-on-surface-variant hover:bg-surface-container"} rounded-xl px-space-md py-space-sm min-h-[56px] min-w-[56px] active:translate-y-0.5 transition-all duration-150" href="#/p/${h(pid)}">
          <span class="material-symbols-outlined"${isAcquis ? ` style="font-variation-settings: 'FILL' 1;"` : ""}>star</span><span class="font-label-sm text-label-sm mt-space-xs">Étoiles</span>
        </a>
      </nav>`;
    } else {
      const cardPalette = [
        { card: "sticker-shadow-gold border-primary-container", av: "bg-primary-container text-on-primary-container border-primary", pill: "bg-primary-container/20 text-primary-container", play: "bg-primary-container text-on-primary-container" },
        { card: "sticker-shadow-cyan border-secondary", av: "bg-secondary text-on-secondary border-secondary-fixed", pill: "bg-secondary/20 text-secondary", play: "bg-secondary text-on-secondary" },
        { card: "sticker-shadow-coral border-tertiary-fixed-dim", av: "bg-tertiary-container text-on-tertiary-container border-tertiary-fixed", pill: "bg-tertiary-fixed-dim/20 text-tertiary-fixed-dim", play: "bg-tertiary-container text-on-tertiary-container" }
      ];
      const bySub = { "Français": 0, "Maths": 1, "Sciences": 2 };
      const chipIconColor = { "Français": "text-primary-container", "Maths": "text-secondary", "Sciences": "text-tertiary-fixed-dim" };
      const searchBox = searchHtml("w-full min-h-[52px] pl-12 pr-4 rounded-full bg-surface-container-high border-2 border-outline/40 text-on-surface placeholder:text-on-surface-variant font-body-md text-body-md focus:border-secondary");
      app.innerHTML = `
      <div class="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div class="absolute top-12 left-8 w-2 h-2 rounded-full bg-primary star-twinkle-1"></div>
        <div class="absolute top-24 right-14 w-1.5 h-1.5 rounded-full bg-secondary star-twinkle-2"></div>
        <div class="absolute top-44 left-1/4 w-1.5 h-1.5 rounded-full bg-primary-container star-twinkle-3"></div>
        <div class="absolute top-64 right-8 w-2.5 h-2.5 rounded-full bg-primary star-twinkle-1"></div>
        <div class="absolute bottom-44 left-6 w-2 h-2 rounded-full bg-secondary star-twinkle-2"></div>
        <div class="absolute bottom-60 right-1/4 w-1.5 h-1.5 rounded-full bg-tertiary-fixed star-twinkle-3"></div>
        <div class="absolute top-1/2 left-12 w-1.5 h-1.5 rounded-full bg-primary-fixed star-twinkle-2"></div>
        <div class="absolute -top-6 -right-8 w-28 h-28 rounded-full bg-surface-container-high opacity-50 flex items-center justify-center">
          <div class="w-36 h-6 rounded-full border-2 border-secondary/30 -rotate-12"></div>
        </div>
      </div>
      <header class="sticky top-0 z-40 bg-surface-container shadow-md rounded-b-lg w-full">
        <div class="flex justify-between items-center w-full px-margin py-space-sm gap-space-sm">
          <button id="back" aria-label="Retour à l'accueil" class="sticker-btn flex items-center justify-center w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-high text-primary border-2 border-primary/40 hover:bg-surface-bright transition-all duration-150 shrink-0" type="button">
            <span class="material-symbols-outlined text-headline-md">arrow_back</span>
          </button>
          <div class="flex-1 max-w-xs bg-surface-container-low rounded-full p-1.5 border-2 border-primary-container/50 flex items-center gap-2.5 shadow-inner">
            <div class="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center shrink-0 shadow-md">
              <span class="material-symbols-outlined text-on-primary-container text-headline-md" style="font-variation-settings: 'FILL' 1;">star</span>
            </div>
            <div class="flex-1 pr-2">
              <div class="flex justify-between items-center mb-1">
                <span class="font-label-md text-label-md text-primary-container font-bold">${hasDone ? `${doneCount} étoile${doneCount > 1 ? "s" : ""}` : `${ls.length} mission${ls.length > 1 ? "s" : ""}`}</span>
              </div>
              <div class="w-full h-3 bg-surface-container-highest rounded-full overflow-hidden">
                <div class="h-full bg-primary-container rounded-full" style="width:${pct}%"></div>
              </div>
            </div>
          </div>
          <button id="theme-btn" aria-label="Choisir le thème" class="sticker-btn flex items-center justify-center w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-high text-on-surface-variant border-2 border-outline/40 hover:bg-surface-bright hover:text-on-surface transition-all duration-150 shrink-0" type="button">
            <span class="material-symbols-outlined text-headline-md">settings</span>
          </button>
        </div>
      </header>
      <main class="relative z-10 px-margin pt-space-lg pb-36 space-y-space-lg max-w-2xl mx-auto w-full flex-1">
        <section class="flex items-center justify-between gap-space-md">
          <div>
            <div class="flex items-center gap-space-sm">
              <h1 class="font-display-lg text-display-lg text-primary">Bonjour ${h(p.name)} !</h1>
              <span class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container border-2 border-secondary shadow-md shrink-0">
                <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">rocket_launch</span>
              </span>
            </div>
            <p class="font-body-lg text-body-lg text-secondary mt-1">Tes leçons de l'espace</p>
          </div>
        </section>
        <section class="space-y-space-md">
          <div class="chips-scroll flex items-center gap-space-sm overflow-x-auto no-scrollbar py-1" role="group">
            <button data-m="" aria-pressed="${!filt.subject}" class="chip sticker-btn shrink-0 flex items-center gap-2 px-5 h-14 min-h-[56px] rounded-full ${!filt.subject ? "on bg-primary-container text-on-primary-container border-2 border-primary" : "bg-surface-container-high text-on-surface border-2 border-outline/40 hover:bg-surface-bright"} font-label-lg text-label-lg transition-all duration-150" type="button">
              <span class="material-symbols-outlined">apps</span><span>Toutes</span>
            </button>
            ${subjects.map((s) => `<button data-m="${h(s)}" aria-pressed="${filt.subject === s}" class="chip sticker-btn shrink-0 flex items-center gap-2 px-5 h-14 min-h-[56px] rounded-full ${filt.subject === s ? "on bg-primary-container text-on-primary-container border-2 border-primary" : "bg-surface-container-high text-on-surface border-2 border-outline/40 hover:bg-surface-bright"} font-label-lg text-label-lg transition-all duration-150" type="button">
              <span class="material-symbols-outlined ${filt.subject === s ? "" : (chipIconColor[s] || "text-secondary-fixed")}">${subMatIcon(s)}</span><span>${h(s)}</span>
            </button>`).join("")}
          </div>
          <div class="bg-surface-container p-1.5 rounded-full border-2 border-surface-variant flex items-center gap-1.5 shadow-md" role="group">
            <button data-s="a_revoir" aria-pressed="${isRevoir}" class="flex-1 h-14 min-h-[56px] rounded-full font-label-lg text-label-lg flex items-center justify-center gap-2 transition-all duration-150 ${isRevoir ? "bg-secondary text-on-secondary shadow-sm" : "bg-transparent text-on-surface-variant hover:text-on-surface"}" type="button">
              <span class="material-symbols-outlined">schedule</span><span>À revoir</span>
            </button>
            <button data-s="acquis" aria-pressed="${isAcquis}" class="flex-1 h-14 min-h-[56px] rounded-full font-label-lg text-label-lg flex items-center justify-center gap-2 transition-all duration-150 ${isAcquis ? "bg-secondary text-on-secondary shadow-sm" : "bg-transparent text-on-surface-variant hover:text-on-surface"}" type="button">
              <span class="material-symbols-outlined">check_circle</span><span>Acquises</span>
            </button>
          </div>
        </section>
        ${filt.q ? searchBox : ""}
        <section class="space-y-space-md">
          ${ls.map((l, idx) => {
            const st = cardPalette[bySub[l.subject] ?? (idx % cardPalette.length)];
            const done = l.status === "acquis";
            return `<article class="lc lesson-card ${st.card} bg-surface-container-high rounded-lg border-4 p-5 flex items-center gap-4 cursor-pointer active:translate-y-1 transition-all duration-150" data-id="${h(l.id)}" tabindex="0" role="button">
              <div class="w-16 h-16 rounded-full ${st.av} flex items-center justify-center shrink-0 border-2">
                <span class="material-symbols-outlined text-display-lg" style="font-variation-settings: 'FILL' 1;">${subEspaceIcon(l.subject)}</span>
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-1">
                  <span class="px-3 py-0.5 rounded-full ${st.pill} font-label-sm text-label-sm whitespace-nowrap shrink-0">${h(l.subject)}</span>
                  <span class="font-body-sm text-body-sm text-on-surface-variant truncate">${h(relDate(l.lesson_date))}</span>
                </div>
                <h2 class="font-headline-md text-headline-md text-primary truncate">${h(l.title)}</h2>
              </div>
              <div aria-hidden="true" class="w-14 h-14 rounded-full ${st.play} flex items-center justify-center shrink-0 shadow-md">
                <span class="material-symbols-outlined text-headline-md" style="font-variation-settings: 'FILL' 1;">${done ? "star" : "play_arrow"}</span>
              </div>
            </article>`;
          }).join("") || emptyCard}
        </section>
        ${!filt.q ? searchBox : ""}
      </main>
      <button id="add" aria-label="Ajouter une leçon" class="sticker-shadow-gold fixed bottom-24 right-5 z-40 h-16 px-6 rounded-full bg-primary-container text-on-primary-container border-4 border-primary flex items-center gap-2 font-label-lg text-label-lg active:translate-y-1 transition-all duration-150" type="button">
        <span class="material-symbols-outlined text-headline-md">add</span><span>Ajouter</span>
      </button>
      <nav aria-label="Navigation principale" class="bg-surface-container shadow-lg rounded-t-lg fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-gutter py-space-sm">
        <a data-nav="lecons" ${isRevoir ? 'aria-current="page"' : ""} class="flex flex-col items-center justify-center ${isRevoir ? "bg-primary-container text-on-primary-container" : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"} rounded-full px-space-md py-space-xs min-w-[56px] min-h-[56px] active:translate-y-1 transition-all duration-150" href="#/p/${h(pid)}">
          <span class="material-symbols-outlined"${isRevoir ? ` style="font-variation-settings: 'FILL' 1;"` : ""}>menu_book</span><span class="font-label-sm text-label-sm mt-0.5">Leçons</span>
        </a>
        <a data-nav="ecouter" class="flex flex-col items-center justify-center text-on-surface-variant px-space-md py-space-xs min-w-[56px] min-h-[56px] hover:bg-surface-container-high hover:text-on-surface rounded-full active:translate-y-1 transition-all duration-150" href="#/p/${h(pid)}">
          <span class="material-symbols-outlined">headphones</span><span class="font-label-sm text-label-sm mt-0.5">Écouter</span>
        </a>
        <a data-nav="quiz" class="flex flex-col items-center justify-center text-on-surface-variant px-space-md py-space-xs min-w-[56px] min-h-[56px] hover:bg-surface-container-high hover:text-on-surface rounded-full active:translate-y-1 transition-all duration-150" href="#/p/${h(pid)}">
          <span class="material-symbols-outlined">quiz</span><span class="font-label-sm text-label-sm mt-0.5">Quiz</span>
        </a>
        <a data-nav="etoiles" ${isAcquis ? 'aria-current="page"' : ""} class="flex flex-col items-center justify-center ${isAcquis ? "bg-primary-container text-on-primary-container" : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"} rounded-full px-space-md py-space-xs min-w-[56px] min-h-[56px] active:translate-y-1 transition-all duration-150" href="#/p/${h(pid)}">
          <span class="material-symbols-outlined"${isAcquis ? ` style="font-variation-settings: 'FILL' 1;"` : ""}>star</span><span class="font-label-sm text-label-sm mt-0.5">Étoiles</span>
        </a>
      </nav>`;
    }

    $("#back").onclick = () => (location.hash = "#/");
    $("#theme-btn").onclick = openThemePicker;
    app.querySelectorAll(".lc").forEach((c) => kbdClick(c, () => (location.hash = "#/l/" + c.dataset.id)));
    app.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => { filt.status = b.dataset.s; profile(pid); }));
    app.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { filt.subject = b.dataset.m; profile(pid); }));
    let t;
    $("#q").oninput = (e) => {
      clearTimeout(t);
      t = setTimeout(() => {
        filt.q = e.target.value;
        profile(pid).then(() => { const q = $("#q"); q?.focus(); q?.setSelectionRange(99, 99); });
      }, 400);
    };
    $("#add").onclick = async () => { if (isParent() || (await askPin())) location.hash = "#/add/" + pid; };
    if (filt.subject) $(".chips-scroll .chip.on")?.scrollIntoView({ inline: "center", block: "nearest" });
    wireBottomNav({ pid, firstLessonId: ls[0]?.id || "" });
  };
  activeRerender = () => { renderProfile(); showProgress(pid); };
  renderProfile();
  showProgress(pid);
}

// =========================================================================
// 3. LECTURE DE LEÇON + LECTEUR AUDIO (lesson) — composants Stitch du thème
// =========================================================================
async function lesson(id) {
  const l = await rpc("cartable_lesson_get", { k: K, p_id: id });
  if (!l) return (location.hash = "#/");
  lastProfileId = l.profile_id || lastProfileId;
  const done = l.status === "acquis";
  const playable = !!(l.content || l.summary);
  const th = getTheme();
  const u = ui();
  setBodyMode("default");

  const playBtnCls = th === "foret"
    ? "tactile-btn w-[60px] h-[60px] min-w-[60px] min-h-[60px] rounded-full bg-secondary-container text-on-secondary-container border-2 border-on-surface flex items-center justify-center shrink-0 transition-all duration-150"
    : th === "espace"
    ? "sticker-shadow-gold w-[60px] h-[60px] min-w-[60px] min-h-[60px] rounded-full bg-primary-container text-on-primary-fixed border-4 border-primary flex items-center justify-center shrink-0 transition-all duration-150"
    : th === "papier"
    ? "tactile-btn w-[60px] h-[60px] min-w-[60px] min-h-[60px] rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 transition-all duration-150"
    : "w-[60px] h-[60px] min-w-[60px] min-h-[60px] rounded-full bg-primary-container text-on-primary-container border-b-4 border-primary tactile-shadow tactile-press flex items-center justify-center shrink-0 transition-all duration-150";

  const washiNote = th === "papier" ? `<div class="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-24 h-6 bg-secondary-container rounded-sm -rotate-2 pointer-events-none"></div>` : "";
  const washiRead = th === "papier" ? `<div class="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-24 h-6 bg-primary-fixed rounded-sm rotate-1 pointer-events-none"></div>` : "";

  app.innerHTML = `${u.backdrop}
    <header class="${u.header}">
      <button id="back" aria-label="Retour aux leçons" class="${u.iconBtn}" type="button">
        <span class="material-symbols-outlined text-[26px]">arrow_back</span>
      </button>
      <span class="font-label-md text-label-md text-on-surface-variant text-center truncate px-2">${h(fdate(l.lesson_date))}</span>
      <button id="theme-btn" aria-label="Choisir le thème" class="${u.iconBtn}" type="button">
        <span class="material-symbols-outlined text-[26px]">settings</span>
      </button>
    </header>
    <main class="relative z-10 flex-1 w-full max-w-2xl mx-auto px-margin pt-space-md pb-56 space-y-5">
      <div class="flex items-center gap-2 flex-wrap">
        ${tag(l.subject)}
        <span class="${done ? u.pillDone : u.pillTodo}">
          ${ms(done ? "star" : "auto_stories", "text-[18px]", done)}
          <span>${done ? "Acquise" : "À revoir"}</span>
        </span>
      </div>
      <h1 class="font-headline-lg text-headline-lg text-primary leading-tight">${h(l.title)}</h1>
      ${l.summary ? `<section class="${u.noteCard} relative">
        ${washiNote}
        <div class="flex items-center gap-2 font-headline-sm text-headline-sm mb-2">
          <span class="text-2xl leading-none" aria-hidden="true">💡</span><span>À retenir</span>
        </div>
        <pre id="ts" class="font-body-lg text-body-lg leading-relaxed">${h(l.summary)}</pre>
      </section>` : ""}
      <button type="button" class="${u.btnSun} w-full" id="quiz">
        ${ms("quiz", "text-[26px]", true)}<span>Réviser avec le quiz</span>
      </button>
      <button type="button" class="${u.btnSec} w-full" id="dictee">${ms("edit_note", "text-[26px]", true)}<span>Faire une dictée</span></button>
      <section class="space-y-2">
        <h2 class="font-headline-md text-headline-md text-on-surface">Texte de la leçon</h2>
        <div class="${u.card} reading-lines relative ${th === "papier" ? "pt-6" : ""}">
          ${washiRead}
          <pre id="tc" class="font-body-lg text-body-lg leading-[32px] text-on-surface">${h(l.content) || "<i>(vide)</i>"}</pre>
        </div>
      </section>
      <div id="docs" class="space-y-4"></div>
      <div class="flex items-center justify-between gap-3 pt-4 border-t border-outline-variant/40">
        <button type="button" class="${u.btnSec}" id="edit">${ms("edit", "text-[22px]")}<span>Modifier</span></button>
        <button type="button" class="${u.btnDng}" id="del">${ms("delete", "text-[22px]")}<span>Supprimer</span></button>
      </div>
    </main>
    <section class="${u.player}" aria-label="Lecteur audio de la leçon">
      <div class="max-w-2xl mx-auto px-margin pt-3 pb-4 flex flex-col gap-2.5">
        <div class="flex items-center gap-3">
          ${playable ? `<button type="button" class="${playBtnCls}" id="say" aria-label="Écouter la leçon">${ms("volume_up", "text-[28px]", true)}</button>
            <button type="button" class="${u.iconBtn}" id="pz" hidden aria-label="Mettre en pause">${ms("pause", "text-[26px]", true)}</button>` : ""}
          <div class="min-w-0 flex-1">
            <div class="font-headline-sm text-headline-sm text-on-surface truncate">${h(l.title)}</div>
            <div class="player-hint font-label-md text-label-md text-on-surface-variant">${playable ? "Écouter la leçon à voix haute" : "Aucun texte à lire"}</div>
            <div id="tl" hidden class="mt-1">
              <progress id="tlb" value="0" max="1"></progress>
              <div class="font-label-sm text-label-sm text-on-surface-variant mt-1 tabular-nums" id="tlt"></div>
            </div>
          </div>
        </div>
        <label class="flex items-center gap-3 font-label-md text-label-md text-on-surface-variant" for="vs">
          <span class="inline-flex items-center gap-1.5 shrink-0"><span class="text-xl leading-none" role="img" aria-label="Lent">🐢</span><span>Vitesse</span></span>
          <input id="vs" class="flex-1" type="range" min="0.5" max="1.1" step="0.05">
          <span class="inline-flex items-center gap-1.5 shrink-0"><span class="text-xl leading-none" role="img" aria-label="Rapide">🐇</span><b class="min-w-[44px] text-right text-on-surface tabular-nums" id="vv"></b></span>
        </label>
      </div>
    </section>`;

  $("#back").onclick = () => (location.hash = "#/p/" + l.profile_id);
  $("#theme-btn").onclick = openThemePicker;
  $("#quiz").onclick = () => (location.hash = "#/quiz/" + id);
  $("#dictee").onclick = () => (location.hash = "#/dictee/" + id);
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
    if (b) { b.innerHTML = ms("volume_up", "text-[28px]", true); b.setAttribute("aria-label", "Écouter la leçon"); b.classList.remove("is-playing", "bg-error", "text-on-error"); }
    $(".player")?.classList.remove("is-playing");
    if ($("#tl")) $("#tl").hidden = $("#pz").hidden = true;
  };
  $("#say")?.addEventListener("click", async () => {
    if (au) return stop();
    const parts = ([l.summary && "À retenir. " + l.summary, l.content].filter(Boolean).join(". ").match(/[^.!?\n]{1,180}(?:[.!?]+|\s|$)/g) || []).map((x) => x.trim()).filter(Boolean);
    if (!parts.length) return;
    const sb = $("#say"); sb.innerHTML = ms("stop", "text-[28px]", true); sb.setAttribute("aria-label", "Arrêter la lecture"); sb.classList.add("is-playing", "bg-error", "text-on-error");
    $(".player")?.classList.add("is-playing");
    au = new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA="); au.play().catch(() => {});
    let urls = [];
    try { urls = (await edge({ action: "tts", k: K, texts: parts })).urls; } catch (e) { if (e instanceof Forbidden) throw e; }
    if (!au) return;
    let i = 0, doneSec = 0, doneChars = 0;
    $("#tl").hidden = $("#pz").hidden = false;
    $("#pz").innerHTML = ms("pause", "text-[26px]", true); $("#pz").setAttribute("aria-label", "Mettre en pause");

    const mmss = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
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
    if (au.paused) { au.play(); $("#pz").innerHTML = ms("pause", "text-[26px]", true); $("#pz").setAttribute("aria-label", "Mettre en pause"); }
    else { au.pause(); $("#pz").innerHTML = ms("play_arrow", "text-[26px]", true); $("#pz").setAttribute("aria-label", "Reprendre la lecture"); }
  });
  addEventListener("hashchange", stop, { once: true });
  activeRerender = () => { stop(); lesson(id); };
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
      const el = document.createElement("div"); el.className = u.card;
      el.innerHTML = m.mime.startsWith("image/") ? `<img class="block w-full h-auto rounded-lg" src="${h(m.url)}" alt="${h(d.filename)}">`
        : m.mime.startsWith("audio/") ? `<audio class="w-full block" controls src="${h(m.url)}"></audio>`
        : `<a class="flex items-center gap-3 min-h-[56px] font-label-lg text-label-lg text-primary" href="${h(m.url)}" target="_blank" rel="noopener">${ms("attach_file", "text-[24px]")}<span>${h(d.filename)}</span></a>`;
      $("#docs").append(el);
    } catch {}
  }
}

function editLesson(l) {
  const u = ui();
  dialog(`<h2 class="font-headline-md text-headline-md text-on-surface mb-4">Modifier la leçon</h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
      <div><label class="block font-label-md text-label-md text-on-surface-variant mb-1.5" for="s">Matière</label><select class="${u.input}" id="s">${Object.keys(SUBJECTS).map((s) => `<option ${s === l.subject ? "selected" : ""}>${h(s)}</option>`).join("")}</select></div>
      <div><label class="block font-label-md text-label-md text-on-surface-variant mb-1.5" for="d">Date</label><input class="${u.input}" id="d" type="date" value="${h(l.lesson_date)}"></div>
    </div>
    <label class="block font-label-md text-label-md text-on-surface-variant mt-3 mb-1.5" for="t">Titre</label><input class="${u.input}" id="t" value="${h(l.title)}">
    <label class="block font-label-md text-label-md text-on-surface-variant mt-3 mb-1.5" for="c">Texte</label><textarea class="${u.input} min-h-[120px]" id="c">${h(l.content)}</textarea>
    <label class="block font-label-md text-label-md text-on-surface-variant mt-3 mb-1.5" for="r">À retenir</label><textarea class="${u.input} min-h-[84px]" id="r">${h(l.summary)}</textarea>
    <label class="block font-label-md text-label-md text-on-surface-variant mt-3 mb-1.5" for="st">Statut</label><select class="${u.input}" id="st"><option value="a_revoir" ${l.status === "a_revoir" ? "selected" : ""}>À revoir</option><option value="acquis" ${l.status === "acquis" ? "selected" : ""}>Acquise</option></select>
    <div class="text-error font-label-md text-label-md mt-2" id="e" role="alert"></div>
    <div class="flex gap-3 mt-4"><button type="button" class="${u.btnSec}" id="no">Annuler</button><button type="button" class="${u.btnPri} flex-1" id="ok">Enregistrer</button></div>`, (d) => {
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
async function shrink(file) {
  if (!file.type.startsWith("image/") && !/\.(heic|heif)$/i.test(file.name)) return file;
  try {
    const bmp = await createImageBitmap(file); const s = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch { return file; }
}
function thinkingCard(title, sub) {
  const u = ui();
  return `<div class="${u.card} flex items-center gap-4">
    <div class="relative w-20 h-20 rounded-full bg-primary-fixed flex items-center justify-center text-4xl shrink-0 shadow-sm" aria-hidden="true">
      <span>${u.mascotEmoji}</span><span class="absolute -top-2 -right-2 text-2xl">💭</span>
    </div>
    <div><b class="block font-headline-sm text-headline-sm text-on-surface">${h(title)}</b><div class="font-body-md text-body-md text-on-surface-variant">${h(sub)}</div></div>
  </div>`;
}
async function add(pid) {
  const u = ui();
  const th = getTheme();
  setBodyMode("default");
  const tape1 = th === "papier" ? `<span class="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 bg-secondary-container/70 -rotate-2 rounded-sm pointer-events-none"></span>` : "";
  const tape2 = th === "papier" ? `<span class="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 bg-primary-container/70 rotate-2 rounded-sm pointer-events-none"></span>` : "";
  app.innerHTML = `${u.backdrop}
    <header class="${u.header}">
      <div class="flex items-center gap-3 min-w-0">
        <button type="button" class="${u.iconBtn}" id="back" aria-label="Retour aux leçons">${ms("arrow_back", "text-[26px]")}</button>
        <h1 class="font-headline-md text-headline-md text-primary truncate">Ajouter une leçon</h1>
      </div>
      <button type="button" class="${u.iconBtn}" id="theme-btn" aria-label="Choisir le thème">${ms("settings", "text-[26px]")}</button>
    </header>
    <main class="relative z-10 flex-1 w-full max-w-2xl mx-auto px-margin pt-space-md pb-16 space-y-5">
      <div id="add-steps">${stepBar(1)}</div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label class="${u.dropPri}" for="cam">
          ${tape1}
          <span class="w-16 h-16 rounded-full bg-surface-container-lowest/90 flex items-center justify-center text-4xl shrink-0 shadow-sm" aria-hidden="true">📷</span>
          <span><span class="block font-headline-sm text-headline-sm">Prendre en photo</span><span class="block font-body-md text-body-md opacity-85 mt-0.5">Photographie directement la page du cahier</span></span>
          <input id="cam" class="sr-only" type="file" accept="image/*" capture="environment">
        </label>
        <label class="${u.dropSec}" for="fil">
          ${tape2}
          <span class="w-16 h-16 rounded-full bg-surface-container-lowest/90 flex items-center justify-center text-4xl shrink-0 shadow-sm" aria-hidden="true">📁</span>
          <span><span class="block font-headline-sm text-headline-sm">Mes fichiers</span><span class="block font-body-md text-body-md opacity-85 mt-0.5">Photos, PDF, Word, PowerPoint, audio ou texte (5 max)</span></span>
          <input id="fil" class="sr-only" type="file" multiple accept="image/*,application/pdf,audio/*,text/plain,.docx,.pptx">
        </label>
      </div>
      <div id="st" aria-live="polite" class="space-y-4"></div>
    </main>`;
  $("#back").onclick = () => (location.hash = "#/p/" + pid);
  $("#theme-btn").onclick = openThemePicker;
  activeRerender = () => add(pid);
  const setStep = (n) => { const el = $("#add-steps"); if (el) el.innerHTML = stepBar(n); };
  const run = async (files) => {
    if (!files.length) return; const st = $("#st"); const ids = [];
    if (files.length > 5) return (st.innerHTML = `<div class="${u.errBox}" role="alert">5 fichiers maximum à la fois. Sélectionne moins de fichiers pour continuer.</div>`);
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
      st.innerHTML = `<div class="${u.errBox}" role="alert">${h(e.message)}</div>`
        + (e.data?.documentId ? `<div class="${u.card} space-y-3"><p class="font-body-md text-body-md text-on-surface-variant">Le fichier a bien été conservé. Tu peux saisir la leçon à la main.</p><button type="button" class="${u.btnPri}" id="manual">Créer la leçon à la main (fichier conservé)</button></div>` : "");
      $("#manual")?.addEventListener("click", () => review(pid, [{ subject: "Autre", title: "Nouvelle leçon", content: "", summary: "", documentIds: ids.length ? ids : [e.data.documentId] }], 0));
    }
  };
  $("#cam").onchange = (e) => guarded(() => run([...e.target.files]));
  $("#fil").onchange = (e) => guarded(() => run([...e.target.files]));
}
function review(pid, drafts, i) {
  const d = drafts[i];
  const u = ui();
  setBodyMode("default");
  app.innerHTML = `${u.backdrop}
    <header class="${u.header}">
      <h1 class="font-headline-md text-headline-md text-primary truncate">Vérifie la leçon ${drafts.length > 1 ? `(${i + 1}/${drafts.length})` : ""}</h1>
      <button type="button" class="${u.iconBtn}" id="theme-btn" aria-label="Choisir le thème">${ms("settings", "text-[26px]")}</button>
    </header>
    <main class="relative z-10 flex-1 w-full max-w-2xl mx-auto px-margin pt-space-md pb-28 space-y-4">
      ${stepBar(3)}
      <div class="${u.card} space-y-3">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label class="block font-label-md text-label-md text-on-surface-variant mb-1.5" for="s">Matière</label><select class="${u.input}" id="s">${Object.keys(SUBJECTS).map((s) => `<option ${s === d.subject ? "selected" : ""}>${h(s)}</option>`).join("")}</select></div>
          <div><label class="block font-label-md text-label-md text-on-surface-variant mb-1.5" for="d">Date</label><input class="${u.input}" id="d" type="date" value="${new Date().toLocaleDateString("sv")}"></div>
        </div>
        <div><label class="block font-label-md text-label-md text-on-surface-variant mb-1.5" for="t">Titre</label><input class="${u.input}" id="t" value="${h(d.title)}"></div>
      </div>
      <div class="${u.card} space-y-3">
        <div><label class="block font-label-md text-label-md text-on-surface-variant mb-1.5" for="c">Texte</label><textarea class="${u.input} min-h-[140px]" id="c">${h(d.content)}</textarea></div>
        <div><label class="block font-label-md text-label-md text-on-surface-variant mb-1.5" for="r">À retenir</label><textarea class="${u.input} min-h-[92px]" id="r">${h(d.summary)}</textarea></div>
      </div>
      <div class="text-error font-label-md text-label-md" id="e" role="alert"></div>
    </main>
    <div class="${u.stickyBar}">
      <div class="max-w-2xl mx-auto px-margin py-3 flex gap-3 items-center">
        <button type="button" class="${u.btnSec}" id="no">Annuler</button>
        <button type="button" class="${u.btnPri} flex-1" id="ok">Valider</button>
      </div>
    </div>`;
  $("#theme-btn").onclick = openThemePicker;
  activeRerender = () => {
    d.subject = $("#s")?.value || d.subject;
    d.title = $("#t")?.value || d.title;
    d.content = $("#c")?.value || d.content;
    d.summary = $("#r")?.value || d.summary;
    review(pid, drafts, i);
  };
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

// =========================================================================
// 4. QUIZ (quiz) — code Stitch fidèle pour les 4 thèmes + écran fin de quiz
// =========================================================================
function confettiHtml() {
  const cols = ["#FFD447", "#FF7B93", "#6CD68E", "#5EC2FF", "#C39BFF", "#FFA552"];
  return `<div class="confetti-layer" aria-hidden="true">${Array.from({ length: 14 }, (_, k) =>
    `<span class="confetti-dot" style="left:${6 + k * 6.8}%;background:${cols[k % cols.length]};animation-delay:${(k % 5) * 140}ms"></span>`
  ).join("")}</div>`;
}
// Dictée: l'enfant écoute une phrase de la leçon (voix du lecteur), l'écrit, puis on compare. Sans IA, sans stockage.
// shortcut: accents et apostrophes comptent, majuscules/ponctuation finale non; ne compte pas dans la série (pas de review_record).
const norm = (t) => String(t).toLowerCase().replace(/[’`]/g, "'").replace(/[\s]+/g, " ").replace(/[.!?…\s]+$/, "").trim();
const dicteeOk = (a, b) => norm(a) === norm(b);
async function dictee(lid) {
  const l = await rpc("cartable_lesson_get", { k: K, p_id: lid });
  const ph = [...new Set(([l.summary, l.content].filter(Boolean).join(". ").match(/[^.!?\n]+[.!?]?/g) || []).map((x) => x.trim()))]
    .filter((x) => { const n = x.split(/\s+/).length; return n >= 2 && n <= 15 && !/[\d=+*\/]/.test(x); }).slice(0, 5);
  const u = ui(); setBodyMode("default");
  const shell = (body) => { app.innerHTML = `${u.backdrop}<header class="${u.header}"><div class="flex items-center gap-3 min-w-0"><button type="button" class="${u.iconBtn}" id="back" aria-label="Retour à la leçon">${ms("arrow_back", "text-[26px]")}</button><h1 class="font-headline-md text-headline-md text-primary truncate">Dictée</h1></div></header><main class="relative z-10 flex-1 w-full max-w-md mx-auto px-margin pt-space-lg space-y-5">${body}</main>`; $("#back").onclick = () => (location.hash = "#/l/" + lid); };
  if (!ph.length) { shell(`<div class="${u.errBox}" role="alert">Cette leçon n'a pas de phrase courte pour une dictée.</div>`); return; }
  let urls = [];
  try { urls = (await edge({ action: "tts", k: K, texts: ph })).urls; } catch (e) { if (e instanceof Forbidden) throw e; }
  const au = new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA="); // débloque le son iPhone dans le geste tactile
  const say = (i) => { au.src = urls[i] || "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=fr&q=" + encodeURIComponent(ph[i]); au.playbackRate = +localStorage.cartableV || 0.75; au.play().catch(() => toast("Son indisponible")); };
  let n = 0, score = 0;
  const ask = () => {
    shell(`<div class="${u.card} space-y-4 text-center"><p class="font-label-md text-label-md text-on-surface-variant">Phrase ${n + 1} sur ${ph.length}</p>
      <button type="button" class="${u.btnSun} w-full" id="play">${ms("volume_up", "text-[26px]", true)}<span>Écouter la phrase</span></button>
      <label class="sr-only" for="ans">Écris la phrase</label><input id="ans" class="${u.input}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Écris ce que tu entends">
      <button type="button" class="${u.btnSec} w-full" id="ok">Valider</button><div id="fb" aria-live="polite"></div></div>`);
    $("#play").onclick = () => say(n);
    $("#ok").onclick = () => {
      const good = dicteeOk($("#ans").value, ph[n]); if (good) score++;
      $("#ok").disabled = $("#ans").disabled = true;
      $("#fb").innerHTML = `<p class="font-headline-sm text-headline-sm ${good ? "text-primary" : "text-error"}">${good ? "✅ Bravo !" : "À corriger"}</p>${good ? "" : `<p class="font-body-lg text-body-lg">${h(ph[n])}</p>`}<button type="button" class="${u.btnSun} w-full mt-3" id="nx">${n + 1 < ph.length ? "Phrase suivante" : "Voir mon résultat"}</button>`;
      $("#nx").onclick = () => (++n < ph.length ? ask() : end());
    };
    say(n);
  };
  const end = () => { shell(`<div class="${u.card} text-center space-y-3"><h2 class="font-headline-lg text-headline-lg text-primary">${score === ph.length ? "Dictée parfaite ! 🏆" : "Bien joué ! 🌟"}</h2><p class="font-headline-md text-headline-md">${score} sur ${ph.length}</p><button type="button" class="${u.btnSun} w-full" id="again">Rejouer</button></div>`); $("#again").onclick = () => dictee(lid); };
  ask();
}

async function quiz(lid) {
  const l = await rpc("cartable_lesson_get", { k: K, p_id: lid });
  lastProfileId = l?.profile_id || lastProfileId;
  const renderLoading = () => {
    const u = ui();
    setBodyMode("default");
    app.innerHTML = `${u.backdrop}
      <header class="${u.header}">
        <div class="flex items-center gap-3 min-w-0">
          <button type="button" class="${u.iconBtn}" id="back" aria-label="Retour à la leçon">${ms("arrow_back", "text-[26px]")}</button>
          <h1 class="font-headline-md text-headline-md text-primary truncate">Quiz</h1>
        </div>
        <button type="button" class="${u.iconBtn}" id="theme-btn" aria-label="Choisir le thème">${ms("settings", "text-[26px]")}</button>
      </header>
      <main class="relative z-10 flex-1 w-full max-w-md mx-auto px-margin pt-space-lg space-y-5">
        <h2 class="font-headline-md text-headline-md text-on-surface">${h(l.title)}</h2>
        ${thinkingCard("Je prépare 5 petites questions…", "Tiens-toi prêt, ça arrive tout de suite !")}
      </main>`;
    $("#back").onclick = () => (location.hash = "#/l/" + lid);
    $("#theme-btn").onclick = openThemePicker;
  };
  renderLoading();
  let qs;
  try { qs = (await edge({ action: "quiz", k: K, lessonId: lid })).questions; }
  catch (e) { if (e instanceof Forbidden) throw e; app.querySelector("main").insertAdjacentHTML("beforeend", `<div class="${ui().errBox}" role="alert">${h(e.message)}</div>`); return; }

  let n = 0, score = 0, answered = null;
  const letters = ["A", "B", "C", "D"];

  const show = () => {
    activeRerender = show;
    const th = getTheme();
    const u = ui();
    setBodyMode("default");
    const q = qs[n];
    const totalQ = qs.length || 5;
    const shortOpts = q.options.every((o) => String(o).length <= 28);
    const sc = l?.profile_id ? starsCache[l.profile_id] : null;
    const hasStars = sc && typeof sc.done === "number";
    const starsVal = hasStars ? sc.done : score;
    const pctDone = Math.round(((n + 1) / totalQ) * 100);
    const isAnswered = answered !== null;
    const wasGood = isAnswered && answered === q.correct;

    if (th === "village") {
      const badgeCls = [
        "bg-primary-fixed text-on-primary-fixed",
        "bg-secondary-fixed text-on-secondary-fixed",
        "bg-tertiary-fixed text-on-tertiary-fixed",
        "bg-surface-variant text-on-surface-variant"
      ];
      app.innerHTML = `<div class="w-full max-w-md mx-auto flex flex-col min-h-screen px-margin py-space-md justify-between gap-space-lg">
        <header class="flex items-center justify-between w-full pt-space-xs">
          <button id="back" aria-label="Quitter le quiz" class="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-lowest text-on-surface flex items-center justify-center border-b-4 border-surface-dim tactile-shadow tactile-press transition-all duration-150 hover:bg-surface-container-low" type="button">
            <span class="material-symbols-outlined text-[28px]">arrow_back</span>
          </button>
          <div aria-label="Progression : ${n + 1} sur ${totalQ}" class="flex items-center gap-space-xs bg-surface-container-lowest px-4 py-2.5 rounded-full border-b-4 border-surface-dim tactile-shadow">
            ${Array.from({ length: totalQ }, (_, k) => k <= n
              ? `<span class="material-symbols-outlined text-tertiary-container text-[24px]" style="font-variation-settings: 'FILL' 1;">star</span>`
              : `<span class="material-symbols-outlined text-outline-variant text-[24px]">star</span>`).join("")}
          </div>
          <button id="theme-btn" aria-label="Choisir le thème" class="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-lowest text-on-surface flex items-center justify-center border-b-4 border-surface-dim tactile-shadow tactile-press transition-all duration-150 hover:bg-surface-container-low" type="button">
            <span class="material-symbols-outlined text-[28px]">settings</span>
          </button>
        </header>
        <main class="flex-1 flex flex-col justify-center gap-space-lg">
          <section class="flex items-center gap-space-md bg-primary-fixed/60 p-space-md rounded-lg border-b-4 border-primary-fixed-dim tactile-shadow">
            <div class="w-20 h-20 rounded-full bg-surface-container-lowest p-1.5 shrink-0 border-b-4 border-surface-dim overflow-hidden flex items-center justify-center">
              <img class="w-full h-full object-cover rounded-full" alt="" src="assets/img4.jpg"/>
            </div>
            <div class="flex flex-col gap-1 min-w-0">
              <span class="inline-block self-start px-3 py-0.5 rounded-full ${isAnswered && !wasGood ? "bg-error-container text-on-error-container" : "bg-tertiary-fixed text-on-tertiary-fixed"} font-label-sm text-label-sm">${isAnswered ? (wasGood ? "Bravo !" : "Regardons ensemble") : h(l?.subject || "Quiz")}</span>
              <p class="font-body-md text-body-md text-on-primary-fixed">${isAnswered ? h(q.explication) : `Question ${n + 1} sur ${totalQ} — Choisis la bonne réponse !`}</p>
            </div>
          </section>
          <section class="text-center py-space-sm">
            <h1 class="font-display-lg-mobile text-display-lg-mobile text-on-surface tracking-tight">${h(q.question)}</h1>
          </section>
          <section aria-label="Choix de réponses" class="grid ${shortOpts ? "grid-cols-2" : "grid-cols-1"} gap-gutter">
            ${q.options.map((o, i) => {
              const isGood = isAnswered && i === q.correct;
              const isBad = isAnswered && answered === i && i !== q.correct;
              const tileCls = isGood
                ? "good bg-secondary-container text-on-secondary-container border-b-4 border-secondary tactile-shadow-lg"
                : isBad
                ? "bad bg-error-container text-on-error-container border-b-4 border-error tactile-shadow-lg"
                : `bg-surface-container-lowest text-on-surface border-b-4 border-surface-dim tactile-shadow hover:bg-surface-container-low ${isAnswered ? "opacity-60" : ""}`;
              const keyCls = isGood ? "bg-secondary text-on-secondary" : isBad ? "bg-error text-on-error" : badgeCls[i % badgeCls.length];
              const txtCls = isGood ? "text-on-secondary-fixed" : isBad ? "text-on-error-container" : "text-on-surface";
              return `<button class="opt relative flex ${shortOpts ? "flex-col items-center justify-center min-h-[120px]" : "flex-row items-center justify-start text-left min-h-[72px]"} gap-space-sm p-space-md rounded-lg ${tileCls} tactile-press transition-all duration-150" data-i="${i}" ${isAnswered ? "disabled" : ""} type="button">
                <span class="opt-mark absolute top-3 right-3">${isGood ? `<span class="material-symbols-outlined text-secondary text-[28px]" style="font-variation-settings: 'FILL' 1;">check_circle</span>` : isBad ? `<span class="material-symbols-outlined text-error text-[28px]" style="font-variation-settings: 'FILL' 1;">cancel</span>` : ""}</span>
                <span class="w-9 h-9 rounded-full ${keyCls} font-label-lg text-label-lg flex items-center justify-center shrink-0">${letters[i] || i + 1}</span>
                <span class="${shortOpts ? "font-display-lg-mobile text-display-lg-mobile" : "font-headline-sm text-headline-sm flex-1"} ${txtCls}">${h(o)}</span>
              </button>`;
            }).join("")}
          </section>
        </main>
        <footer id="fb" aria-live="polite" class="pt-space-sm pb-space-xs min-h-[68px]">
          ${isAnswered ? `<button id="nx" class="w-full min-h-[60px] rounded-full bg-primary-container text-on-primary-container font-headline-md text-headline-md flex items-center justify-center gap-space-sm border-b-4 border-primary tactile-shadow-lg tactile-press transition-all duration-150 hover:bg-primary-fixed-dim" type="button">
            <span>${n < totalQ - 1 ? "Suivant" : "Voir ma récompense !"}</span>
            <span class="material-symbols-outlined text-[28px]">arrow_forward</span>
          </button>` : ""}
        </footer>
      </div>`;
    } else if (th === "foret") {
      const badgeCls = [
        "bg-tertiary-fixed text-on-tertiary-fixed",
        "bg-primary-fixed text-on-primary-fixed",
        "bg-secondary-fixed text-on-secondary-fixed",
        "bg-surface-container-high text-on-surface"
      ];
      app.innerHTML = `
      <header class="docked full-width top-0 bg-surface-container-low shadow-sm z-40 sticky">
        <div class="flex justify-between items-center w-full px-5 py-3">
          <button id="back" aria-label="Quitter le quiz" class="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-lowest border-2 border-on-surface tactile-shadow-sm tactile-press flex items-center justify-center text-on-surface transition-all duration-150" type="button">
            <span class="material-symbols-outlined text-2xl">arrow_back</span>
          </button>
          <div class="flex items-center gap-2">
            <div class="w-10 h-10 rounded-full bg-tertiary-fixed border-2 border-on-surface flex items-center justify-center">
              <span class="material-symbols-outlined text-tertiary" style="font-variation-settings: 'FILL' 1;">pets</span>
            </div>
            <h1 class="font-headline-md text-headline-md text-primary font-extrabold tracking-tight">Quiz</h1>
          </div>
          <div class="flex items-center gap-2">
            <div class="h-11 px-3 rounded-full bg-tertiary-fixed border-2 border-on-surface flex items-center gap-1.5 shadow-sm">
              <span class="material-symbols-outlined text-tertiary-container text-xl" style="font-variation-settings: 'FILL' 1;">star</span>
              <span class="font-label-lg text-label-lg text-on-tertiary-fixed">${starsVal}</span>
            </div>
            <button id="theme-btn" aria-label="Choisir le thème" class="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-lowest border-2 border-on-surface tactile-shadow-sm tactile-press flex items-center justify-center text-on-surface transition-all duration-150" type="button">
              <span class="material-symbols-outlined text-2xl">settings</span>
            </button>
          </div>
        </div>
      </header>
      <main class="flex-1 px-margin py-space-md pb-28 max-w-md mx-auto w-full flex flex-col gap-space-lg">
        <section aria-label="Progression du quiz" class="bg-surface-container-lowest border-2 border-on-surface rounded-xl p-4 shadow-sm">
          <div class="flex items-center justify-between mb-2">
            <span class="font-label-md text-label-md text-on-surface-variant">Question ${n + 1} sur ${totalQ}</span>
            <span class="font-label-md text-label-md text-primary">L'aventure de la forêt</span>
          </div>
          <div class="relative h-6 bg-surface-container-highest border-2 border-on-surface rounded-full overflow-hidden flex items-center px-1">
            <div class="h-3.5 bg-primary-container rounded-full transition-all duration-300" style="width: ${pctDone}%;"></div>
          </div>
          <div class="flex justify-between items-center mt-2.5 px-1">
            ${Array.from({ length: totalQ }, (_, k) => k <= n
              ? `<div class="w-9 h-9 rounded-full bg-tertiary-fixed-dim border-2 border-on-surface flex items-center justify-center"><span class="material-symbols-outlined text-tertiary text-lg" style="font-variation-settings: 'FILL' 1;">star</span></div>`
              : `<div class="w-9 h-9 rounded-full bg-surface-container border-2 border-outline-variant flex items-center justify-center"><span class="material-symbols-outlined text-outline text-lg">star</span></div>`).join("")}
          </div>
        </section>
        <section aria-label="Question" class="bg-surface-container-low border-4 border-on-surface rounded-xl p-space-lg tactile-shadow relative overflow-hidden">
          <div class="flex justify-center mb-3">
            <img class="w-40 h-28 object-cover rounded-xl border-2 border-on-surface bg-surface-container-lowest" alt="" src="assets/img10.jpg"/>
          </div>
          <div class="text-center">
            <span class="inline-block px-3 py-1 rounded-full bg-secondary-fixed border-2 border-on-surface font-label-sm text-label-sm text-on-secondary-fixed mb-2">${h(l?.subject || "Quiz")}</span>
            <h2 class="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-bold tracking-tight">${h(q.question)}</h2>
          </div>
        </section>
        <section aria-label="Choix de réponses" class="grid ${shortOpts ? "grid-cols-2" : "grid-cols-1"} gap-gutter">
          ${q.options.map((o, i) => {
            const isGood = isAnswered && i === q.correct;
            const isBad = isAnswered && answered === i && i !== q.correct;
            const tileCls = isGood
              ? "good bg-primary-fixed border-4 border-primary tactile-shadow-primary tactile-press-primary"
              : isBad
              ? "bad bg-error-container border-4 border-error tactile-shadow"
              : `bg-surface-container-lowest border-2 border-on-surface tactile-shadow tactile-press ${isAnswered ? "opacity-60" : ""}`;
            const keyCls = isGood ? "bg-primary-container text-on-primary" : isBad ? "bg-error text-on-error" : badgeCls[i % badgeCls.length];
            const txtCls = isGood ? "text-on-primary-fixed" : isBad ? "text-on-error-container" : "text-on-surface";
            return `<button class="opt relative ${shortOpts ? "min-h-[96px] flex-col justify-center" : "min-h-[72px] flex-row justify-start text-left"} rounded-xl p-4 flex items-center gap-2 transition-all duration-150 ${tileCls}" data-i="${i}" ${isAnswered ? "disabled" : ""} type="button">
              <span class="opt-mark">${isGood ? `<span class="absolute -top-3 -right-2 w-9 h-9 rounded-full bg-primary-container border-2 border-on-surface flex items-center justify-center shadow-sm"><span class="material-symbols-outlined text-on-primary text-xl" style="font-variation-settings: 'FILL' 1;">check_circle</span></span>` : isBad ? `<span class="absolute -top-3 -right-2 w-9 h-9 rounded-full bg-error border-2 border-on-surface flex items-center justify-center shadow-sm"><span class="material-symbols-outlined text-on-error text-xl" style="font-variation-settings: 'FILL' 1;">cancel</span></span>` : ""}</span>
              <span class="w-9 h-9 rounded-full ${keyCls} border-2 border-on-surface flex items-center justify-center font-label-lg text-label-lg shrink-0">${letters[i] || i + 1}</span>
              <span class="${shortOpts ? "font-headline-lg-mobile text-headline-lg-mobile" : "font-headline-sm text-headline-sm flex-1"} ${txtCls}">${h(o)}</span>
            </button>`;
          }).join("")}
        </section>
        <div id="fb" aria-live="polite" class="space-y-3">
          ${isAnswered ? `<div class="bg-tertiary-fixed border-2 border-on-surface rounded-xl p-4 tactile-shadow-sm">
            <div class="flex items-center gap-2 font-headline-sm text-headline-sm ${wasGood ? "text-primary" : "text-error"} mb-1">
              ${ms(wasGood ? "check_circle" : "info", "text-[22px]", true)}
              <span>${wasGood ? "Bravo, bonne réponse !" : "Pas tout à fait, regardons ensemble"}</span>
            </div>
            <p class="font-body-md text-body-md text-on-tertiary-fixed">${h(q.explication)}</p>
          </div>
          <button id="nx" class="tactile-btn w-full min-h-[60px] rounded-full bg-secondary-container text-on-secondary-container border-2 border-on-surface font-label-lg text-label-lg flex items-center justify-center gap-2" type="button">
            <span>${n < totalQ - 1 ? "Question suivante" : "Voir ma récompense !"}</span>
            <span class="material-symbols-outlined">arrow_forward</span>
          </button>` : ""}
        </div>
      </main>
      <nav aria-label="Navigation principale" class="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-2 bg-surface-container-low rounded-t-xl shadow-md md:hidden">
        <a data-nav="home" class="flex flex-col items-center justify-center text-on-surface-variant px-4 py-2 min-w-[56px] min-h-[56px] hover:bg-surface-container hover:text-on-surface rounded-full transition-all duration-150" href="#/">
          <span class="material-symbols-outlined">backpack</span><span class="font-label-sm text-label-sm mt-0.5">Cartable</span>
        </a>
        <a data-nav="lecons" class="flex flex-col items-center justify-center text-on-surface-variant px-4 py-2 min-w-[56px] min-h-[56px] hover:bg-surface-container hover:text-on-surface rounded-full transition-all duration-150" href="#/p/${h(l.profile_id)}">
          <span class="material-symbols-outlined">menu_book</span><span class="font-label-sm text-label-sm mt-0.5">Leçons</span>
        </a>
        <a data-nav="quiz" aria-current="page" class="flex flex-col items-center justify-center bg-secondary-container text-on-secondary-container rounded-full px-4 py-2 min-w-[56px] min-h-[56px] transition-all duration-150" href="#/quiz/${h(lid)}">
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">quiz</span><span class="font-label-sm text-label-sm mt-0.5">Quiz</span>
        </a>
        <a data-nav="etoiles" class="flex flex-col items-center justify-center text-on-surface-variant px-4 py-2 min-w-[56px] min-h-[56px] hover:bg-surface-container hover:text-on-surface rounded-full transition-all duration-150" href="#/p/${h(l.profile_id)}">
          <span class="material-symbols-outlined">star</span><span class="font-label-sm text-label-sm mt-0.5">Étoiles</span>
        </a>
      </nav>`;
    } else if (th === "papier") {
      const gommetteStyles = [
        { tile: "bg-primary-fixed text-on-primary-fixed hover:bg-primary-fixed-dim", key: "bg-surface-container-lowest text-on-primary-fixed" },
        { tile: "bg-tertiary-fixed/70 text-on-tertiary-fixed hover:bg-tertiary-fixed", key: "bg-surface-container-lowest text-on-tertiary-fixed" },
        { tile: "bg-secondary-fixed text-on-secondary-fixed hover:bg-secondary-fixed-dim", key: "bg-surface-container-lowest text-on-secondary-fixed" },
        { tile: "bg-surface-container-lowest text-on-surface hover:bg-surface-container", key: "bg-surface-container text-on-surface" }
      ];
      app.innerHTML = `
      <header class="sticky top-0 z-40 w-full bg-surface-container-lowest shadow-sm px-margin py-space-sm flex justify-between items-center">
        <button id="back" aria-label="Quitter le quiz" class="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-low hover:bg-surface-container active:translate-y-0.5 transition-all duration-150 flex items-center justify-center text-on-surface sticker-shadow" type="button">
          <span class="material-symbols-outlined text-2xl">arrow_back</span>
        </button>
        <div class="flex items-center gap-2 bg-primary-fixed px-space-md py-space-sm rounded-full sticker-shadow">
          <span class="material-symbols-outlined text-primary text-2xl" style="font-variation-settings: 'FILL' 1;">star</span>
          <span class="font-headline-sm text-headline-sm text-on-primary-fixed">${starsVal}</span>
          <span class="font-label-sm text-label-sm text-on-primary-fixed-variant">Étoiles</span>
        </div>
        <button id="theme-btn" aria-label="Choisir le thème" class="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-low hover:bg-surface-container active:translate-y-0.5 transition-all duration-150 flex items-center justify-center text-on-surface sticker-shadow" type="button">
          <span class="material-symbols-outlined text-2xl">settings</span>
        </button>
      </header>
      <main class="flex-1 w-full max-w-md mx-auto px-margin pt-space-lg pb-28 flex flex-col gap-space-lg">
        <section aria-label="Progression du quiz" class="bg-surface-container-lowest rounded-xl px-space-md py-space-sm sticker-shadow flex items-center justify-between">
          <span class="font-label-md text-label-md text-on-surface-variant">Question ${n + 1} sur ${totalQ}</span>
          <div class="flex items-center gap-1.5">
            ${Array.from({ length: totalQ }, (_, k) => k <= n
              ? `<span class="material-symbols-outlined text-primary-container text-2xl" style="font-variation-settings: 'FILL' 1;">star</span>`
              : `<span class="material-symbols-outlined text-outline-variant text-2xl">star</span>`).join("")}
          </div>
        </section>
        <section class="relative pt-3">
          <div class="washi-tape absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-secondary-container rounded-sm -rotate-2 z-10 pointer-events-none"></div>
          <div class="bg-surface-container-lowest rounded-xl p-space-lg floating-shadow flex flex-col items-center text-center gap-space-md">
            <div class="flex items-center gap-2 bg-primary-fixed text-on-primary-fixed px-space-md py-space-xs rounded-full">
              <span class="material-symbols-outlined text-lg">edit</span>
              <span class="font-label-md text-label-md">${h(l?.subject || "Quiz")}</span>
            </div>
            <h1 class="font-display-lg-mobile text-display-lg-mobile text-on-surface">${h(q.question)}</h1>
            <div class="flex items-center gap-3 bg-surface-container-low rounded-xl px-space-md py-space-sm w-full">
              <div class="w-12 h-12 rounded-full ${isAnswered ? (wasGood ? "bg-tertiary-fixed" : "bg-error-container") : "bg-tertiary-fixed"} flex items-center justify-center shrink-0 sticker-shadow">
                <span class="material-symbols-outlined ${isAnswered && !wasGood ? "text-on-error-container" : "text-on-tertiary-fixed"} text-2xl" style="font-variation-settings: 'FILL' 1;">${isAnswered ? (wasGood ? "sentiment_satisfied" : "lightbulb") : "sentiment_satisfied"}</span>
              </div>
              <p class="font-body-md text-body-md text-on-surface-variant text-left">${isAnswered ? h(q.explication) : "Choisis la bonne gommette !"}</p>
            </div>
          </div>
        </section>
        <section aria-label="Choix de réponses" class="grid ${shortOpts ? "grid-cols-2" : "grid-cols-1"} gap-gutter">
          ${q.options.map((o, i) => {
            const g = gommetteStyles[i % gommetteStyles.length];
            const isGood = isAnswered && i === q.correct;
            const isBad = isAnswered && answered === i && i !== q.correct;
            const tileCls = isGood
              ? "good bg-tertiary-fixed text-on-tertiary-fixed ring-4 ring-tertiary-container"
              : isBad
              ? "bad bg-error-container text-on-error-container ring-4 ring-error"
              : `${g.tile} ${isAnswered ? "opacity-60" : ""}`;
            const keyCls = isGood ? "bg-surface-container-lowest text-on-tertiary-fixed" : isBad ? "bg-surface-container-lowest text-on-error-container" : g.key;
            return `<button class="opt answer-tile relative rounded-xl p-space-md ${shortOpts ? "min-h-[88px]" : "min-h-[72px]"} sticker-shadow active:translate-y-0.5 transition-all duration-150 flex items-center justify-between gap-3 ${tileCls}" data-i="${i}" ${isAnswered ? "disabled" : ""} type="button">
              <span class="w-10 h-10 rounded-full ${keyCls} font-headline-sm text-headline-sm flex items-center justify-center shadow-sm shrink-0">${letters[i] || i + 1}</span>
              <span class="${shortOpts ? "font-display-lg-mobile text-display-lg-mobile text-center" : "font-headline-sm text-headline-sm text-left"} flex-1">${h(o)}</span>
              <span class="opt-mark">${isGood ? `<span class="absolute -top-2.5 -right-2.5 w-8 h-8 rounded-full bg-tertiary-container text-on-tertiary flex items-center justify-center shadow-md"><span class="material-symbols-outlined text-xl" style="font-variation-settings: 'FILL' 1;">check</span></span>` : isBad ? `<span class="absolute -top-2.5 -right-2.5 w-8 h-8 rounded-full bg-error text-on-error flex items-center justify-center shadow-md"><span class="material-symbols-outlined text-xl" style="font-variation-settings: 'FILL' 1;">close</span></span>` : ""}</span>
            </button>`;
          }).join("")}
        </section>
        <div id="fb" aria-live="polite">
          ${isAnswered ? `<button id="nx" class="w-full min-h-[56px] bg-primary-container text-on-primary-container rounded-xl font-label-lg text-label-lg sticker-shadow hover:bg-primary-fixed-dim active:translate-y-0.5 transition-all duration-150 flex items-center justify-center gap-2" type="button">
            <span>${n < totalQ - 1 ? "Question suivante" : "Voir ma récompense !"}</span>
            <span class="material-symbols-outlined text-xl">arrow_forward</span>
          </button>` : ""}
        </div>
      </main>
      <nav aria-label="Navigation principale" class="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-space-sm py-space-xs bg-surface-container-lowest rounded-t-xl shadow-lg">
        <a data-nav="lecons" class="flex flex-col items-center justify-center text-on-surface-variant px-space-md py-space-sm min-h-[56px] min-w-[56px] hover:bg-surface-container active:translate-y-0.5 transition-all duration-150 rounded-xl" href="#/p/${h(l.profile_id)}">
          <span class="material-symbols-outlined text-2xl">menu_book</span><span class="font-label-sm text-label-sm mt-0.5">Leçons</span>
        </a>
        <a data-nav="quiz" aria-current="page" class="flex flex-col items-center justify-center bg-primary-container text-on-primary-container rounded-xl px-space-md py-space-sm min-h-[56px] min-w-[56px] active:translate-y-0.5 transition-all duration-150" href="#/quiz/${h(lid)}">
          <span class="material-symbols-outlined text-2xl" style="font-variation-settings: 'FILL' 1;">quiz</span><span class="font-label-sm text-label-sm mt-0.5">Quiz</span>
        </a>
        <a data-nav="etoiles" class="flex flex-col items-center justify-center text-on-surface-variant px-space-md py-space-sm min-h-[56px] min-w-[56px] hover:bg-surface-container active:translate-y-0.5 transition-all duration-150 rounded-xl" href="#/p/${h(l.profile_id)}">
          <span class="material-symbols-outlined text-2xl">star</span><span class="font-label-sm text-label-sm mt-0.5">Étoiles</span>
        </a>
      </nav>`;
    } else {
      const badgeCls = [
        "bg-tertiary-container text-on-tertiary-container border-tertiary",
        "bg-primary-container text-on-primary-container border-primary",
        "bg-primary-fixed text-on-primary-fixed border-primary",
        "bg-secondary-fixed text-on-secondary-fixed border-secondary"
      ];
      app.innerHTML = `
      <div class="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div class="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-surface-container-high opacity-40 blur-3xl"></div>
        <div class="absolute top-1/3 -right-20 w-64 h-64 rounded-full bg-secondary-container opacity-15 blur-3xl"></div>
        <div class="absolute bottom-24 left-10 w-48 h-48 rounded-full bg-primary-container opacity-10 blur-3xl"></div>
        <span class="absolute top-20 left-8 w-2 h-2 rounded-full bg-primary-container star-twinkle"></span>
        <span class="absolute top-36 right-12 w-1.5 h-1.5 rounded-full bg-secondary star-twinkle" style="animation-delay: 0.8s;"></span>
        <span class="absolute top-64 left-1/4 w-1.5 h-1.5 rounded-full bg-primary star-twinkle" style="animation-delay: 1.5s;"></span>
        <span class="absolute bottom-44 right-10 w-2 h-2 rounded-full bg-primary-container star-twinkle" style="animation-delay: 2.1s;"></span>
        <span class="absolute bottom-60 left-12 w-1.5 h-1.5 rounded-full bg-tertiary-fixed star-twinkle" style="animation-delay: 1.1s;"></span>
        <div class="absolute top-28 right-6 w-10 h-10 rounded-full bg-surface-container-highest opacity-60 border-2 border-secondary/30"></div>
      </div>
      <header class="sticky top-0 z-40 w-full bg-surface-container rounded-b-lg shadow-md">
        <div class="flex justify-between items-center w-full px-margin py-space-sm gap-space-sm">
          <button id="back" aria-label="Quitter le quiz" class="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-high hover:bg-surface-bright text-primary flex items-center justify-center border-2 border-outline-variant sticker-shadow transition-all duration-150 shrink-0" type="button">
            <span class="material-symbols-outlined text-2xl">arrow_back</span>
          </button>
          <div class="flex-1 max-w-xs bg-surface-container-lowest rounded-full p-1.5 border-2 border-primary-container/60 flex items-center gap-space-xs shadow-inner">
            <div class="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 glow-star">
              <span class="material-symbols-outlined text-2xl" style="font-variation-settings: 'FILL' 1;">star</span>
            </div>
            <div class="flex-1 pr-3">
              <div class="flex justify-between items-center mb-1">
                <span class="font-label-md text-label-md text-primary">${starsVal} étoile${starsVal > 1 ? "s" : ""}</span>
              </div>
              <div class="w-full h-2.5 bg-surface-container-high rounded-full overflow-hidden">
                <div class="h-full bg-primary-container rounded-full" style="width:${pctDone}%"></div>
              </div>
            </div>
          </div>
          <button id="theme-btn" aria-label="Choisir le thème" class="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-surface-container-high hover:bg-surface-bright text-on-surface-variant hover:text-on-surface flex items-center justify-center border-2 border-outline-variant sticker-shadow transition-all duration-150 shrink-0" type="button">
            <span class="material-symbols-outlined text-2xl">settings</span>
          </button>
        </div>
      </header>
      <main class="relative z-10 flex-1 w-full max-w-2xl mx-auto px-margin pt-space-md pb-32 flex flex-col gap-space-lg">
        <section aria-label="Progression du quiz" class="flex items-center justify-center gap-space-sm bg-surface-container/80 rounded-full py-space-sm px-space-lg border-2 border-surface-container-highest self-center shadow-md">
          ${Array.from({ length: totalQ }, (_, k) => k <= n
            ? `<span class="material-symbols-outlined text-3xl text-primary-container glow-star" style="font-variation-settings: 'FILL' 1;">star</span>`
            : `<span class="material-symbols-outlined text-3xl text-on-surface-variant/50">star</span>`).join("")}
        </section>
        <section class="bg-surface-container rounded-lg p-space-lg border-4 border-primary/80 sticker-shadow flex flex-col sm:flex-row items-center gap-space-md text-center sm:text-left">
          <div class="w-24 h-24 rounded-full bg-surface-container-high border-4 border-secondary overflow-hidden shrink-0 shadow-lg">
            <img class="w-full h-full object-cover" alt="" src="assets/img11.jpg"/>
          </div>
          <div class="flex-1">
            <span class="inline-block bg-secondary-container text-on-secondary-container font-label-md text-label-md px-space-sm py-1 rounded-full mb-space-xs">Question ${n + 1} sur ${totalQ}</span>
            <h1 class="font-display-lg text-display-lg text-primary">${h(q.question)}</h1>
          </div>
        </section>
        <section aria-label="Choix de réponses" class="grid ${shortOpts ? "grid-cols-2" : "grid-cols-1"} gap-space-md">
          ${q.options.map((o, i) => {
            const isGood = isAnswered && i === q.correct;
            const isBad = isAnswered && answered === i && i !== q.correct;
            const tileCls = isGood
              ? "good bg-secondary-container border-4 border-secondary glow-correct"
              : isBad
              ? "bad bg-error-container border-4 border-error sticker-shadow"
              : `bg-surface-container-high hover:bg-surface-bright border-4 border-primary/70 sticker-shadow ${isAnswered ? "opacity-60" : ""}`;
            const keyCls = isGood ? "bg-primary-container text-on-primary-container border-primary" : isBad ? "bg-error text-on-error border-error-container" : badgeCls[i % badgeCls.length];
            const txtCls = isGood ? "text-on-secondary-container" : isBad ? "text-on-error-container" : "text-on-surface";
            return `<button class="opt quiz-tile relative group rounded-lg p-space-md flex ${shortOpts ? "flex-col items-center justify-center min-h-[136px]" : "flex-row items-center justify-start text-left min-h-[76px]"} gap-space-sm transition-all duration-150 ${tileCls}" data-i="${i}" ${isAnswered ? "disabled" : ""} type="button">
              <span class="opt-mark">${isGood ? `<span class="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center border-2 border-primary shadow-md"><span class="material-symbols-outlined text-2xl" style="font-variation-settings: 'FILL' 1;">check_circle</span></span>` : isBad ? `<span class="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-error text-on-error flex items-center justify-center border-2 border-error-container shadow-md"><span class="material-symbols-outlined text-2xl" style="font-variation-settings: 'FILL' 1;">cancel</span></span>` : ""}</span>
              <span class="w-11 h-11 rounded-full ${keyCls} font-label-lg text-label-lg flex items-center justify-center border-2 shrink-0">${letters[i] || i + 1}</span>
              <span class="${shortOpts ? "font-display-lg text-display-lg" : "font-headline-sm text-headline-sm flex-1"} ${txtCls}">${h(o)}</span>
            </button>`;
          }).join("")}
        </section>
        <div id="fb" aria-live="polite" class="space-y-4">
          ${isAnswered ? `<div class="bg-surface-container rounded-lg p-4 border-4 ${wasGood ? "border-secondary glow-secondary" : "border-error"} sticker-shadow">
            <div class="flex items-center gap-2 font-headline-sm text-headline-sm ${wasGood ? "text-secondary" : "text-error"} mb-1">
              ${ms(wasGood ? "check_circle" : "info", "text-[22px]", true)}
              <span>${wasGood ? "Bravo, bonne réponse !" : "Pas tout à fait, regardons ensemble"}</span>
            </div>
            <p class="font-body-md text-body-md text-on-surface">${h(q.explication)}</p>
          </div>
          <button id="nx" class="${u.btnSun} w-full" type="button">
            <span>${n < totalQ - 1 ? "Question suivante" : "Voir ma récompense !"}</span>
            <span class="material-symbols-outlined">arrow_forward</span>
          </button>` : ""}
        </div>
      </main>
      <nav aria-label="Navigation principale" class="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-gutter py-space-sm bg-surface-container rounded-t-lg shadow-lg">
        <a data-nav="lecons" class="flex flex-col items-center justify-center text-on-surface-variant px-space-md py-space-xs min-w-[56px] min-h-[56px] hover:bg-surface-container-high hover:text-on-surface rounded-full transition-all duration-150" href="#/p/${h(l.profile_id)}">
          <span class="material-symbols-outlined text-2xl">menu_book</span><span class="font-label-sm text-label-sm">Leçons</span>
        </a>
        <a data-nav="ecouter" class="flex flex-col items-center justify-center text-on-surface-variant px-space-md py-space-xs min-w-[56px] min-h-[56px] hover:bg-surface-container-high hover:text-on-surface rounded-full transition-all duration-150" href="#/l/${h(lid)}">
          <span class="material-symbols-outlined text-2xl">headphones</span><span class="font-label-sm text-label-sm">Écouter</span>
        </a>
        <a data-nav="quiz" aria-current="page" class="flex flex-col items-center justify-center bg-primary-container text-on-primary-container rounded-full px-space-md py-space-xs min-w-[56px] min-h-[56px] transition-all duration-150" href="#/quiz/${h(lid)}">
          <span class="material-symbols-outlined text-2xl" style="font-variation-settings: 'FILL' 1;">quiz</span><span class="font-label-sm text-label-sm">Quiz</span>
        </a>
        <a data-nav="etoiles" class="flex flex-col items-center justify-center text-on-surface-variant px-space-md py-space-xs min-w-[56px] min-h-[56px] hover:bg-surface-container-high hover:text-on-surface rounded-full transition-all duration-150" href="#/p/${h(l.profile_id)}">
          <span class="material-symbols-outlined text-2xl">star</span><span class="font-label-sm text-label-sm">Étoiles</span>
        </a>
      </nav>`;
    }

    $("#back").onclick = () => (location.hash = "#/l/" + lid);
    $("#theme-btn").onclick = openThemePicker;
    wireBottomNav({ pid: l.profile_id, lessonId: lid });
    app.querySelectorAll(".opt").forEach((b) => (b.onclick = () => {
      if (answered !== null) return;
      const i = +b.dataset.i;
      answered = i;
      if (i === q.correct) score++;
      show();
      $("#fb")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }));
    const nx = $("#nx");
    if (nx) {
      nx.onclick = () => {
        answered = null;
        if (++n < totalQ) show();
        else end();
      };
    }
  };

  const end = async () => {
    let r = null;
    try { r = await rpc("cartable_review_record", { k: K, p_lesson: lid, p_score: score, p_total: 5 }); } catch {}
    if (r?.status === "acquis" && l?.profile_id) delete starsCache[l.profile_id];

    const renderEnd = () => {
      const u = ui();
      setBodyMode("default");
      const circ = 2 * Math.PI * 56;
      const offset = (circ * (1 - score / 5)).toFixed(1);
      const trophy = score >= 4 ? "🏆" : score === 3 ? "🌟" : "⭐";
      const title = score >= 4 ? "Bravo champion !" : score === 3 ? "Super travail !" : "Bien essayé, continue !";
      app.innerHTML = `${u.backdrop}
        <header class="${u.header}">
          <button type="button" class="${u.iconBtn}" id="back" aria-label="Retour à la leçon">${ms("arrow_back", "text-[26px]")}</button>
          <span class="font-headline-md text-headline-md text-primary">Résultat</span>
          <button type="button" class="${u.iconBtn}" id="theme-btn" aria-label="Choisir le thème">${ms("settings", "text-[26px]")}</button>
        </header>
        <main class="relative z-10 flex-1 w-full max-w-md mx-auto px-margin py-space-lg flex flex-col justify-center gap-5">
          <h1 class="font-headline-lg text-headline-lg text-primary text-center">${title}</h1>
          <div class="relative">
            <div class="${u.card} relative overflow-hidden text-center flex flex-col items-center gap-4 py-7">
              ${score >= 3 ? confettiHtml() : ""}
              <div class="w-28 h-28 rounded-full bg-tertiary-fixed flex items-center justify-center text-6xl shadow-md" aria-hidden="true">${trophy}</div>
              <div class="flex justify-center gap-2 text-3xl" aria-label="${score} étoiles sur 5">${[0, 1, 2, 3, 4].map((k) => `<span class="${k < score ? "" : "opacity-25"}" aria-hidden="true">⭐</span>`).join("")}</div>
              <div class="relative w-36 h-36 flex items-center justify-center">
                <svg class="w-36 h-36 -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
                  <circle class="stroke-surface-container-high" cx="70" cy="70" r="56" fill="none" stroke-width="12"/>
                  <circle class="${score >= 4 ? "stroke-secondary" : "stroke-primary-container"}" cx="70" cy="70" r="56" fill="none" stroke-width="12" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset}"/>
                </svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
                  <strong class="font-headline-lg text-headline-lg text-on-surface">${score}</strong>
                  <span class="font-label-sm text-label-sm text-on-surface-variant">sur 5</span>
                </div>
              </div>
              ${r ? (r.status === "acquis" ? `<div class="${u.pillDone} px-4 py-2">${ms("check_circle", "text-[20px]", true)}<span>Leçon acquise ! ⭐</span></div>`
                : `<p class="font-body-md text-body-md text-on-surface-variant">${score >= 4 ? "Encore une belle révision et elle sera acquise !" : "On la revoit bientôt ensemble, tu vas y arriver !"}</p>`) : ""}
            </div>
          </div>
          <div class="flex gap-3">
            <button type="button" class="${u.btnSun} flex-1" id="again">Rejouer</button>
            <button type="button" class="${u.btnSec} flex-1" id="bk">Retour à la leçon</button>
          </div>
        </main>`;
      $("#back").onclick = () => (location.hash = "#/l/" + lid);
      $("#theme-btn").onclick = openThemePicker;
      $("#again").onclick = () => quiz(lid);
      $("#bk").onclick = () => (location.hash = "#/l/" + lid);
      if (l?.profile_id) showProgress(l.profile_id);
    };
    activeRerender = renderEnd;
    renderEnd();
  };
  show();
}

// =========================================================================
// 5. ESPACE PARENT (parent) — sobre, mêmes tokens du thème actif
// =========================================================================
async function parent() {
  if (!isParent()) return (location.hash = "#/");
  const [ps, inv, dash] = await Promise.all([rpc("cartable_profiles_list", { k: K }), rpc("cartable_invites_list", P()), rpc("cartable_dashboard", P())]);
  dash.forEach((d) => { starsCache[d.profile_id] = { done: Math.max(0, (d.lessons || 0) - (d.to_review || 0)), todo: d.to_review || 0 }; });

  const renderParent = () => {
    const u = ui();
    setBodyMode("parent");
    const now = Date.now();
    const stPill = { active: u.pillDone, utilisée: u.pillNeutral, expirée: u.pillTodo, révoquée: u.pillBad };
    const colorById = Object.fromEntries(ps.map((p) => [p.id, p.color]));
    const isDark = getTheme() === "espace";
    const pCard = isDark
      ? "bg-surface-container rounded-xl border border-outline-variant/80 p-4 shadow-sm"
      : "bg-surface-container-lowest rounded-xl border border-outline-variant/60 p-4 shadow-sm";
    const pBtn = isDark
      ? "min-h-[48px] px-4 rounded-xl bg-surface-container-high border border-outline-variant text-on-surface font-label-md text-label-md hover:bg-surface-bright inline-flex items-center justify-center gap-2 transition-colors"
      : "min-h-[48px] px-4 rounded-xl bg-surface-container-lowest border border-outline-variant text-on-surface font-label-md text-label-md hover:bg-surface-container inline-flex items-center justify-center gap-2 transition-colors";
    const pPri = isDark
      ? "min-h-[48px] px-5 rounded-xl bg-primary-container text-on-primary-fixed font-label-md text-label-md hover:opacity-95 inline-flex items-center justify-center gap-2 transition-opacity"
      : "min-h-[48px] px-5 rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:opacity-95 inline-flex items-center justify-center gap-2 transition-opacity";
    const pIcon = isDark
      ? "w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-surface-container-high border border-outline-variant text-on-surface flex items-center justify-center hover:bg-surface-bright transition-colors shrink-0"
      : "w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-surface-container-low border border-outline-variant/60 text-on-surface flex items-center justify-center hover:bg-surface-container transition-colors shrink-0";

    app.innerHTML = `
      <header class="sticky top-0 z-40 w-full bg-surface-container-low/95 backdrop-blur-md border-b border-outline-variant/50 px-4 sm:px-margin py-3 flex justify-between items-center gap-2">
        <div class="flex items-center gap-2.5 min-w-0">
          <button type="button" class="${pIcon}" id="back" aria-label="Retour à l'accueil">${ms("arrow_back", "text-[22px]")}</button>
          <h1 class="font-headline-sm sm:font-headline-md text-headline-sm sm:text-headline-md text-on-surface truncate">Espace parent</h1>
        </div>
        <button type="button" class="${pBtn} px-3.5 shrink-0" id="lock">${ms("lock", "text-[20px]")}<span>Verrouiller</span></button>
      </header>
      <main class="flex-1 w-full max-w-2xl mx-auto px-margin py-space-lg space-y-6">
        ${dash.length ? `<section class="space-y-3">
          <h2 class="font-headline-sm text-headline-sm text-primary">Avancement</h2>
          ${dash.map((d) => {
            const done = Math.max(0, (d.lessons || 0) - (d.to_review || 0));
            const ratio = d.lessons ? done / d.lessons : 0;
            const pct = Math.round(ratio * 100);
            const barColor = colorById[d.profile_id] || "";
            return `<div class="${pCard} cursor-pointer hover:border-primary/60 transition-colors" data-go="${h(d.profile_id)}" tabindex="0" role="button">
              <div class="flex items-center justify-between gap-3 mb-2">
                <span class="flex items-center gap-2 font-headline-sm text-headline-sm text-on-surface"><span class="text-2xl" aria-hidden="true">${h(d.emoji)}</span><span>${h(d.name)}</span></span>
                ${d.due_today ? `<span class="${u.pillTodo} tabular-nums">${d.due_today} à réviser</span>` : ms("chevron_right", "text-on-surface-variant")}
              </div>
              <div class="flex justify-between items-baseline text-sm mb-1.5 tabular-nums">
                <span class="font-body-md text-body-md text-on-surface-variant">${done} / ${d.lessons} acquise${done > 1 ? "s" : ""}</span>
                <span class="font-label-md text-label-md text-on-surface">${pct}&nbsp;%</span>
              </div>
              <div class="h-2.5 rounded-full bg-surface-container-high overflow-hidden mb-3" aria-hidden="true">
                <div class="h-full rounded-full transition-all" style="width:${pct}%;background:${barColor ? h(barColor) : "currentColor"}"></div>
              </div>
              <div class="space-y-0.5 font-label-md text-label-md text-on-surface-variant tabular-nums">
                <div>${d.lessons} leçon${d.lessons > 1 ? "s" : ""} · ${d.to_review} à revoir · <b class="text-on-surface">${d.due_today} à réviser aujourd'hui</b></div>
                <div>${d.last_quiz_at ? `Dernier quiz : ${h(fdate(d.last_quiz_at.slice(0, 10)))} · moyenne ${d.avg_pct}&nbsp;%` : "Aucun quiz effectué"}</div>
              </div>
            </div>`;
          }).join("")}
        </section>` : ""}
        <section class="space-y-3">
          <h2 class="font-headline-sm text-headline-sm text-primary">Profils</h2>
          ${ps.map((p) => `<div class="${pCard} flex items-center gap-3">
            <span class="w-11 h-11 rounded-full flex items-center justify-center text-2xl shrink-0 shadow-sm" style="background:${h(p.color)}" aria-hidden="true">${h(p.emoji)}</span>
            <b class="flex-1 font-headline-sm text-headline-sm text-on-surface truncate">${h(p.name)}</b>
            <button type="button" class="${pIcon}" data-e="${h(p.id)}" aria-label="Modifier ${h(p.name)}">${ms("edit", "text-[20px]")}</button>
            <button type="button" class="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full text-error hover:bg-error-container/50 flex items-center justify-center transition-colors shrink-0" data-d="${h(p.id)}" aria-label="Supprimer ${h(p.name)}">${ms("delete", "text-[20px]")}</button>
          </div>`).join("")}
          <button type="button" class="${pBtn}" id="np">${ms("add", "text-[20px]")}<span>Nouveau profil</span></button>
        </section>
        <section class="space-y-3">
          <h2 class="font-headline-sm text-headline-sm text-primary">Inviter un appareil</h2>
          <div class="${pCard} space-y-3">
            <p class="font-body-md text-body-md text-on-surface-variant">Lien à usage unique, valable 7 jours : l'appareil qui l'ouvre accède au cartable 30 jours.</p>
            <div class="flex flex-wrap gap-2">
              <label class="sr-only" for="il">Nom de l'appareil ou de la personne</label>
              <input class="${u.input} flex-1 min-w-[200px]" id="il" placeholder="Pour qui ? (ex : tablette, mamie)">
              <button type="button" class="${pPri}" id="mk">Créer le lien</button>
            </div>
          </div>
          <div id="link"></div>
          ${inv.map((i) => {
            const st = i.revoked_at ? "révoquée" : i.used_at ? "utilisée" : new Date(i.expires_at) < now ? "expirée" : "active";
            return `<div class="${pCard} flex items-center justify-between gap-3">
              <div class="flex items-center gap-2 flex-wrap min-w-0"><b class="font-label-lg text-label-lg text-on-surface">${h(i.label || "Appareil invité")}</b><span class="${stPill[st]}">${st}</span></div>
              ${st === "active" ? `<button type="button" class="min-h-[48px] px-4 rounded-xl border border-error text-error font-label-md text-label-md hover:bg-error-container/40 shrink-0" data-r="${h(i.id)}">Révoquer</button>` : ""}
            </div>`;
          }).join("")}
        </section>
        <section class="space-y-3">
          <h2 class="font-headline-sm text-headline-sm text-primary">Données</h2>
          <button type="button" class="${pBtn}" id="ex">${ms("download", "text-[20px]")}<span>Exporter tout (JSON)</span></button>
        </section>
      </main>`;

    $("#back").onclick = () => (location.hash = "#/");
    $("#lock").onclick = logoutParent;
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
      $("#link").innerHTML = `<div class="bg-primary-fixed text-on-primary-fixed rounded-xl p-4 space-y-2.5"><div class="font-label-md text-label-md">Copie et envoie ce lien (il ne s'affichera qu'une fois) :</div>
        <input class="${u.input}" readonly value="${h(url)}" aria-label="Lien d'invitation" onfocus="this.select()">
        <button type="button" class="${pPri}" id="cp">${ms("content_copy", "text-[20px]")}<span>Copier le lien</span></button></div>`;
      $("#cp").onclick = () => navigator.clipboard?.writeText(url).then(() => toast("Lien copié", true));
    });
    $("#ex").onclick = () => guarded(async () => {
      const d = await rpc("cartable_export", P()); const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: "application/json" })); a.download = "cartable-export.json"; a.click();
    });
  };
  activeRerender = renderParent;
  renderParent();
}

function profForm(p) {
  const u = ui();
  let emoji = p?.emoji || EMOJIS[0], color = p?.color || COLORS[0];
  dialog(`<h2 class="font-headline-md text-headline-md text-on-surface mb-4">${p ? "Modifier le profil" : "Nouveau profil"}</h2>
    <label class="block font-label-md text-label-md text-on-surface-variant mb-1.5" for="n">Prénom</label>
    <input class="${u.input}" id="n" maxlength="40" value="${h(p?.name || "")}">
    <label class="block font-label-md text-label-md text-on-surface-variant mt-4 mb-1.5">Emoji</label>
    <div class="flex flex-wrap gap-2" id="em">${EMOJIS.map((e) => `<button type="button" class="w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl bg-surface-container-low border-2 border-outline-variant text-2xl flex items-center justify-center transition-all" data-e="${e}" aria-label="Emoji ${e}">${e}</button>`).join("")}</div>
    <label class="block font-label-md text-label-md text-on-surface-variant mt-4 mb-1.5">Couleur</label>
    <div class="flex flex-wrap gap-2" id="co">${COLORS.map((c, idx) => `<button type="button" class="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full border-2 border-transparent transition-all" data-c="${c}" style="background:${c}" aria-label="Couleur ${idx + 1}"></button>`).join("")}</div>
    <div class="text-error font-label-md text-label-md mt-2" id="e" role="alert"></div>
    <div class="flex gap-3 mt-4"><button type="button" class="${u.btnSec}" id="no">Annuler</button><button type="button" class="${u.btnPri} flex-1" id="ok">Enregistrer</button></div>`, (d) => {
    const mark = () => {
      d.querySelectorAll("[data-e]").forEach((b) => {
        const on = b.dataset.e === emoji;
        b.classList.toggle("on", on);
        b.classList.toggle("border-primary", on);
        b.classList.toggle("bg-primary-fixed", on);
        b.setAttribute("aria-pressed", on);
      });
      d.querySelectorAll("[data-c]").forEach((b) => {
        const on = b.dataset.c === color;
        b.classList.toggle("on", on);
        b.classList.toggle("ring-4", on);
        b.classList.toggle("ring-primary", on);
        b.setAttribute("aria-pressed", on);
      });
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
