(() => {
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const menuBtn = document.getElementById("menu-toggle");
  const sidebar = document.getElementById("sidebar");

  // 1. Theme toggle with localStorage + system preference fallback
  const savedTheme = localStorage.getItem("btempl-theme");
  const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
  const initialTheme = savedTheme || (prefersLight ? "light" : "dark");
  root.setAttribute("data-theme", initialTheme);

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("btempl-theme", next);
    });
  }

  // 2. Mobile sidebar toggle
  if (menuBtn && sidebar) {
    menuBtn.addEventListener("click", () => {
      const open = sidebar.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    sidebar.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        sidebar.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Copy buttons for code blocks
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const block = btn.closest(".code-block");
      const code = block ? block.querySelector("pre code") : null;
      if (!code) return;
      try {
        await navigator.clipboard.writeText(code.textContent || "");
        const prev = btn.textContent;
        btn.textContent = "Copied!";
        btn.classList.add("copied");
        setTimeout(() => {
          btn.textContent = prev;
          btn.classList.remove("copied");
        }, 1600);
      } catch (_) {
        btn.textContent = "Failed";
        setTimeout(() => { btn.textContent = "Copy"; }, 1200);
      }
    });
  });

  // 4. Scroll-spy for sidebar navigation
  const navLinks = Array.from(document.querySelectorAll(".sidebar .nav-link"));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = "#" + entry.target.id;
            navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === id));
          }
        });
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // 5. Interactive visual benchmark bars
  const compareData = [
    { name: "shadcn-templ UI (Card + Badge + Button + spread)", bloodNs: 244.4, goNs: 1550.9, goAllocs: 53, speedup: "6.35×" },
    { name: "a-h/templ Official (RenderPerson + 20 items)", bloodNs: 1039.8, goNs: 3567.4, goAllocs: 92, speedup: "3.43×" },
    { name: "a-h/templ Blog (15 posts + Layout slot)", bloodNs: 3016.6, goNs: 7263.2, goAllocs: 209, speedup: "2.41×" },
    { name: "todo-go-htmx (50 HTMX CRUD rows)", bloodNs: 3492.0, goNs: 13364.4, goAllocs: 555, speedup: "3.83×" },
    { name: "conduit-go-htmx (20 articles × 3 tags)", bloodNs: 6021.0, goNs: 19239.9, goAllocs: 564, speedup: "3.20×" },
  ];

  const all12Data = [
    { name: "bench_port_shadcn_ui", ns: 244.4, allocs: "0 allocs", kind: "runtime" },
    { name: "bench_escape_html_streaming", ns: 522.5, allocs: "0 allocs", kind: "runtime" },
    { name: "bench_port_ah_templ_official", ns: 1039.8, allocs: "0 allocs", kind: "runtime" },
    { name: "bench_port_ah_blog", ns: 3016.6, allocs: "0 allocs", kind: "runtime" },
    { name: "bench_port_todo_htmx_50", ns: 3492.0, allocs: "0 allocs", kind: "runtime" },
    { name: "bench_port_conduit_feed_20", ns: 6021.0, allocs: "0 allocs", kind: "runtime" },
    { name: "bench_sourcemap_lookup", ns: 6129.1, allocs: "0 allocs", kind: "runtime" },
    { name: "bench_codegen_template (~4.5 KB)", ns: 17199.7, allocs: "262 allocs", kind: "compile" },
    { name: "bench_lex_template (~4.5 KB)", ns: 17909.7, allocs: "21 allocs", kind: "compile" },
    { name: "bench_parse_template (~4.5 KB)", ns: 26579.6, allocs: "480 allocs", kind: "compile" },
    { name: "bench_format_template (~4.5 KB)", ns: 34435.1, allocs: "649 allocs", kind: "compile" },
    { name: "bench_full_compile_pipeline (~4.5 KB)", ns: 41194.9, allocs: "742 allocs", kind: "compile" },
  ];

  const chartEl = document.getElementById("bench-chart");
  const fmtNs = (v) => (v >= 1000 ? `${(v / 1000).toFixed(2)} µs (${v.toLocaleString("en-US", { maximumFractionDigits: 1 })} ns)` : `${v.toFixed(1)} ns`);

  function renderCompareChart() {
    if (!chartEl) return;
    const maxVal = Math.max(...compareData.map((d) => d.goNs));
    const legend = `
      <div class="chart-legend">
        <span class="legend-item"><span class="legend-swatch swatch-blood"></span>Blood btempl (0 allocs/op)</span>
        <span class="legend-item"><span class="legend-swatch swatch-go"></span>Go a-h/templ v0.3.1118 (lower is faster)</span>
      </div>`;
    const rows = compareData
      .map((d) => {
        const bloodPct = Math.max(1.2, (d.bloodNs / maxVal) * 76).toFixed(2);
        const goPct = Math.max(1.2, (d.goNs / maxVal) * 76).toFixed(2);
        return `
          <div class="chart-row">
            <div class="chart-row-head">
              <span class="chart-row-title">${d.name}</span>
              <span class="speedup-pill">${d.speedup} faster</span>
            </div>
            <div class="bar-stack">
              <div class="bar-track">
                <div class="bar-fill bar-blood" style="width:${bloodPct}%"></div>
                <span class="bar-val">btempl: ${fmtNs(d.bloodNs)} · 0 allocs</span>
              </div>
              <div class="bar-track">
                <div class="bar-fill bar-go" style="width:${goPct}%"></div>
                <span class="bar-val">a-h/templ: ${fmtNs(d.goNs)} · ${d.goAllocs} allocs</span>
              </div>
            </div>
          </div>`;
      })
      .join("");
    chartEl.innerHTML = legend + rows;
  }

  function renderAll12Chart() {
    if (!chartEl) return;
    const maxVal = Math.max(...all12Data.map((d) => d.ns));
    const legend = `
      <div class="chart-legend">
        <span class="legend-item"><span class="legend-swatch swatch-blood"></span>Runtime render / escape / sourcemap (0 allocs)</span>
        <span class="legend-item"><span class="legend-swatch swatch-compile"></span>Compiler &amp; formatter pipeline (~4.5 KB file)</span>
      </div>`;
    const rows = all12Data
      .map((d) => {
        const pct = Math.max(1.0, (d.ns / maxVal) * 74).toFixed(2);
        const cls = d.kind === "runtime" ? "bar-blood" : "bar-compile";
        return `
          <div class="chart-row">
            <div class="chart-row-head">
              <span class="chart-row-title"><code>${d.name}</code></span>
              <span class="chart-row-meta">${d.allocs}</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill ${cls}" style="width:${pct}%"></div>
              <span class="bar-val">${fmtNs(d.ns)}</span>
            </div>
          </div>`;
      })
      .join("");
    chartEl.innerHTML = legend + rows;
  }

  const tabBtns = Array.from(document.querySelectorAll(".tab-btn"));
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      if (btn.dataset.chart === "all12") {
        renderAll12Chart();
      } else {
        renderCompareChart();
      }
    });
  });

  renderCompareChart();
})();
