/* ==========================================================================
   FLOWX — landing interactions (vanilla JS, no deps)
   Живой лог событий — это симуляция (setInterval + случайные данные),
   без реального бэкенда и вебхуков.
   ========================================================================== */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Live activity log (simulated) ---------- */
  var SOURCES = [
    { name: "Сайт", icon: "🌐" },
    { name: "Instagram", icon: "📸" },
    { name: "Маркетплейс", icon: "🛒" },
    { name: "WhatsApp", icon: "💬" }
  ];
  var DESTS = ["CRM", "Telegram-группу", "CRM + Telegram"];
  var NAMES = ["Алина К.", "Максим Д.", "Ева С.", "Игорь П.", "Дарья Н.", "Роман В.", "Ольга Т.", "Артём С."];

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function nowStr() {
    var d = new Date();
    return pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
  }
  function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  var logEl;
  var MAX_LINES = 5;

  function pushLog() {
    if (!logEl) return;
    var src = rand(SOURCES);
    var name = rand(NAMES);
    var dest = rand(DESTS);
    var ms = (Math.random() * 0.7 + 0.2).toFixed(1);

    var line = document.createElement("div");
    line.className = "log-line";
    line.innerHTML =
      '<span class="t">[' + nowStr() + ']</span>' +
      '<span class="src">' + src.icon + ' ' + src.name + '</span>' +
      '<span>заявка «' + name + '» → ' + dest + '</span>' +
      '<span class="ok">✓ ' + ms + 's</span>';
    logEl.appendChild(line);

    while (logEl.children.length > MAX_LINES) {
      logEl.removeChild(logEl.firstChild);
    }
  }

  function initLog() {
    logEl = document.getElementById("flowLog");
    if (!logEl) return;
    // seed a few lines immediately
    for (var i = 0; i < 4; i++) pushLog();
    if (reduce) return;
    setInterval(pushLog, 2600);
  }

  /* ---------- Counters ---------- */
  function initCounters() {
    var nums = document.querySelectorAll("[data-count]");
    if (!nums.length) return;
    function run(el) {
      var target = parseFloat(el.getAttribute("data-count"));
      if (reduce) { el.textContent = target; return; }
      var dur = 1400, t0 = null;
      function fr(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / dur, 1);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * e);
        if (p < 1) requestAnimationFrame(fr); else el.textContent = target;
      }
      requestAnimationFrame(fr);
    }
    if (!("IntersectionObserver" in window)) { nums.forEach(run); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Nav ---------- */
  function initNav() {
    var nav = document.getElementById("nav");
    if (!nav) return;
    function upd() { nav.classList.toggle("scrolled", window.scrollY > 30); }
    upd();
    window.addEventListener("scroll", upd, { passive: true });
  }

  /* ---------- Drawer ---------- */
  function initDrawer() {
    var burger = document.getElementById("burger");
    var drawer = document.getElementById("drawer");
    if (!burger) return;
    function toggle(open) {
      var o = open !== undefined ? open : !drawer.classList.contains("open");
      drawer.classList.toggle("open", o);
      burger.classList.toggle("on", o);
      document.body.classList.toggle("lock", o);
    }
    burger.addEventListener("click", function () { toggle(); });
    drawer.querySelectorAll("[data-dl]").forEach(function (a) { a.addEventListener("click", function () { toggle(false); }); });
  }

  /* ---------- Reveal ---------- */
  function initReveal() {
    var els = document.querySelectorAll(".rv");
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  function initYear() { var y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear(); }

  document.addEventListener("DOMContentLoaded", function () {
    initLog();
    initCounters();
    initNav();
    initDrawer();
    initReveal();
    initYear();
  });
})();
