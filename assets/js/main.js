/* ═══════════════════════════════════════════════════════════════
   main.js — night shift portfolio
   Vanilla JS. Canvas sky, heatmap, donut, sequencer, terminal.
   ═══════════════════════════════════════════════════════════════ */
(() => {
  "use strict";

  const DATA = window.NIGHT_DATA || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const LANG_COLORS = {
    "Kotlin": "#a97bff", "C++": "#f34b7d", "JavaScript": "#f1e05a", "CSS": "#7d6bff",
    "Python": "#5a9fd6", "Makefile": "#7ba05b", "Swift": "#f05138", "Rust": "#dea584",
    "HTML": "#e34c26", "Verilog": "#b2b7f8", "Assembly": "#b9985a", "CMake": "#da3434",
    "Zeek": "#00bcd4", "Shell": "#89e051", "Fork": "#8b93b8"
  };
  const colorFor = (lang = "") => {
    const key = Object.keys(LANG_COLORS).find((k) => lang.toLowerCase().includes(k.toLowerCase()));
    return key ? LANG_COLORS[key] : "#8b7bff";
  };

  /* ── IST clock ─────────────────────────────────────────────── */
  const istParts = () => {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
    }).formatToParts(new Date());
    const get = (t) => Number(parts.find((p) => p.type === t)?.value || 0);
    return { h: get("hour") % 24, m: get("minute"), s: get("second") };
  };
  const pad = (n) => String(n).padStart(2, "0");
  const istString = (withSeconds = false) => {
    const { h, m, s } = istParts();
    return withSeconds ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(h)}:${pad(m)}`;
  };

  function nightStatus() {
    const { h, m } = istParts();
    const cur = h + m / 60;
    const inNight = cur >= 18 || cur < 6;
    const shifted = cur < 6 ? cur + 24 : cur;
    const progress = inNight ? clamp((shifted - 18) / 12, 0, 1) : 0;
    let label = "deep night";
    if (!inNight) label = "daylight · recharging";
    else if (progress < 0.25) label = "evening warm-up";
    else if (progress > 0.78) label = "almost sunrise";
    const awake = cur >= 7 && cur < 23;
    return { cur, inNight, progress, label, awake, hour: h };
  }

  function updateClocks() {
    const time = istString(false);
    const full = istString(true);
    const st = nightStatus();
    ["heroClock", "navClock", "nowClock", "footerIst"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = time;
    });
    const big = $("#bigClock");
    if (big) big.textContent = full;

    const foot = $("#footerClock");
    if (foot) {
      foot.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
    }

    const state = $("#nightState");
    if (state) {
      state.textContent = st.inNight
        ? (st.hour >= 0 && st.hour < 6 ? "still awake" : "night shift")
        : "recharging";
    }
    const navAwake = $("#navAwake");
    if (navAwake) navAwake.textContent = st.inNight ? "awake" : "daylight";
    const badge = $("#nightBadge");
    if (badge) badge.textContent = st.label;
    const moon = $("#nightMoon");
    if (moon) moon.textContent = st.inNight ? "☾" : "☀";
    const fill = $("#nightFill");
    if (fill) fill.style.width = `${Math.round(st.progress * 100)}%`;
    const left = $("#nightMetaLeft");
    if (left) left.textContent = st.inNight ? `night ${Math.round(st.progress * 100)}% elapsed` : "sunset at 18:00 IST";
    const right = $("#nightMetaRight");
    if (right) {
      if (st.inNight) {
        const minsLeft = Math.max(0, Math.round((30 - (st.cur < 6 ? st.cur + 24 : st.cur)) * 60));
        right.textContent = `sunrise in ${Math.floor(minsLeft / 60)}h ${pad(minsLeft % 60)}m`;
      } else {
        const mins = Math.round((18 - st.cur) * 60);
        right.textContent = `night shift in ${Math.floor(mins / 60)}h ${pad(mins % 60)}m`;
      }
    }
  }
  updateClocks();
  setInterval(updateClocks, 1000);

  /* ── boot sequence ─────────────────────────────────────────── */
  const boot = $("#boot");
  function finishBoot() {
    if (!boot || boot.classList.contains("done")) return;
    boot.classList.add("done");
    document.body.classList.remove("no-scroll");
  }
  if (boot && reducedMotion) {
    boot.classList.add("done");
  } else if (boot) {
    document.body.classList.add("no-scroll");
    const lines = [
      ["mounting", "<b>/dev/dreams</b> <span>… ok</span>"],
      ["loading", `<b>${(DATA.stats?.bytesOfCode / 1e6 || 1.56).toFixed(2)} MB</b> <span>of public code … ok</span>`],
      ["waking", "<b>compiler</b> <span>… ok</span>"],
      ["local time", `<b>${istString(false)} IST</b> <span>… ${nightStatus().label}</span>`],
      ["ready", "<span>scroll in, it's late</span>"]
    ];
    const list = $("#bootLines");
    let i = 0;
    const addLine = () => {
      if (!list || i >= lines.length) return;
      const li = document.createElement("li");
      li.innerHTML = `<span style="color:#454d6b">›</span> ${lines[i][0]}: ${lines[i][1]}`;
      list.appendChild(li);
      i += 1;
      if (i < lines.length) setTimeout(addLine, reducedMotion ? 0 : 160);
    };
    addLine();
    const timer = setTimeout(finishBoot, 1450);
    const skip = () => { clearTimeout(timer); finishBoot(); };
    boot.addEventListener("click", skip);
    window.addEventListener("keydown", function onKey(e) {
      if (!boot.classList.contains("done")) skip();
      if (boot.classList.contains("done")) window.removeEventListener("keydown", onKey);
    });
    setTimeout(() => document.body.classList.remove("no-scroll"), 2600);
  }

  /* ── typed roles ───────────────────────────────────────────── */
  const typedEl = $("#typed");
  const roles = DATA.roles?.length ? DATA.roles : ["AI & ML architect"];
  if (typedEl) {
    if (reducedMotion) {
      typedEl.textContent = roles[0];
    } else {
      let ri = 0, ci = 0, deleting = false;
      const tick = () => {
        const word = roles[ri];
        ci = clamp(ci + (deleting ? -1 : 1), 0, word.length);
        typedEl.textContent = word.slice(0, ci);
        let wait = deleting ? 28 : 62;
        if (!deleting && ci === word.length) { wait = 1900; deleting = true; }
        else if (deleting && ci === 0) { deleting = false; ri = (ri + 1) % roles.length; wait = 220; }
        setTimeout(tick, wait);
      };
      setTimeout(tick, 900);
    }
  }

  /* ── sky canvas + skyline ──────────────────────────────────── */
  const skyCanvas = $("#sky");
  const Sky = {
    stars: [], meteors: [], w: 0, h: 0, dpr: 1, raf: null, pointer: { x: 0.5, y: 0.5 }, t: 0,
    visible: true,
    init() {
      if (!skyCanvas) return;
      this.ctx = skyCanvas.getContext("2d");
      this.resize();
      const area = this.w * this.h;
      const count = clamp(Math.round(area / 7800), 60, 280);
      this.stars = Array.from({ length: count }, () => ({
        x: Math.random(), y: Math.random(),
        r: 0.35 + Math.random() * 1.4,
        a: 0.2 + Math.random() * 0.7,
        layer: 0.25 + Math.random() * 0.75,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.8,
        warm: Math.random() > 0.82
      }));
      window.addEventListener("resize", () => { this.resize(); if (reducedMotion) this.drawStatic(); });
      if (reducedMotion) { this.drawStatic(); return; }
      this.loop();
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) cancelAnimationFrame(this.raf);
        else if (this.visible) this.loop();
      });
      if ("IntersectionObserver" in window) {
        const heroObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            this.visible = entry.isIntersecting;
            if (!this.visible) cancelAnimationFrame(this.raf);
            else if (!document.hidden) this.loop();
          });
        }, { threshold: 0 });
        heroObserver.observe(skyCanvas);
      }
    },
    resize() {
      if (!skyCanvas) return;
      const rect = skyCanvas.getBoundingClientRect();
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = rect.width; this.h = rect.height;
      skyCanvas.width = Math.floor(this.w * this.dpr);
      skyCanvas.height = Math.floor(this.h * this.dpr);
      if (this.ctx) this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    },
    drawStar(s, time) {
      const px = (this.pointer.x - 0.5) * s.layer * 26;
      const py = (this.pointer.y - 0.5) * s.layer * 16;
      const tw = 0.72 + Math.sin(time * s.speed + s.phase) * 0.28;
      const alpha = clamp(s.a * tw, 0, 1);
      const x = s.x * this.w + px;
      const y = s.y * this.h + py;
      const c = this.ctx;
      c.beginPath();
      c.arc(x, y, s.r, 0, Math.PI * 2);
      c.fillStyle = s.warm ? `rgba(255, 214, 170, ${alpha})` : `rgba(214, 226, 255, ${alpha})`;
      c.fill();
      if (s.r > 1.25) {
        c.beginPath();
        c.arc(x, y, s.r * 3.2, 0, Math.PI * 2);
        c.fillStyle = `rgba(190, 205, 255, ${alpha * 0.06})`;
        c.fill();
      }
    },
    drawStatic() {
      if (!this.ctx) return;
      this.ctx.clearRect(0, 0, this.w, this.h);
      this.stars.forEach((s) => this.drawStar(s, 1.2));
    },
    loop() {
      if (!this.ctx) return;
      cancelAnimationFrame(this.raf);
      this.t += 0.016;
      this.ctx.clearRect(0, 0, this.w, this.h);
      this.stars.forEach((s) => this.drawStar(s, this.t));
      if (Math.random() < 0.0035) this.spawnMeteor(1);
      this.drawMeteors();
      this.raf = requestAnimationFrame(() => this.loop());
    },
    spawnMeteor(n = 1) {
      for (let i = 0; i < n; i += 1) {
        this.meteors.push({
          x: Math.random() * this.w * 0.9 + this.w * 0.05,
          y: Math.random() * this.h * 0.45,
          vx: 3.2 + Math.random() * 3,
          vy: 1.2 + Math.random() * 1.4,
          life: 1, len: 60 + Math.random() * 90
        });
      }
    },
    drawMeteors() {
      const c = this.ctx;
      this.meteors = this.meteors.filter((m) => m.life > 0);
      this.meteors.forEach((m) => {
        m.x += m.vx; m.y += m.vy; m.life -= 0.012;
        const grad = c.createLinearGradient(m.x, m.y, m.x - m.vx * (m.len / 8), m.y - m.vy * (m.len / 8));
        grad.addColorStop(0, `rgba(255, 230, 195, ${clamp(m.life, 0, 1)})`);
        grad.addColorStop(1, "rgba(255, 230, 195, 0)");
        c.strokeStyle = grad;
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(m.x, m.y);
        c.lineTo(m.x - m.vx * (m.len / 8), m.y - m.vy * (m.len / 8));
        c.stroke();
      });
    },
    shower() {
      this.spawnMeteor(38);
    }
  };
  Sky.init();

  /* skyline */
  (function buildSkyline() {
    const host = $("#skylineHost");
    if (!host) return;
    const W = 1440, H = 260;
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    let seed = 850;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const layer = (fill, maxH, minW, maxW, winOpacity, z) => {
      const g = document.createElementNS(ns, "g");
      g.setAttribute("fill", fill);
      const win = document.createElementNS(ns, "g");
      let x = -20;
      while (x < W + 20) {
        const w = minW + rnd() * (maxW - minW);
        const h = 26 + rnd() * maxH;
        const y = H - h;
        const rect = document.createElementNS(ns, "rect");
        rect.setAttribute("x", x.toFixed(1)); rect.setAttribute("y", y.toFixed(1));
        rect.setAttribute("width", w.toFixed(1)); rect.setAttribute("height", h.toFixed(1));
        g.appendChild(rect);
        if (rnd() > 0.68) {
          const ant = document.createElementNS(ns, "rect");
          ant.setAttribute("x", (x + w / 2).toFixed(1)); ant.setAttribute("y", (y - 14).toFixed(1));
          ant.setAttribute("width", "1.5"); ant.setAttribute("height", "14");
          g.appendChild(ant);
        }
        const cols = Math.max(1, Math.floor((w - 8) / 11));
        const rows = Math.max(1, Math.floor((h - 10) / 13));
        for (let cix = 0; cix < cols; cix += 1) {
          for (let ri = 0; ri < rows; ri += 1) {
            if (rnd() > 0.34) continue;
            const light = document.createElementNS(ns, "rect");
            light.setAttribute("x", (x + 5 + cix * 11).toFixed(1));
            light.setAttribute("y", (y + 7 + ri * 13).toFixed(1));
            light.setAttribute("width", "3.6"); light.setAttribute("height", "5");
            light.setAttribute("rx", "0.8");
            light.setAttribute("fill", rnd() > 0.8 ? "#5ce1e6" : "#ffcf95");
            light.setAttribute("opacity", (winOpacity * (0.35 + rnd() * 0.65)).toFixed(2));
            if (!reducedMotion) {
              light.setAttribute("class", "skyline-window");
              light.style.animationDelay = `${(rnd() * 7).toFixed(2)}s`;
              light.style.animationDuration = `${(4 + rnd() * 5).toFixed(1)}s`;
            }
            win.appendChild(light);
          }
        }
        x += w + 4 + rnd() * 14;
      }
      g.setAttribute("opacity", z);
      svg.appendChild(g);
      svg.appendChild(win);
    };
    layer("#111731", 96, 34, 78, 0.55, 1);
    layer("#0c1124", 158, 26, 66, 0.75, 1);
    layer("#080b18", 206, 30, 84, 0.5, 1);
    const ground = document.createElementNS(ns, "rect");
    ground.setAttribute("x", 0); ground.setAttribute("y", H - 16);
    ground.setAttribute("width", W); ground.setAttribute("height", 16);
    ground.setAttribute("fill", "#05060e");
    svg.appendChild(ground);
    host.appendChild(svg);
  })();

  /* parallax moon + cursor glow */
  const hero = $(".hero");
  const moonWrap = $("#moonWrap");
  const glow = $("#cursorGlow");
  if (hero && !reducedMotion) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      Sky.pointer = { x: x + 0.5, y: y + 0.5 };
      if (moonWrap) moonWrap.style.transform = `translate3d(${(-x * 26).toFixed(1)}px, ${(-y * 18).toFixed(1)}px, 0)`;
      if (glow) glow.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    });
  }
  if (glow && !reducedMotion && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    glow.classList.add("is-on");
    let gx = window.innerWidth / 2, gy = window.innerHeight / 2, cx = gx, cy = gy;
    window.addEventListener("pointermove", (e) => { gx = e.clientX; gy = e.clientY; }, { passive: true });
    (function follow() {
      cx += (gx - cx) * 0.09; cy += (gy - cy) * 0.09;
      glow.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(follow);
    })();
  }

  /* ── theme ─────────────────────────────────────────────────── */
  const themes = ["moonlight", "violet", "teal"];
  const themeLabels = { moonlight: "moonlight", violet: "ultraviolet", teal: "terminal teal" };
  let themeIndex = 0;
  try {
    const saved = localStorage.getItem("night-theme");
    if (saved && themes.includes(saved)) themeIndex = themes.indexOf(saved);
  } catch (e) { /* private mode, no worries */ }
  const applyTheme = (name) => {
    document.documentElement.dataset.theme = name;
    try { localStorage.setItem("night-theme", name); } catch (e) { /* ignore */ }
    const btn = $("#themeBtn");
    if (btn) btn.setAttribute("aria-label", `Color theme: ${themeLabels[name]}. Click to change.`);
  };
  applyTheme(themes[themeIndex]);
  $("#themeBtn")?.addEventListener("click", () => {
    themeIndex = (themeIndex + 1) % themes.length;
    applyTheme(themes[themeIndex]);
    toast(`theme · ${themeLabels[themes[themeIndex]]}`);
    Sky.shower();
  });

  /* ── toast ─────────────────────────────────────────────────── */
  let toastTimer;
  function toast(message, ms = 2600) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), ms);
  }

  /* ── nav + scroll progress + reveal ────────────────────────── */
  const nav = $("#nav");
  const scrollFill = $("#scrollFill");
  const sections = ["about", "activity", "stack", "work", "night", "path", "contact"];
  function onScroll() {
    const sc = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollFill) scrollFill.style.width = `${max > 0 ? (sc / max) * 100 : 0}%`;
    if (nav) nav.classList.toggle("is-scrolled", sc > 40);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const navLinks = new Map($$(".nav-links a").map((a) => [a.dataset.nav, a]));
  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.remove("is-active"));
        const link = navLinks.get(entry.target.id);
        if (link) link.classList.add("is-active");
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });
    sections.forEach((id) => { const el = document.getElementById(id); if (el) navObserver.observe(el); });
  }

  const revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 })
    : null;

  function observeReveals() {
    $$(".reveal").forEach((el) => {
      if (el.classList.contains("in")) return;
      if (!revealObserver || reducedMotion) { el.classList.add("in"); return; }
      revealObserver.observe(el);
    });
  }
  /* stagger groups a little */
  $$(".stat-card, .hero .reveal, .project-card, .timeline li").forEach((el, i) => {
    if (!el.style.getPropertyValue("--d")) el.style.setProperty("--d", `${(i % 8) * 55}ms`);
  });

  /* counters */
  const counted = new WeakSet();
  function runCounter(el) {
    if (counted.has(el)) return;
    counted.add(el);
    const target = parseFloat(el.dataset.count);
    if (Number.isNaN(target)) return;
    const decimals = Number(el.dataset.decimals || 0);
    const suffix = el.dataset.suffix || "";
    if (reducedMotion) { el.innerHTML = target.toFixed(decimals) + suffix; return; }
    const start = performance.now();
    const dur = 1500;
    const step = (now) => {
      const p = clamp((now - start) / dur, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.innerHTML = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.innerHTML = target.toFixed(decimals) + suffix;
    };
    requestAnimationFrame(step);
  }
  const counterObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => { if (entry.isIntersecting) { runCounter(entry.target); counterObserver.unobserve(entry.target); } });
      }, { threshold: 0.4 })
    : null;
  $$("[data-count]").forEach((el) => {
    if (!counterObserver || reducedMotion) runCounter(el);
    else counterObserver.observe(el);
  });

  /* ── whoami sheet ──────────────────────────────────────────── */
  (function whoami() {
    const host = $("#whoamiSheet");
    if (!host) return;
    const lines = [
      [`<span class="t-user">shreyas@night</span><span class="t-dim">:~$</span> whoami --verbose`],
      [`<span class="t-key">name</span>      m.s.shreyas <span class="t-dim">@Shreyas850</span>`],
      [`<span class="t-key">role</span>      AI &amp; ML architect · systems tinkerer`],
      [`<span class="t-key">location</span>  India · IST (UTC+5:30)`],
      [`<span class="t-key">age</span>       18 · self-taught`],
      [`<span class="t-key">since</span>     2023 · 15 public repos`],
      [`<span class="t-key">focus</span>     local-first AI · compilers · hardware · the web`],
      [`<span class="t-key">currently</span> building Neel Madhav AI`],
      [`<span class="t-key">status</span>    <span class="t-ok">● optimizing the future</span>`],
      [`<span class="t-dim"># rhythm &amp; logic, mostly rhythm</span>`],
      [`<span class="t-user">shreyas@night</span><span class="t-dim">:~$</span> <span class="t-cursor"></span>`]
    ];
    host.innerHTML = lines.map((l, i) => `<div class="line" style="animation-delay:${i * 90}ms">${l[0]}</div>`).join("");
  })();

  /* ── year-in-commits chart ─────────────────────────────────── */
  (function monthChart() {
    const host = $("#monthBars");
    if (!host || !DATA.months) return;
    const max = Math.max(...DATA.months.map((m) => m[1]), 1);
    host.innerHTML = DATA.months.map(([month, value]) => {
      const label = new Date(`${month}-01T00:00:00`).toLocaleDateString("en-GB", { month: "short" });
      return `<div class="bar-col">
        <span class="bar-tip">${label} · ${value}</span>
        <span class="bar${value === 0 ? " is-zero" : ""}" data-h="${Math.max((value / max) * 100, value === 0 ? 1.5 : 6)}" style="height:0"></span>
      </div>`;
    }).join("");
    const fill = () => $$(".bar", host).forEach((bar, i) => {
      setTimeout(() => { bar.style.height = `${bar.dataset.h}%`; }, i * 45);
    });
    if (!("IntersectionObserver" in window)) return fill();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { fill(); io.disconnect(); } });
    }, { threshold: 0.3 });
    io.observe(host);
  })();

  /* ── heatmap ───────────────────────────────────────────────── */
  (function heatmap() {
    const host = $("#heatmap");
    if (!host || !DATA.days) return;
    const card = host.closest(".heatmap-card");
    const tip = document.createElement("div");
    tip.className = "heat-tip";
    if (card) card.appendChild(tip);

    const level = (n) => (n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 10 ? 3 : 4);
    const frag = document.createDocumentFragment();
    DATA.days.forEach(([dateStr, count]) => {
      const d = new Date(`${dateStr}T00:00:00`);
      const label = d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short", year: "numeric" });
      const cell = document.createElement("div");
      cell.className = `cell l${level(count)}`;
      cell.dataset.date = dateStr;
      cell.dataset.count = count;
      cell.dataset.label = label;
      cell.tabIndex = -1;
      frag.appendChild(cell);
    });
    host.appendChild(frag);

    const monthHost = $("#heatMonths");
    if (monthHost) {
      let lastMonth = -1;
      const weeks = [];
      for (let i = 0; i < DATA.days.length; i += 7) weeks.push(DATA.days.slice(i, i + 7));
      monthHost.innerHTML = weeks.map((week, wi) => {
        const first = new Date(`${week[0][0]}T00:00:00`);
        const month = first.getMonth();
        if (wi === 0 || month === lastMonth || wi > weeks.length - 3) return "";
        lastMonth = month;
        return `<span style="grid-column:${wi + 1} / span 4">${first.toLocaleDateString("en-GB", { month: "short" })}</span>`;
      }).join("");
    }

    const hoverReadout = $("#heatHover");
    host.addEventListener("pointerover", (e) => {
      const cell = e.target.closest(".cell");
      if (!cell || !card) return;
      const rect = card.getBoundingClientRect();
      const cellRect = cell.getBoundingClientRect();
      tip.innerHTML = `${esc(cell.dataset.label)} · <b>${cell.dataset.count}</b> ${cell.dataset.count === "1" ? "contribution" : "contributions"}`;
      tip.style.left = `${cellRect.left - rect.left + cellRect.width / 2}px`;
      tip.style.top = `${cellRect.top - rect.top}px`;
      tip.classList.add("is-on");
      if (hoverReadout) {
        hoverReadout.textContent = `${new Date(`${cell.dataset.date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} · ${cell.dataset.count}`;
      }
    });
    host.addEventListener("pointerleave", () => {
      tip.classList.remove("is-on");
      if (hoverReadout) hoverReadout.textContent = "—";
    });
  })();

  /* weekday bars */
  (function weekdayBars() {
    const host = $("#weekdayBars");
    if (!host || !DATA.weekday) return;
    const names = { Sun: "Sun", Mon: "Mon", Tue: "Tue", Wed: "Wed", Thu: "Thu", Fri: "Fri", Sat: "Sat" };
    const entries = Object.entries(DATA.weekday);
    const max = Math.max(...entries.map(([, v]) => v), 1);
    const peak = entries.reduce((a, b) => (b[1] > a[1] ? b : a), entries[0])[0];
    host.innerHTML = entries.map(([day, value]) => `
      <div class="wd-row${day === peak ? " is-peak" : ""}">
        <span class="wd-name">${names[day] || day}</span>
        <span class="wd-track"><span class="wd-fill" data-w="${(value / max) * 100}"></span></span>
        <span class="wd-val">${value}</span>
      </div>`).join("");
    const fill = () => $$(".wd-fill", host).forEach((el) => { el.style.width = `${el.dataset.w}%`; });
    if (!("IntersectionObserver" in window)) return fill();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { fill(); io.disconnect(); } });
    }, { threshold: 0.3 });
    io.observe(host);
  })();

  /* ── language donut + list ─────────────────────────────────── */
  const langState = { hover: null };
  const projects = DATA.projects || [];
  let langFilter = null;

  (function languages() {
    const svg = $("#donut");
    const list = $("#langList");
    const langs = (DATA.languages || []).filter((l) => l.bytes > 0);
    const total = langs.reduce((sum, l) => sum + l.bytes, 0) || 1;
    const C = 2 * Math.PI * 88;
    let cum = 0;

    const arcs = [];
    langs.forEach((lang) => {
      const portion = lang.bytes / total;
      const len = portion * C;
      const gap = Math.min(2.4, len * 0.18);
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", "120"); circle.setAttribute("cy", "120"); circle.setAttribute("r", "88");
      circle.setAttribute("class", "donut-arc");
      circle.setAttribute("stroke", lang.color);
      circle.setAttribute("stroke-dasharray", `${Math.max(len - gap, 0.6)} ${C}`);
      circle.setAttribute("stroke-dashoffset", `${-(cum + gap / 2)}`);
      circle.dataset.name = lang.name;
      circle.dataset.pct = portion;
      circle.dataset.bytes = lang.bytes;
      if (svg) svg.appendChild(circle);
      arcs.push(circle);
      cum += len;
    });

    const pct = (p) => `${(p * 100).toFixed(1)}%`;
    const kb = (b) => (b >= 1000 ? `${(b / 1000).toFixed(1)} KB` : `${b} B`);

    const setHover = (name) => {
      const lang = langs.find((l) => l.name === name);
      langState.hover = lang ? name : null;
      if (svg) {
        const wrap = svg.closest(".donut-wrap");
        if (wrap) wrap.classList.toggle("has-hover", !!lang);
        $$(".donut-arc", svg).forEach((a) => a.classList.toggle("is-on", a.dataset.name === name));
      }
      if (list) $$(".lang-row", list).forEach((row) => row.classList.toggle("is-on", row.dataset.lang === name));
      const nameEl = $("#donutHoverName");
      const valEl = $("#donutHoverValue");
      if (lang && nameEl && valEl) {
        nameEl.textContent = lang.name;
        valEl.textContent = `${pct(lang.bytes / total)} · ${kb(lang.bytes)}`;
      } else if (langs[0] && nameEl && valEl) {
        nameEl.textContent = langs[0].name;
        valEl.textContent = `${pct(langs[0].bytes / total)} · ${kb(langs[0].bytes)}`;
      }
    };

    if (svg) {
      arcs.forEach((arc) => {
        arc.addEventListener("pointerenter", () => setHover(arc.dataset.name));
        arc.addEventListener("focus", () => setHover(arc.dataset.name));
        arc.addEventListener("click", () => applyLanguageFilter(arc.dataset.name));
      });
      svg.addEventListener("pointerleave", () => setHover(null));
    }

    if (list) {
      list.innerHTML = langs.map((lang) => `
        <button class="lang-row" type="button" data-lang="${esc(lang.name)}" style="--lang-color:${lang.color}" aria-label="${esc(lang.name)} ${pct(lang.bytes / total)} — filter projects by ${esc(lang.name)}">
          <span class="lang-dot"></span>
          <span class="lang-name">${esc(lang.name)}</span>
          <span class="lang-meta">${pct(lang.bytes / total)}</span>
          <span class="lang-bar"><span data-w="${(lang.bytes / total) * 100}"></span></span>
        </button>`).join("");
      $$(".lang-row", list).forEach((row) => {
        row.addEventListener("pointerenter", () => setHover(row.dataset.lang));
        row.addEventListener("focus", () => setHover(row.dataset.lang));
        row.addEventListener("pointerleave", () => setHover(null));
        row.addEventListener("blur", () => setHover(null));
        row.addEventListener("click", () => applyLanguageFilter(row.dataset.lang));
      });
      const fillBars = () => $$(".lang-bar span", list).forEach((s, i) => setTimeout(() => { s.style.width = `${s.dataset.w}%`; }, i * 35));
      if (!("IntersectionObserver" in window)) fillBars();
      else {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((e) => { if (e.isIntersecting) { fillBars(); io.disconnect(); } });
        }, { threshold: 0.25 });
        io.observe(list);
      }
    }
    setHover(null);
  })();

  /* ── projects ──────────────────────────────────────────────── */
  const glyphs = {
    "neel-madhav-ai": "NM", "cpu-simulation": "8b", "brosis-language": "BS", "music-you": "MY",
    "windows-11": "11", "gemini-ai": "G2", "suzume-game": "SZ", "gta-vi": "VI",
    "qwebbrowser": "QW", "leetcode": "LC", "evaai": "EV", "gods-eye-view": "GE"
  };
  function projectCard(project, index) {
    const langColor = colorFor(project.language);
    const glyph = glyphs[project.slug] || project.title.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
    const stars = Number(project.stars) > 0
      ? `<span class="stat" title="${project.stars} stars">★ ${project.stars}</span>`
      : `<span class="stat" title="No stars yet — be the first">☆ 0</span>`;
    const commits = project.commits > 1
      ? `<span class="stat">${project.commits}${project.commits >= 100 ? "+" : ""} commit${project.commits === 1 ? "" : "s"}</span>`
      : "";
    const updated = new Date(`${project.updated}T00:00:00`).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
    const tags = (project.highlights || []).slice(0, 4).map((t) => `<span>${esc(t)}</span>`).join("");
    const demo = project.demo ? `<a class="card-link is-demo" href="${project.demo}" target="_blank" rel="noopener noreferrer">live</a>` : "";
    const titleLink = `<a href="${project.repo}" target="_blank" rel="noopener noreferrer">${esc(project.title)}</a>`;
    const hero = index === 0;
    return `<article class="project-card${hero ? " is-hero" : ""} reveal" data-cat="${esc(project.category)}" data-lang="${esc(project.language)}" style="--lang-color:${langColor};--d:${(index % 4) * 60}ms">
      <div class="card-cover">
        <div class="cover-top">
          <span class="cover-lang"><i></i>${esc(project.language)}</span>
          <span class="cover-status">${esc(project.status)}</span>
        </div>
        <div class="cover-bottom">
          <span class="cover-glyph" aria-hidden="true">${esc(glyph)}</span>
          <span class="cover-index">${String(index + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}</span>
        </div>
      </div>
      <div class="card-body">
        ${hero ? `<p class="hero-flag">featured build</p>` : ""}
        <div class="card-title"><h3>${titleLink}</h3></div>
        <p class="card-tagline">${esc(project.tagline)}</p>
        <p class="card-summary">${esc(project.summary)}</p>
        <div class="card-tags">${tags}</div>
        <div class="card-foot">
          ${stars}${commits}
          <span class="stat" title="Last push ${updated}">upd ${updated}</span>
          <span class="card-links">
            <a class="card-link" href="${project.repo}" target="_blank" rel="noopener noreferrer">code ↗</a>
            ${demo}
          </span>
        </div>
      </div>
    </article>`;
  }

  let activeCategory = "all";
  function renderProjects() {
    const grid = $("#projectGrid");
    if (!grid) return;
    grid.innerHTML = projects.map(projectCard).join("");
    $$(".project-card", grid).forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });
    observeReveals();
    applyFilters();
  }

  function applyFilters() {
    const cards = $$("#projectGrid .project-card");
    let visible = 0;
    cards.forEach((card) => {
      const catOk = activeCategory === "all" || card.dataset.cat === activeCategory;
      const langOk = !langFilter || card.dataset.lang.toLowerCase().includes(langFilter.toLowerCase());
      const show = catOk && langOk;
      card.classList.toggle("is-hidden", !show);
      if (show) visible += 1;
    });
    const empty = $("#workEmpty");
    if (empty) empty.hidden = visible !== 0;
    const pill = $("#langFilter");
    if (pill) pill.hidden = !langFilter;
    const name = $("#langFilterName");
    if (name && langFilter) name.textContent = langFilter;
  }

  function applyLanguageFilter(name) {
    langFilter = name;
    activeCategory = "all";
    $$(".chip").forEach((c) => {
      const on = c.dataset.filter === "all";
      c.classList.toggle("is-active", on);
      c.setAttribute("aria-pressed", String(on));
    });
    applyFilters();
    const work = $("#work");
    if (work) work.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    toast(`filtered by ${name}`);
  }

  $("#langFilterClear")?.addEventListener("click", () => {
    langFilter = null;
    applyFilters();
  });

  $$(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      activeCategory = chip.dataset.filter;
      langFilter = null;
      $$(".chip").forEach((c) => {
        const on = c === chip;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", String(on));
      });
      applyFilters();
    });
  });

  // counts from real data
  const counts = { all: projects.length };
  projects.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });
  $$(".chip").forEach((chip) => {
    const span = chip.querySelector("span");
    if (span && counts[chip.dataset.filter] != null) span.textContent = counts[chip.dataset.filter];
  });

  renderProjects();

  /* influences */
  (function influences() {
    const host = $(".inf-list");
    if (!host || !DATA.influences) return;
    host.innerHTML = DATA.influences.map((i) => `
      <li>
        <a href="${i.url}" target="_blank" rel="noopener noreferrer">${esc(i.name)}</a>
        <span class="inf-note">${esc(i.note)}</span>
      </li>`).join("");
  })();

  /* ── timeline ──────────────────────────────────────────────── */
  (function timeline() {
    const host = $("#timeline");
    if (!host || !DATA.timeline) return;
    host.innerHTML = DATA.timeline.map((item, i) => {
      const [y, m] = item.date.split("-");
      const month = new Date(`${item.date}-01T00:00:00`).toLocaleDateString("en-GB", { month: "short" }).toUpperCase();
      return `<li class="reveal" style="--d:${i * 45}ms">
        <div class="tl-card">
          <span class="tl-date">${month} ${y}</span>
          <div class="tl-body">
            <h3>${esc(item.title)}</h3>
            <p>${esc(item.text)}</p>
            <span class="tl-lang">${esc(item.lang)}</span>
          </div>
        </div>
      </li>`;
    }).join("");
    observeReveals();
  })();

  /* ── sequencer ─────────────────────────────────────────────── */
  (function sequencer() {
    const grid = $("#seqGrid");
    if (!grid) return;
    const tracks = ["kick", "hat", "bass", "lead"];
    const presets = {
      nights: [[1,0,0,0,1,0,0,0],[0,0,1,0,0,0,1,0],[1,0,0,1,0,0,1,0],[0,1,0,0,0,1,0,1]],
      lofi:   [[1,0,0,0,0,0,1,0],[0,1,0,1,0,1,0,1],[0,0,1,0,0,1,0,0],[1,0,0,0,1,0,0,0]],
      focus:  [[1,0,0,0,0,0,0,0],[0,0,0,0,1,0,0,0],[0,0,0,1,0,0,0,1],[0,0,1,0,0,0,1,0]],
      empty:  [[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0]]
    };
    let pattern = presets.nights.map((row) => row.slice());
    let playing = false;
    let bpm = 96;
    let ctx = null, master = null, noiseBuffer = null;
    let timer = null, nextTime = 0, stepIndex = 0;
    const stepPaintTimers = [];

    for (let t = 0; t < 4; t += 1) {
      for (let s = 0; s < 8; s += 1) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `step tr-${t}${s % 4 === 0 ? " beat" : ""}${pattern[t][s] ? " is-on" : ""}`;
        b.dataset.track = t;
        b.dataset.step = s;
        b.setAttribute("aria-pressed", String(!!pattern[t][s]));
        b.setAttribute("aria-label", `${tracks[t]} step ${s + 1}${pattern[t][s] ? ", on" : ", off"}`);
        b.addEventListener("click", () => {
          pattern[t][s] = pattern[t][s] ? 0 : 1;
          b.classList.toggle("is-on", !!pattern[t][s]);
          b.setAttribute("aria-pressed", String(!!pattern[t][s]));
          b.setAttribute("aria-label", `${tracks[t]} step ${s + 1}${pattern[t][s] ? ", on" : ", off"}`);
          if (pattern[t][s] && ctx) {
            ensureAudio();
            if (t === 0) kick(ctx.currentTime);
            if (t === 1) hat(ctx.currentTime);
            if (t === 2) bass(ctx.currentTime, 55);
            if (t === 3) lead(ctx.currentTime, 392);
          }
        });
        grid.appendChild(b);
      }
    }

    function ensureAudio() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.5;
        master.connect(ctx.destination);
        const len = Math.floor(ctx.sampleRate * 0.25);
        noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === "suspended") ctx.resume();
      return true;
    }

    function envGain(time, peak, attack, decay) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.001), time + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, time + attack + decay);
      g.connect(master);
      return g;
    }

    function kick(time) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(150, time);
      osc.frequency.exponentialRampToValueAtTime(44, time + 0.16);
      const g = envGain(time, 1.0, 0.004, 0.26);
      osc.connect(g);
      osc.start(time);
      osc.stop(time + 0.34);
    }
    function hat(time) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 7200;
      const g = envGain(time, 0.16, 0.002, 0.05);
      src.connect(hp); hp.connect(g);
      src.start(time); src.stop(time + 0.09);
    }
    function bass(time, freq) {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, time);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(480, time);
      lp.frequency.exponentialRampToValueAtTime(140, time + 0.24);
      const g = envGain(time, 0.34, 0.02, 0.3);
      osc.connect(lp); lp.connect(g);
      osc.start(time); osc.stop(time + 0.4);
    }
    function lead(time, freq) {
      const osc = ctx.createOscillator();
      osc.type = "square";
      osc.frequency.setValueAtTime(freq, time);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 1900;
      const g = envGain(time, 0.085, 0.01, 0.18);
      osc.connect(lp); lp.connect(g);
      osc.start(time); osc.stop(time + 0.24);
    }

    const bassNotes = [55, 55, 65.41, 49, 55, 73.42, 65.41, 49];
    const leadNotes = [329.63, 392, 440, 392, 523.25, 440, 392, 329.63];

    function scheduleStep(step, time) {
      const dur = 60 / bpm / 2;
      if (pattern[0][step]) kick(time);
      if (pattern[1][step]) hat(time);
      if (pattern[2][step]) bass(time, bassNotes[step]);
      if (pattern[3][step]) lead(time, leadNotes[step]);
      const delay = Math.max(0, (time - ctx.currentTime) * 1000);
      const paintTimer = setTimeout(() => {
        $$(".step", grid).forEach((el) => el.classList.toggle("is-playing", Number(el.dataset.step) === step));
      }, delay);
      stepPaintTimers.push(paintTimer);
      if (stepPaintTimers.length > 40) stepPaintTimers.splice(0, stepPaintTimers.length - 40).forEach(clearTimeout);
      stepIndex = step;
      nextTime += dur;
    }

    function scheduler() {
      if (!ctx) return;
      while (nextTime < ctx.currentTime + 0.12) {
        const step = (stepIndex + 1) % 8;
        scheduleStep(step, nextTime);
      }
    }

    const playBtn = $("#seqPlay");
    const playLabel = $("#seqPlayLabel");
    const hint = $("#seqHint");

    function start() {
      if (!ensureAudio()) { toast("your browser has no Web Audio — the night stays quiet"); return; }
      playing = true;
      stepIndex = 7;
      nextTime = ctx.currentTime + 0.08;
      timer = setInterval(scheduler, 25);
      scheduler();
      if (playBtn) playBtn.setAttribute("aria-pressed", "true");
      if (playLabel) playLabel.textContent = "stop";
      if (hint) hint.textContent = "playing · every sound generated live in your browser";
    }
    function stop() {
      playing = false;
      clearInterval(timer);
      timer = null;
      stepPaintTimers.splice(0).forEach(clearTimeout);
      $$(".step", grid).forEach((el) => el.classList.remove("is-playing"));
      if (playBtn) playBtn.setAttribute("aria-pressed", "false");
      if (playLabel) playLabel.textContent = "play";
      if (hint) hint.textContent = "press play — sound starts on your click";
    }

    playBtn?.addEventListener("click", () => {
      if (playing) { stop(); Sky.shower(); } else start();
    });

    $("#seqBpm")?.addEventListener("input", (e) => {
      bpm = Number(e.target.value);
      const out = $("#seqBpmOut");
      if (out) out.textContent = bpm;
    });

    function syncGrid() {
      $$(".step", grid).forEach((el) => {
        const t = Number(el.dataset.track);
        const s = Number(el.dataset.step);
        el.classList.toggle("is-on", !!pattern[t][s]);
        el.setAttribute("aria-pressed", String(!!pattern[t][s]));
        el.setAttribute("aria-label", `${tracks[t]} step ${s + 1}${pattern[t][s] ? ", on" : ", off"}`);
      });
    }

    $("#seqPreset")?.addEventListener("change", (e) => {
      const p = presets[e.target.value];
      if (!p) return;
      pattern = p.map((row) => row.slice());
      syncGrid();
      toast(`pattern · ${e.target.options[e.target.selectedIndex].text}`);
    });

    $("#seqRand")?.addEventListener("click", () => {
      const odds = [0.45, 0.4, 0.35, 0.3];
      pattern = tracks.map((_, t) => Array.from({ length: 8 }, (_, s) => {
        if (t === 0 && (s === 0 || s === 4)) return 1;
        return Math.random() < odds[t] ? 1 : 0;
      }));
      syncGrid();
      toast("pattern randomized");
    });

    $("#seqClear")?.addEventListener("click", () => {
      pattern = presets.empty.map((row) => row.slice());
      syncGrid();
      if (playing) stop();
    });

    document.addEventListener("visibilitychange", () => { if (document.hidden && playing) stop(); });

    window.NightSequencer = { start, stop, isPlaying: () => playing };
  })();

  /* ── terminal ──────────────────────────────────────────────── */
  const terminal = $("#terminal");
  const termBody = $("#termBody");
  const termInput = $("#termInput");
  const termClose = $("#termClose");
  let termHistory = [];
  let historyIndex = 0;
  let termWelcomed = false;
  let lastFocus = null;

  function print(html, className = "") {
    if (!termBody) return;
    const div = document.createElement("div");
    if (className) div.className = className;
    div.innerHTML = html;
    termBody.appendChild(div);
    termBody.scrollTop = termBody.scrollHeight;
  }

  function openTerminal() {
    if (!terminal) return;
    lastFocus = document.activeElement;
    terminal.hidden = false;
    document.body.classList.add("no-scroll");
    if (!termWelcomed) {
      termWelcomed = true;
      print(`<span class="ascii">   .-.
  ( o )  night shift terminal
   \`-'   v1.2 · local time ${istString(true)} IST</span>`);
      print(`type <span class="val">help</span> for commands. try <span class="val">whoami</span>, <span class="val">ls</span>, <span class="val">open evaai</span>, or <span class="val">secret</span>.`, "dim");
      print("");
    }
    setTimeout(() => termInput?.focus(), 80);
  }

  function closeTerminal() {
    if (!terminal) return;
    terminal.hidden = true;
    document.body.classList.remove("no-scroll");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    else $("#termBtn")?.focus();
  }

  termClose?.addEventListener("click", closeTerminal);
  terminal?.addEventListener("click", (e) => { if (e.target === terminal) closeTerminal(); });

  /* keep focus inside the dialog while it is open */
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || !terminal || terminal.hidden || e.defaultPrevented) return;
    const focusables = [termClose, termInput].filter((el) => el && !el.disabled);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  $$("[data-open-terminal]").forEach((btn) => btn.addEventListener("click", openTerminal));
  $("#termBtn")?.addEventListener("click", openTerminal);

  window.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
    if ((e.key === "`" || e.key === "~") && !typing) {
      e.preventDefault();
      if (terminal?.hidden) openTerminal(); else closeTerminal();
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openTerminal();
    } else if (e.key === "Escape" && terminal && !terminal.hidden) {
      closeTerminal();
    }
  });

  const commands = {
    help() {
      const rows = [
        ["whoami", "the short version of me"],
        ["ls", "list public repositories"],
        ["open <repo>", "open a repo in a new tab"],
        ["stats", "the numbers, honestly"],
        ["stack", "languages by volume"],
        ["night", "how deep into the night we are"],
        ["theme [name]", "moonlight · violet · teal"],
        ["sound", "play the night-shift sequencer"],
        ["coffee", "essential dependency"],
        ["hire", "how to reach me"],
        ["secret", "there are a few"],
        ["clear", "clean the screen"],
        ["exit", "back to the night"]
      ];
      print(`<span class="val">available commands</span>`);
      rows.forEach(([cmd, desc]) => print(`  <span class="key">${esc(cmd.padEnd(14))}</span><span class="dim">${esc(desc)}</span>`));
      print(`<span class="dim">tab completes · ↑/↓ history · esc closes</span>`);
    },
    whoami() {
      print(`<span class="val">m.s.shreyas</span> <span class="dim">@Shreyas850</span>`);
      print(`18 · AI &amp; ML architect · India (IST)`);
      print(`<span class="dim">local-first AI, compilers, CPUs, and browser-sized operating systems.</span>`);
      print(`<span class="dim">currently:</span> building Neel Madhav AI`);
      print(`<span class="ok">● optimizing the future</span>`);
    },
    ls() {
      print(`<span class="dim">${projects.length} repositories in this portfolio · ★ = stars</span>`);
      projects.forEach((p) => {
        print(`  <span class="key">${esc(p.slug.padEnd(18))}</span><span class="val">${esc(p.language.padEnd(23))}</span><span class="dim">★ ${p.stars} · ${p.status}</span>`);
      });
      print(`<span class="dim">run: open ${esc(projects[0].slug)}</span>`);
    },
    open(args) {
      const q = (args[0] || "").toLowerCase();
      if (!q) { print(`<span class="err">usage: open &lt;repo&gt;</span> — try <span class="val">open neel-madhav-ai</span>`); return; }
      const project = projects.find((p) => p.slug === q || p.name.toLowerCase() === q || p.title.toLowerCase().includes(q));
      if (!project) { print(`<span class="err">no repo called “${esc(q)}”.</span> type <span class="val">ls</span>.`); return; }
      window.open(project.repo, "_blank", "noopener");
      print(`opening <span class="val">${esc(project.name)}</span> ↗ <span class="dim">${esc(project.tagline)}</span>`);
      if (project.demo) print(`<span class="dim">live demo also available:</span> <span class="key">${esc(project.demo)}</span>`);
    },
    stats() {
      const s = DATA.stats || {};
      print(`<span class="val">github, measured</span>`);
      print(`  contributions   <span class="key">${s.contributions}</span> <span class="dim">(last 12 months)</span>`);
      print(`  commits         <span class="key">${s.commitContributions}</span>`);
      print(`  active days     <span class="key">${s.activeDays}</span> · longest streak <span class="key">${s.longestStreak}</span>`);
      print(`  busiest day     <span class="key">${s.bestDay}</span> contributions`);
      print(`  public repos    <span class="key">${DATA.publicRepos}</span> · followers <span class="key">${DATA.followers}</span>`);
      print(`  stars earned    <span class="key">${s.starsEarned}</span> <span class="dim">(small but real)</span>`);
      print(`  code written    <span class="key">${(s.bytesOfCode / 1e6).toFixed(2)} MB</span> across <span class="key">${s.languages}</span> languages`);
      print(`<span class="dim">snapshot ${DATA.snapshot} · github.com/${DATA.login}</span>`);
    },
    stack() {
      const langs = DATA.languages || [];
      const total = langs.reduce((sum, l) => sum + l.bytes, 0) || 1;
      langs.slice(0, 8).forEach((l) => {
        const pct = ((l.bytes / total) * 100).toFixed(1);
        const bar = "█".repeat(Math.max(1, Math.round((l.bytes / total) * 28)));
        print(`  <span class="key">${esc(l.name).padEnd(11)}</span><span class="val">${bar}</span> <span class="dim">${pct}%</span>`);
      });
      print(`<span class="dim">${langs.length} languages total · bytes, forks excluded</span>`);
    },
    night() {
      const st = nightStatus();
      print(`<span class="val">${istString(true)} IST</span> · <span class="key">${st.label}</span>`);
      print(`night ${st.inNight ? `${Math.round(st.progress * 100)}% elapsed` : "hasn't started"} · ${st.inNight ? "this is my office" : "the world is awake, I am not"}`);
      print(`<span class="dim">the sequencer is in section 05 — or type</span> <span class="val">sound</span>`);
    },
    theme(args) {
      const arg = (args[0] || "").toLowerCase();
      const map = { moonlight: "moonlight", moon: "moonlight", violet: "violet", ultraviolet: "violet", teal: "teal", terminal: "teal" };
      if (arg && map[arg]) {
        themeIndex = themes.indexOf(map[arg]);
        applyTheme(map[arg]);
        print(`theme → <span class="val">${themeLabels[map[arg]]}</span>`);
      } else if (arg) {
        print(`<span class="err">unknown theme.</span> options: <span class="val">moonlight</span>, <span class="val">violet</span>, <span class="val">teal</span>`);
      } else {
        themeIndex = (themeIndex + 1) % themes.length;
        applyTheme(themes[themeIndex]);
        print(`theme → <span class="val">${themeLabels[themes[themeIndex]]}</span>`);
      }
    },
    sound() {
      const seq = $("#sequencer");
      if (seq) seq.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      if (window.NightSequencer && !window.NightSequencer.isPlaying()) {
        try { window.NightSequencer.start(); } catch (e) { /* audio unavailable */ }
      }
      print(`bringing the sequencer up… <span class="dim">(your keystroke counts as the gesture browsers need for audio)</span>`);
      setTimeout(closeTerminal, 700);
    },
    coffee() {
      print(`<span class="ascii">      ( (
       ) )
    ........
    |      |]
    \\      /
     \`----'</span>`);
      print(`brewing… <span class="dim">(this is a static site; the coffee is a metaphor. the dependency is real.)</span>`);
    },
    hire() {
      print(`<span class="val">open to:</span> hard problems, internships, collaborations, impossible ideas`);
      print(`  email   <span class="key">shreyasms49@gmail.com</span>`);
      print(`  github  <span class="key">github.com/Shreyas850</span>`);
      print(`<span class="dim">replies arrive between compiles, usually after midnight IST.</span>`);
    },
    sudo() {
      print(`<span class="err">nice try.</span> you're already root of your own night.`);
    },
    secret() {
      print(`<span class="val">secrets</span>`);
      print(`  · konami code (↑↑↓↓←→←→BA) → meteor shower`);
      print(`  · click the theme button three times`);
      print(`  · <span class="key">open evaai</span> — the newest, quietest repo`);
      print(`  · press <span class="key">~</span> anywhere to summon me`);
      print(`  · type <span class="key">rm -rf /</span> if you must`);
    },
    rm() {
      print(`<span class="err">rm: operation not permitted.</span> the night shift is immutable.`);
      print(`<span class="dim">(also: 172 contributions say otherwise)</span>`);
    },
    matrix() {
      print(`<span class="ok">there is no spoon.</span> only 172 contributions and a very tired developer.`);
    },
    clear() { if (termBody) termBody.innerHTML = ""; },
    exit() { closeTerminal(); },
    quit() { closeTerminal(); }
  };

  function runCommand(raw) {
    const input = raw.trim();
    if (!input) return;
    print(`<span class="cmd">${esc(input)}</span>`);
    const [name, ...args] = input.split(/\s+/);
    const key = name.toLowerCase();
    termHistory.push(input);
    historyIndex = termHistory.length;
    if (commands[key]) {
      commands[key](args);
    } else if (key === "cd" || key === "pwd") {
      print(`<span class="dim">/home/shreyas/night — there's nowhere else open at this hour.</span>`);
    } else {
      const suggestions = Object.keys(commands).filter((c) => c.startsWith(key.slice(0, 2)));
      print(`<span class="err">command not found: ${esc(key)}</span>`);
      if (suggestions.length) print(`<span class="dim">did you mean</span> <span class="val">${suggestions.slice(0, 3).join(", ")}</span><span class="dim">?</span>`);
      else print(`<span class="dim">type</span> <span class="val">help</span> <span class="dim">for the list.</span>`);
    }
    termBody.scrollTop = termBody.scrollHeight;
  }

  $("#termForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!termInput) return;
    runCommand(termInput.value);
    termInput.value = "";
  });

  termInput?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!termHistory.length) return;
      historyIndex = clamp(historyIndex - 1, 0, termHistory.length - 1);
      termInput.value = termHistory[historyIndex];
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      historyIndex = clamp(historyIndex + 1, 0, termHistory.length);
      termInput.value = termHistory[historyIndex] || "";
    } else if (e.key === "Tab") {
      e.preventDefault();
      const value = termInput.value.trim();
      if (!value) return;
      const matches = Object.keys(commands).filter((c) => c.startsWith(value));
      if (matches.length === 1) termInput.value = `${matches[0]} `;
      else if (matches.length > 1) print(`<span class="dim">${matches.join("   ")}</span>`);
    }
  });

  /* ── copy email ────────────────────────────────────────────── */
  $("#copyEmail")?.addEventListener("click", async () => {
    const email = $("#copyEmail").dataset.email || "";
    try {
      await navigator.clipboard.writeText(email);
      toast("email copied — talk soon");
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = email;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); toast("email copied — talk soon"); }
      catch (err) { toast("couldn't copy — it's shreyasms49@gmail.com"); }
      ta.remove();
    }
  });

  /* ── konami + other secrets ────────────────────────────────── */
  const konami = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  let konamiIndex = 0;
  window.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "") || !terminal?.hidden;
    if (typing) return;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === konami[konamiIndex]) {
      konamiIndex += 1;
      if (konamiIndex === konami.length) {
        konamiIndex = 0;
        Sky.shower();
        toast("konami accepted · meteor shower enabled ☄");
        document.documentElement.style.setProperty("--accent", "#ffe6a6");
        setTimeout(() => document.documentElement.style.removeProperty("--accent"), 2200);
      }
    } else {
      konamiIndex = key === konami[0] ? 1 : 0;
    }
  });

  window.addEventListener("load", () => {
    observeReveals();
    /* a small hello for fellow night people */
    if (!reducedMotion) {
      const visitorHour = new Date().getHours();
      const key = "night-greeted";
      let greeted = false;
      try { greeted = sessionStorage.getItem(key) === "1"; } catch (e) { /* ignore */ }
      if (!greeted && (visitorHour < 5 || visitorHour >= 23)) {
        setTimeout(() => {
          toast("you're up late too — welcome to the night shift ☾", 4200);
          try { sessionStorage.setItem(key, "1"); } catch (e) { /* ignore */ }
        }, 3200);
      }
    }
  });

  observeReveals();
})();
