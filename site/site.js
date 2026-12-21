// Theme toggle, copy buttons, detected-OS highlight, old README anchors, client-side search. No dependencies.
(function () {
  var root = document.documentElement;
  // An old README#anchor link opened on the wrong page goes to the page that holds that section.
  var pages = window.EVE_PAGES || {}, h = decodeURIComponent(location.hash.slice(1));
  var page = location.pathname.split("/").pop().replace(/\.html$/, "") || "index";
  if (h && !document.getElementById(h) && Object.prototype.hasOwnProperty.call(pages, h) && pages[h] !== page) {
    location.replace(pages[h] + ".html" + location.search + "#" + encodeURIComponent(h));
    return;
  }
  function saved() { try { return localStorage.getItem("eve-theme"); } catch (e) { return null; } }
  document.getElementById("theme").onclick = function () {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    try { localStorage.setItem("eve-theme", root.dataset.theme); } catch (e) {}
  };
  // With no saved choice, follow the system theme as it changes.
  var mq = matchMedia("(prefers-color-scheme: light)");
  var follow = function () { if (!saved()) root.dataset.theme = mq.matches ? "light" : "dark"; };
  if (mq.addEventListener) mq.addEventListener("change", follow);
  document.querySelectorAll("pre").forEach(function (pre) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "copy"; b.textContent = "Copy";
    b.onclick = function () {
      navigator.clipboard.writeText(pre.querySelector("code").innerText).then(function () {
        b.textContent = "Copied"; b.classList.add("done");
        setTimeout(function () { b.textContent = "Copy"; b.classList.remove("done"); }, 1500);
      });
    };
    pre.appendChild(b);
  });
  // Detected OS: the highlighted card moves first. Arch is a best guess; the other cards stay one click away.
  var q = new URLSearchParams(location.search).get("os");
  var keys = ["linux-x64", "linux-arm64", "darwin-arm64", "darwin-x64", "windows"];
  var ua = navigator.userAgent, os = keys.indexOf(q) >= 0 ? q : null;
  if (!os) os = /Windows/.test(ua) ? "windows" : /Mac/.test(ua) ? "darwin-arm64" : /Linux/.test(ua) ? (/aarch64|arm64/.test(ua) ? "linux-arm64" : "linux-x64") : null;
  var card = os && document.querySelector('.dl[data-os="' + os + '"]');
  function pick(c) {
    var old = document.querySelector(".dl.me"); if (old) old.classList.remove("me");
    c.classList.add("me"); c.parentNode.prepend(c);
  }
  if (card) pick(card);
  document.querySelectorAll(".dl-pick").forEach(function (b) { b.onclick = function () { pick(b.closest(".dl")); }; });
  // Full-text search over headings and section text; the snippet shows the first match.
  var input = document.getElementById("q"), box = document.getElementById("qr"), idx = window.EVE_INDEX || [];
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function snippet(x, terms) {
    var lx = x.toLowerCase(), at = -1;
    for (var i = 0; i < terms.length && at < 0; i++) at = lx.indexOf(terms[i]);
    var from = Math.max(0, at - 40), s = x.slice(from, from + 140);
    return (from ? "…" : "") + esc(s) + (from + 140 < x.length ? "…" : "");
  }
  function run() {
    var terms = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) { box.hidden = true; return; }
    var hits = idx.map(function (e) {
      var t = e.t.toLowerCase(), x = e.x.toLowerCase(), s = 0;
      for (var i = 0; i < terms.length; i++) { if (t.indexOf(terms[i]) >= 0) s += 3; else if (x.indexOf(terms[i]) >= 0) s += 1; else return null; }
      return { e: e, s: s };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 8);
    box.innerHTML = hits.length ? hits.map(function (h) {
      return '<a href="' + h.e.p + ".html" + (h.e.i ? "#" + h.e.i : "") + '"><b>' + esc(h.e.t) + "</b><span>" + snippet(h.e.x, terms) + "</span></a>";
    }).join("") : "<a><span>No match</span></a>";
    box.hidden = false;
  }
  input.addEventListener("input", run);
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && document.activeElement !== input) { e.preventDefault(); input.focus(); }
    if (e.key === "Escape") { box.hidden = true; input.blur(); }
  });
  var pre = new URLSearchParams(location.search).get("q");
  if (pre) { input.value = pre; run(); }
})();
// Mobile nav drawer (<= 760px): menu button, scrim, Esc, focus trap.
(function () {
  var btn = document.getElementById("menu"), side = document.getElementById("side"), scrim = document.querySelector(".scrim");
  if (!btn || !side || !scrim) return;
  var wide = matchMedia("(min-width:761px)");
  function isOpen() { return document.body.classList.contains("nav-open"); }
  function setOpen(open, keepFocus) {
    document.body.classList.toggle("nav-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close pages" : "Pages");
    scrim.hidden = !open;
    if (open) (side.querySelector("a.on") || side.querySelector("a")).focus();
    else if (!keepFocus) btn.focus();
  }
  btn.addEventListener("click", function () { setOpen(!isOpen()); });
  scrim.addEventListener("click", function () { setOpen(false); });
  side.addEventListener("click", function (e) { if (e.target.closest("a") && isOpen()) setOpen(false, true); });
  document.addEventListener("keydown", function (e) {
    if (!isOpen()) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); return; }
    if (e.key !== "Tab") return;
    // Focus trap: the menu button plus every link in the drawer.
    var f = [btn].concat([].slice.call(side.querySelectorAll("a[href]")));
    // Focus moves explicitly: the button sits in the top bar, so the browser's next stop would leave the drawer.
    var i = f.indexOf(document.activeElement), n = f.length;
    e.preventDefault();
    f[i < 0 ? 0 : (i + (e.shiftKey ? n - 1 : 1)) % n].focus();
  }, true);
  (wide.addEventListener ? wide.addEventListener("change", function () { if (wide.matches && isOpen()) setOpen(false, true); }) : 0);
})();
