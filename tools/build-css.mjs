import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const twDir = resolve(here, "tw");
const twBin = resolve(twDir, "node_modules/.bin", process.platform === "win32" ? "tailwindcss.cmd" : "tailwindcss");

const FALLBACKS = {
  "Quicksand": ["ui-rounded", "SF Pro Rounded", "Arial Rounded MT Bold", "system-ui", "sans-serif"],
  "Rubik": ["ui-rounded", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
  "Nunito Sans": ["system-ui", "-apple-system", "Segoe UI", "sans-serif"]
};

const themes = ["village", "foret", "papier", "espace"];

for (const theme of themes) {
  const htmlPath = resolve(root, "docs/stitch/html", `${theme}_home.html`);
  const html = readFileSync(htmlPath, "utf8");
  const match = html.match(/tailwind\.config\s*=\s*(\{[\s\S]*?\})\s*<\/script>/);
  if (!match) throw new Error(`tailwind.config introuvable dans ${htmlPath}`);

  const cfg = new Function(`return (${match[1]})`)();
  if (cfg.theme?.extend?.fontFamily) {
    for (const [key, fonts] of Object.entries(cfg.theme.extend.fontFamily)) {
      const list = Array.isArray(fonts) ? fonts : [fonts];
      const primary = list[0];
      const extra = FALLBACKS[primary] || ["system-ui", "sans-serif"];
      cfg.theme.extend.fontFamily[key] = [...list, ...extra.filter((f) => !list.includes(f))];
    }
  }

  const configSource = `// Généré depuis docs/stitch/html/${theme}_home.html par tools/build-css.mjs
module.exports = {
  darkMode: ${JSON.stringify(cfg.darkMode || "class")},
  content: ["../../index.html", "../../app.js"],
  theme: ${JSON.stringify(cfg.theme, null, 2)},
  plugins: [
    require("@tailwindcss/forms"),
    require("@tailwindcss/container-queries")
  ]
};
`;

  const cfgPath = resolve(twDir, `tailwind.${theme}.config.js`);
  const inputPath = resolve(twDir, `input-${theme}.css`);
  const outPath = resolve(root, `theme-${theme}.css`);
  writeFileSync(cfgPath, configSource, "utf8");

  if (process.platform === "win32") {
    execFileSync(process.env.ComSpec || "cmd.exe", ["/c", twBin, "-c", cfgPath, "-i", inputPath, "-o", outPath, "--minify"], {
      cwd: twDir,
      stdio: "inherit"
    });
  } else {
    execFileSync(twBin, ["-c", cfgPath, "-i", inputPath, "-o", outPath, "--minify"], {
      cwd: twDir,
      stdio: "inherit"
    });
  }
  console.log(`Built theme-${theme}.css`);
}
