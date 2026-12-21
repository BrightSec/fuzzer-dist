// Docs site generator: splits README.md into pages by heading, renders with marked,
// writes plain static HTML for GitHub Pages.
// Usage: node build.mjs <fuzzer-dist checkout> <out dir> <releases.json> [latest.json]
//   releases.json: gh release list --json tagName,publishedAt,isLatest
//   latest.json:   gh release view --json tagName,publishedAt (optional; else the isLatest entry)
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync } from "node:fs";
import { join } from "node:path";
import { Marked } from "marked";

const [src, out, relFile, latestFile] = process.argv.slice(2);
if (!src || !out || !relFile) {
  console.error("usage: node build.mjs <checkout> <out> <releases.json> [latest.json]");
  process.exit(2);
}
const md = readFileSync(join(src, "README.md"), "utf8");
const releases = JSON.parse(readFileSync(relFile, "utf8"))
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
const latest = latestFile && existsSync(latestFile)
  ? JSON.parse(readFileSync(latestFile, "utf8"))
  : releases.find((r) => r.isLatest) || releases[0];
if (!latest) { console.error("no release found"); process.exit(1); }
const REPO = "https://github.com/BrightSec/fuzzer-dist";
const DL = `${REPO}/releases/latest/download`;

// Page map: README heading -> page id. Headings not listed follow the heading above them.
const PAGES = [
  ["index", "Home", null],
  ["quick-start", "Quick start", null],
  ["install", "Install", null],
  ["settings", "Settings", "Using EVE"],
  ["runs", "Start a run and repos", "Using EVE"],
  ["follow", "Follow a run", "Using EVE"],
  ["findings", "Findings and labels", "Using EVE"],
  ["lab", "The Lab", "Using EVE"],
  ["sast", "Validate SAST results", "Using EVE"],
  ["housekeeping", "Updates and housekeeping", "Using EVE"],
  ["network", "Network and registries", null],
  ["remote", "Remote access and tokens", null],
  ["troubleshooting", "Troubleshooting", null],
  ["cli", "Fuzzer CLI", null],
  ["releases", "Release notes", null],
];
const MAP = {
  "First run": "quick-start", "Contents": null,
  "1. Before you start": "install", "Network requirements": "network",
  "2. Download": "install", "3. Install": "install",
  "4. Open the workspace": "quick-start", "5. Connect your accounts": "quick-start",
  "Bright & AI": "quick-start", "Runs": "settings", "Network": "network", "Lab": "settings",
  "The System check": "quick-start",
  "6. Start a run": "runs", "7. Follow a run and read the results": "follow",
  "Read a finding": "findings", "Labels": "findings",
  "Deserialization and expression-injection findings": "findings", "The Lab": "lab",
  "8. Validate SAST results (optional)": "sast",
  "9. Updates, remote access and housekeeping": "housekeeping",
  "The API": "remote", "Use it from another computer": "remote",
  "Where things are kept": "housekeeping", "Uninstall": "install",
  "10. Troubleshooting": "troubleshooting", "The fuzzer CLI on its own": "cli",
};

// GitHub's heading slug: lower case, drop everything but letters, digits, spaces, '-' and '_',
// spaces to '-', and a '-N' suffix for repeats, so README#anchor links map 1:1.
const seen = Object.create(null);
const ghSlug = (t) => {
  const base = t.toLowerCase().replace(/<[^>]+>/g, "").replace(/[`*]/g, "")
    .replace(/[^\p{L}\p{N}\-_ ]/gu, "").replace(/ /g, "-");
  const n = seen[base] = (seen[base] ?? -1) + 1;
  return n ? `${base}-${n}` : base;
};

// Split README into sections at ## to #### headings (outside code fences).
const sections = []; let cur = { heading: null, level: 0, page: "index", body: [] }; let fence = false;
let lastPage = "index"; const parentPage = {};
for (const l of md.split("\n")) {
  if (/^\s*```/.test(l)) fence = !fence;
  const m = !fence && /^(#{2,4}) (.+)$/.exec(l);
  if (m) {
    sections.push(cur);
    const level = m[1].length, text = m[2].trim();
    const page = Object.hasOwn(MAP, text) ? MAP[text] : (level === 2 ? lastPage : parentPage[level - 1] ?? lastPage);
    parentPage[level] = page; if (page) lastPage = page;
    cur = { heading: text, level, page, body: [], id: ghSlug(text) };
  } else cur.body.push(l);
}
sections.push(cur);
const pageOf = Object.fromEntries(sections.filter((s) => s.id && s.page).map((s) => [s.id, s.page]));
pageOf.contents = "index"; // README#contents: the left nav replaces that list
const unmapped = Object.keys(MAP).filter((h) => !sections.some((s) => s.heading === h));
if (unmapped.length) { console.error(`page map names headings the README lacks: ${unmapped.join(", ")}`); process.exit(1); }

// Headings take the ids computed above, in order, so repeats keep GitHub's -N suffix.
let ids = [];
const marked = new Marked({ gfm: true });
marked.use({ renderer: {
  heading({ tokens, depth }) {
    const id = ids.shift();
    if (!id) throw new Error(`heading outside the page map: ${tokens.map((t) => t.raw).join("")}`);
    const shown = this.parser.parseInline(tokens).replace(/^\d+\. /, "");
    return `<h${depth} id="${id}"><a class="anchor" href="#${id}">${shown}</a></h${depth}>\n`;
  },
} });
const href = (id) => `${pageOf[id]}.html#${id}`;
const broken = [];
const fixLinks = (h) => h
  .replace(/href="(?:README\.md)?#([^"]+)"/g, (a, id) => {
    if (pageOf[id]) return `href="${href(id)}"`;
    broken.push(id); return a;
  })
  .replace(/src="docs\/images\//g, 'src="images/')
  .replace(/<blockquote>\s*<p>\[!(NOTE|IMPORTANT|WARNING|TIP|CAUTION)\]\s*/g, (_, k) => `<blockquote class="callout ${k.toLowerCase()}"><p><b class="ck">${k[0] + k.slice(1).toLowerCase()}</b> `);
const plain = (s) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
  .replace(/<[^>]+>/g, " ").replace(/^\s*>/gm, " ").replace(/```\w*/g, " ").replace(/[`*|#]+/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
  .replace(/\s+/g, " ").trim();

const OS = [
  { k: "linux-x64", label: "Linux", arch: "x64", asset: "workspace-linux-x64", sum: "sha256sum -c" },
  { k: "linux-arm64", label: "Linux", arch: "arm64", asset: "workspace-linux-arm64", sum: "sha256sum -c" },
  { k: "darwin-arm64", label: "macOS", arch: "Apple Silicon", asset: "workspace-darwin-arm64", sum: "shasum -a 256 -c" },
  { k: "darwin-x64", label: "macOS", arch: "Intel", asset: "workspace-darwin-x64", sum: "shasum -a 256 -c" },
  { k: "windows", label: "Windows", arch: "WSL 2", asset: "install-eve.ps1", ps: true },
];
const cmdFor = (o) => o.ps ? `irm ${DL}/install-eve.ps1 | iex`
  : `curl -fLO ${DL}/${o.asset} \\\n     -O ${DL}/${o.asset}.sha256 \\\n  && ${o.sum} ${o.asset}.sha256 \\\n  && chmod +x ${o.asset} && ./${o.asset} --install`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const day = (t) => new Date(t).toISOString().slice(0, 10);
const tagUrl = (t) => `${REPO}/releases/tag/${encodeURIComponent(t)}`;

function homeHtml(rest) {
  const cards = OS.map((o) => `
  <div class="dl" data-os="${o.k}">
    <div class="dl-head"><span class="dl-os">${o.label}</span><span class="dl-arch">${o.arch}</span><span class="dl-you">Your system</span></div>
    <div class="dl-btns"><a class="btn primary" href="${DL}/${o.asset}">${o.ps ? "Installer" : "Download"}</a>
      <a class="btn ghost" href="${DL}/${o.asset}.sha256">SHA-256</a></div>
    ${o.k.startsWith("darwin") ? `<div class="dl-note">Downloaded in a browser? Run <code>xattr -d com.apple.quarantine ${o.asset}</code> first (see <a href="install.html#on-macos">Install &gt; On macOS</a>)</div>` : ""}
    <div class="dl-cmd-label">${o.ps ? "Or run in PowerShell (Docker Desktop running)" : "Or install from a terminal"}</div>
    <pre class="cmd"><code>${esc(cmdFor(o))}</code></pre>
    <div class="dl-file">${o.asset}</div>
    <button type="button" class="dl-pick">Show install command</button>
  </div>`).join("");
  return `
<section class="hero">
  <h1>EVE <span class="dim">Evolutionary Exploiter</span></h1>
  <p class="lede">Bright's AI fuzzing workspace. Drop in your source code, and EVE finds the functions that handle untrusted input, builds harnesses for them, fuzzes them, and reports the bugs it reproduced, each with a ready-to-run proof, and marks any that a replay could not confirm.</p>
  <p class="rel">Latest release <a href="${tagUrl(latest.tagName)}"><b>${esc(latest.tagName)}</b></a> <span class="dim">published ${day(latest.publishedAt)}</span> <a class="dim" href="releases.html">All releases</a></p>
</section>
<section class="dls" id="downloads">${cards}</section>
<section class="next">
  <a href="quick-start.html"><b>Quick start</b><span>From install to your first finding in about five minutes.</span></a>
  <a href="install.html"><b>Install</b><span>Requirements, per-OS steps, the background service, uninstall.</span></a>
  <a href="findings.html"><b>Read a finding</b><span>The six-panel summary, the attack path and the labels.</span></a>
</section>
<figure class="shot"><img src="images/dashboard.png" alt="The EVE dashboard with sample data"><figcaption>The Dashboard, with sample data from public targets.</figcaption></figure>
${rest}`;
}

const pageSecs = (id) => sections.filter((s) => s.page === id);
const search = [];
function render(id) {
  if (id === "releases") {
    const rows = releases.map((r) => `<tr><td><a href="${tagUrl(r.tagName)}">${esc(r.tagName)}</a>${r.tagName === latest.tagName ? ' <span class="pill">latest</span>' : ""}</td><td>${day(r.publishedAt)}</td><td><a href="${tagUrl(r.tagName)}">Assets and checksums</a></td></tr>`).join("");
    search.push({ p: id, i: "", t: "Release notes", x: releases.map((r) => r.tagName).join(" ") });
    return `<h1>Release notes</h1><p>Built from the GitHub releases list. Each file in a release has a <code>.sha256</code> checksum file.</p><table><thead><tr><th>Version</th><th>Published</th><th>Files</th></tr></thead><tbody>${rows}</tbody></table>`;
  }
  const secs = pageSecs(id);
  const shift = Math.min(...secs.filter((s) => s.heading).map((s) => s.level)) - 2;
  ids = secs.filter((s) => s.heading).map((s) => s.id);
  let mdText = secs.map((s) => (s.heading ? `${"#".repeat(s.level - shift)} ${s.heading}\n` : "") + s.body.join("\n")).join("\n");
  if (id === "index") {
    const cut = mdText.indexOf("This repository hosts");
    if (cut < 0) { console.error("README intro lacks 'This repository hosts'"); process.exit(1); }
    mdText = mdText.slice(cut);
  }
  mdText = mdText.replace(/^---\s*$/gm, "");
  for (const s of secs) {
    const x = plain(s.body.join("\n"));
    if (s.heading) search.push({ p: id, i: s.id, t: s.heading.replace(/^\d+\. /, ""), x });
    else if (x) search.push({ p: id, i: "", t: PAGES.find((p) => p[0] === id)[1], x });
  }
  const html = fixLinks(marked.parse(mdText));
  if (ids.length) { console.error(`${id}: ${ids.length} heading id(s) left unused`); process.exit(1); }
  if (id === "index") return homeHtml(`<h2 id="whats-in-a-release">What each file is</h2>${html}`);
  // A page whose first heading is its title (The Lab, Troubleshooting) shows it once, as the h1 with that id.
  const title = PAGES.find((p) => p[0] === id)[1];
  const dup = new RegExp(`^<h2 id="([^"]+)"><a class="anchor" href="[^"]+">${title}</a></h2>\n`);
  const m = dup.exec(html);
  return m ? `<h1 id="${m[1]}">${title}</h1>${html.slice(m[0].length)}` : `<h1>${title}</h1>${html}`;
}

function nav(active, sec) {
  let html = "", group = null;
  for (const [id, title, g] of PAGES) {
    if (g !== group) { if (group) html += "</div>"; if (g) html += `<div class="nav-group"><div class="nav-gt">${g}</div>`; group = g; }
    html += id === active
      ? `<a class="on" href="${id}.html" aria-current="page">${title}</a>${sec ? `<div class="side-sec" role="group" aria-label="On this page">${sec}</div>` : ""}`
      : `<a class="" href="${id}.html">${title}</a>`;
  }
  return html + (group ? "</div>" : "");
}
function toc(id) {
  const hs = pageSecs(id).filter((s) => s.heading), sh = Math.min(...hs.map((s) => s.level)) - 2;
  return hs.filter((s) => s.level - sh <= 3).map((s) => `<a class="l${s.level - sh}" href="#${s.id}">${esc(s.heading.replace(/^\d+\. /, ""))}</a>`).join("");
}

const here = (f) => new URL(`./${f}`, import.meta.url);
mkdirSync(out, { recursive: true });
cpSync(join(src, "docs/images"), join(out, "images"), { recursive: true });
cpSync(here("site.css"), join(out, "site.css"));
cpSync(here("site.js"), join(out, "site.js"));
const bodies = Object.fromEntries(PAGES.map(([id]) => [id, render(id)]));
if (broken.length) { console.error(`README links to missing anchors: ${[...new Set(broken)].join(", ")}`); process.exit(1); }
// EVE_PAGES lets an old README#anchor link (opened on index.html) land on the page that now holds it.
writeFileSync(join(out, "search.js"), `window.EVE_INDEX=${JSON.stringify(search)};window.EVE_PAGES=${JSON.stringify(pageOf)};`);
writeFileSync(join(out, ".nojekyll"), "");
for (const [id, title] of PAGES) {
  const t = id === "releases" || id === "index" ? "" : toc(id);
  writeFileSync(join(out, `${id}.html`), `<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · EVE docs</title>
<script>(function(){var q=new URLSearchParams(location.search).get("theme"),s=null;try{s=localStorage.getItem("eve-theme")}catch(e){}document.documentElement.dataset.theme=q||s||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark")})()</script>
<link rel="icon" href="data:,"><link rel="stylesheet" href="site.css"></head><body class="p-${id}">
<header class="top"><button id="menu" class="icon menu" type="button" aria-label="Pages" aria-expanded="false" aria-controls="side"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button><a class="brand" href="index.html"><span class="logo">E</span><span class="bt">EVE docs</span></a>
<a class="ver" href="${tagUrl(latest.tagName)}">${esc(latest.tagName)}</a>
<div class="search"><input id="q" type="search" placeholder="Search" aria-label="Search the docs" autocomplete="off"><kbd>/</kbd><div id="qr" class="qr" hidden></div></div>
<button id="theme" class="icon" type="button" aria-label="Switch light or dark"><span class="t-d">Light</span><span class="t-l">Dark</span></button>
<a class="icon" href="${REPO}" aria-label="GitHub">GitHub</a>
<a class="btn primary sm" href="index.html#downloads">Download</a></header>
<div class="scrim" hidden></div>
<div class="wrap"><nav class="side" id="side" aria-label="Pages">${nav(id, t)}</nav>
<main class="doc">${bodies[id]}<footer class="foot">Generated from <a href="${REPO}/blob/main/README.md">README.md</a> for ${esc(latest.tagName)} (${day(latest.publishedAt)}). Screenshots show sample data from public targets.</footer></main>
${t ? `<aside class="toc" aria-label="On this page"><div class="toc-t">On this page</div>${t}</aside>` : ""}</div>
<script defer src="search.js"></script><script defer src="site.js"></script></body></html>`);
}
console.log(`pages=${PAGES.length} sections=${sections.length} index=${search.length} latest=${latest.tagName}`);
