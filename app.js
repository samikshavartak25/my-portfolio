/* ==========================================================================
   Samiksha Prashant Vartak — Portfolio Interactive Engine
   Zero external dependencies (works seamlessly via file:// & HTTP)
   ========================================================================== */

(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ------------------------------------------------------------------------
     1. Theme Management
     ------------------------------------------------------------------------ */
  const htmlEl = document.documentElement;
  const themeBtn = $("#theme-toggle");
  const savedTheme = localStorage.getItem("samiksha-theme-v3") || "light";
  htmlEl.setAttribute("data-theme", savedTheme);

  function toggleTheme() {
    const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
    htmlEl.setAttribute("data-theme", next);
    localStorage.setItem("samiksha-theme-v3", next);
    showToast(`Switched to ${next === "dark" ? "Dark" : "Light"} theme`);
  }

  themeBtn?.addEventListener("click", toggleTheme);

  /* ------------------------------------------------------------------------
     2. Toast Helper & Copy-to-Clipboard
     ------------------------------------------------------------------------ */
  const toastEl = $("#toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  $$(".copy-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.getAttribute("data-copy");
      if (!value) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(() => {
          showToast(`Copied: ${value}`);
        }).catch(() => fallbackCopy(value));
      } else {
        fallbackCopy(value);
      }
    });
  });

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(`Copied: ${text}`);
    } catch {
      showToast(text);
    }
    document.body.removeChild(ta);
  }

  /* ------------------------------------------------------------------------
     3. Navigation, Mobile Menu & Scroll Progress
     ------------------------------------------------------------------------ */
  const scrollBar = $("#scroll-progress");
  const mobileMenuBtn = $("#mobile-menu-btn");
  const navLinks = $("#nav-links");
  const navAnchors = $$(".nav-links a");

  mobileMenuBtn?.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
  });

  navAnchors.forEach((a) => {
    a.addEventListener("click", () => {
      navLinks.classList.remove("open");
      mobileMenuBtn?.setAttribute("aria-expanded", "false");
    });
  });

  const sections = $$("main section[id]");
  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (scrollBar) scrollBar.style.width = `${Math.min(100, pct)}%`;

    let current = "hero";
    sections.forEach((sec) => {
      if (scrollTop >= sec.offsetTop - 130) current = sec.id;
    });
    navAnchors.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${current}`);
    });
  }, { passive: true });

  /* ------------------------------------------------------------------------
     4. Scroll Reveal & Cursor Effects
     ------------------------------------------------------------------------ */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = Number(entry.target.getAttribute("data-delay") || 0);
          setTimeout(() => entry.target.classList.add("visible"), delay);
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((el) => revealObserver.observe(el));

  const cursorGlow = $("#cursor-glow");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReducedMotion && cursorGlow) {
    window.addEventListener("mousemove", (e) => {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    }, { passive: true });

    $$(".tilt-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-2px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Background Neural Data-Mesh Canvas
     ------------------------------------------------------------------------ */
  const canvas = $("#bg-canvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let nodes = [];

    function resizeCanvas() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const count = Math.min(46, Math.max(22, Math.floor((width * height) / 36000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 1
      }));
    }

    function drawMesh() {
      ctx.clearRect(0, 0, width, height);
      const styles = getComputedStyle(htmlEl);
      const rgb1 = (styles.getPropertyValue("--accent-rgb") || "2, 132, 199").trim();
      const rgb2 = (styles.getPropertyValue("--accent2-rgb") || "79, 70, 229").trim();
      const dotColor = `rgba(${rgb1}, 0.36)`;
      const lineBase = rgb2;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(${lineBase}, ${(1 - dist / 145) * 0.14})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(drawMesh);
    }

    resizeCanvas();
    drawMesh();
    window.addEventListener("resize", resizeCanvas);
  }

  /* ------------------------------------------------------------------------
     6. Typewriter & Trilingual Greeting Badge
     ------------------------------------------------------------------------ */
  const typewriterEl = $("#typewriter-text");
  const roles = [
    "Computer Science & Business Systems",
    "SQL & Power BI Dashboard Builder",
    "Python (Pandas) & Excel Data Analyst",
    "Process Analysis & Technical Docs"
  ];
  let roleIdx = 0;
  let charIdx = roles[0].length;
  let deleting = true;

  function stepTypewriter() {
    if (!typewriterEl) return;
    const current = roles[roleIdx];
    if (deleting) {
      charIdx--;
      typewriterEl.textContent = current.slice(0, charIdx);
      if (charIdx === 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        setTimeout(stepTypewriter, 360);
        return;
      }
      setTimeout(stepTypewriter, 32);
    } else {
      charIdx++;
      typewriterEl.textContent = current.slice(0, charIdx);
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(stepTypewriter, 1900);
        return;
      }
      setTimeout(stepTypewriter, 52);
    }
  }
  setTimeout(stepTypewriter, 1600);

  const greetingPill = $("#greeting-pill");
  const greetings = ["Namaste • नमस्कार", "Hello • Welcome", "नमस्ते • स्वागत है"];
  let gIdx = 0;
  setInterval(() => {
    if (!greetingPill) return;
    gIdx = (gIdx + 1) % greetings.length;
    greetingPill.textContent = greetings[gIdx];
  }, 3200);

  // Smooth Telemetry KPI Count-Up
  if (!prefersReducedMotion) {
    $$(".kpi-value[data-count]").forEach((el) => {
      const target = parseFloat(el.getAttribute("data-count") || "0");
      const decimals = Number(el.getAttribute("data-decimals") || 0);
      const suffix = el.getAttribute("data-suffix") || "";
      const duration = 1100;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const val = target * eased;
        el.textContent =
          decimals > 0
            ? val.toFixed(decimals)
            : Math.round(val).toLocaleString("en-IN") + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  /* ------------------------------------------------------------------------
     7. Skills Filter & Scroll Meter Animation
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion) {
    const meters = $$(".bar-fill, .skill-meter span");
    meters.forEach((m) => {
      const targetW = m.style.width;
      if (!targetW) return;
      m.setAttribute("data-target-width", targetW);
      m.style.width = "0%";
    });

    const meterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const targetW = entry.target.getAttribute("data-target-width");
            if (targetW) entry.target.style.width = targetW;
            meterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    meters.forEach((m) => meterObserver.observe(m));
  }

  const filterBtns = $$(".filter-btn");
  const skillCards = $$(".skill-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      skillCards.forEach((card) => {
        const cat = card.getAttribute("data-category");
        const match = filter === "all" || cat === filter;
        card.classList.toggle("hidden", !match);
      });
    });
  });

  /* ------------------------------------------------------------------------
     8. Interactive SQL & Insights Playground
     ------------------------------------------------------------------------ */
  const sqlDatasets = {
    attendance: {
      filename: "04_faculty_reports.sql",
      sql: `-- Compare pass/fail risk across the 75% mandatory attendance threshold
SELECT
  CASE WHEN attendance_pct < 75 THEN 'Defaulter (<75%)'
       ELSE 'Regular (>=75%)' END AS cohort,
  COUNT(*) AS students,
  ROUND(AVG(fail_flag) * 100, 2) AS fail_rate_pct
FROM student_performance
GROUP BY cohort
ORDER BY fail_rate_pct DESC;`,
      execTime: "3.8 ms • 2 rows",
      badge: "Fail Rate %",
      columns: ["Cohort", "Students", "Fail Rate"],
      rows: [
        ["Defaulter (<75%)", "49", "85.71%"],
        ["Regular (>=75%)", "201", "11.94%"]
      ],
      bars: [
        { label: "Defaulters (<75% Attendance)", value: 85.71, display: "85.71% Fail" },
        { label: "Regular (>=75% Attendance)", value: 11.94, display: "11.94% Fail" }
      ],
      takeaway: "Insight: Attendance defaulters are 7.1x more likely to fail end-semester exams — enabling early faculty intervention."
    },
    subjects: {
      filename: "03_analysis_queries.sql",
      sql: `-- Rank engineering subjects by average score & failure exposure
SELECT
  subject_name,
  ROUND(AVG(score), 2) AS avg_score,
  SUM(CASE WHEN score < 40 THEN 1 ELSE 0 END) AS failed_count
FROM subject_scores
GROUP BY subject_name
ORDER BY avg_score ASC
LIMIT 4;`,
      execTime: "4.5 ms • 4 rows",
      badge: "Avg Score %",
      columns: ["Subject", "Avg Score", "Failed"],
      rows: [
        ["Data Structures (DSA)", "58.32%", "30"],
        ["Operating Systems (OS)", "60.20%", "30"],
        ["Database Systems (DBMS)", "65.40%", "18"],
        ["Business Analytics", "70.85%", "9"]
      ],
      bars: [
        { label: "Data Structures (DSA)", value: 58.32, display: "58.32%" },
        { label: "Operating Systems (OS)", value: 60.20, display: "60.20%" },
        { label: "Database Systems (DBMS)", value: 65.40, display: "65.40%" },
        { label: "Business Analytics", value: 70.85, display: "70.85%" }
      ],
      takeaway: "Insight: DSA and OS represent the steepest academic bottlenecks (30 failures each) and were flagged for remedial tutorials."
    },
    categories: {
      filename: "03_revenue_aggregation.sql",
      sql: `-- Top merchandise categories by net delivered revenue (FY 2024)
SELECT
  category,
  COUNT(*) AS orders,
  ROUND(SUM(net_revenue) / 100000.0, 2) AS revenue_lakhs,
  ROUND(SUM(net_revenue) * 100.0 / SUM(SUM(net_revenue)) OVER(), 2) AS share_pct
FROM ecommerce_orders
WHERE status = 'Delivered'
GROUP BY category
ORDER BY revenue_lakhs DESC;`,
      execTime: "5.1 ms • 4 rows",
      badge: "Revenue Share %",
      columns: ["Category", "Orders", "Net (₹L)", "Share"],
      rows: [
        ["Home & Kitchen", "312", "₹11.55L", "38.31%"],
        ["Electronics", "224", "₹7.49L", "24.82%"],
        ["Fashion & Apparel", "285", "₹5.18L", "17.18%"],
        ["Beauty & Personal Care", "267", "₹2.69L", "8.91%"]
      ],
      bars: [
        { label: "Home & Kitchen (₹11.55L)", value: 38.31, display: "38.31%" },
        { label: "Electronics (₹7.49L)", value: 24.82, display: "24.82%" },
        { label: "Fashion & Apparel (₹5.18L)", value: 17.18, display: "17.18%" },
        { label: "Beauty & Care (₹2.69L)", value: 8.91, display: "8.91%" }
      ],
      takeaway: "Insight: Home & Kitchen + Electronics drive 63.13% of total net revenue; Beauty drives volume ideal for bundling."
    },
    payment: {
      filename: "04_order_to_delivery_analysis.sql",
      sql: `-- Audit fulfillment reliability across Prepaid vs Cash on Delivery (COD)
SELECT
  payment_group,
  ROUND(AVG(delivered_flag) * 100, 2) AS fulfillment_pct,
  ROUND(AVG(rto_or_cancel_flag) * 100, 2) AS failure_pct
FROM ecommerce_orders
GROUP BY payment_group
ORDER BY fulfillment_pct DESC;`,
      execTime: "3.4 ms • 2 rows",
      badge: "Fulfillment vs Failure",
      columns: ["Payment Mode", "Fulfilled", "Failure / RTO"],
      rows: [
        ["Prepaid (UPI / Cards)", "92.50%", "7.50%"],
        ["Cash on Delivery (COD)", "66.82%", "33.18%"]
      ],
      bars: [
        { label: "Prepaid Fulfillment Rate", value: 92.5, display: "92.50%" },
        { label: "COD Fulfillment Rate", value: 66.82, display: "66.82%" },
        { label: "COD Combined RTO + Cancel Risk", value: 33.18, display: "33.18%" }
      ],
      takeaway: "Insight: 78% of all returned merchandise came from COD orders; incentivizing UPI prepaid checkout lowers reverse-logistics loss."
    }
  };

  let activeQueryKey = "attendance";
  const sqlFilenameEl = $("#sql-filename");
  const sqlCodeEl = $("#sql-code");
  const sqlExecTimeEl = $("#sql-exec-time");
  const sqlVizBadgeEl = $("#sql-viz-badge");
  const sqlTableEl = $("#sql-result-table");
  const sqlChartEl = $("#sql-viz-chart");
  const sqlTakeawayEl = $("#sql-takeaway");

  function highlightSQL(sql) {
    const esc = sql
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    return esc
      .replace(/(--.*)$/gm, '<span class="sql-cmt">$1</span>')
      .replace(/('[^']*')/g, '<span class="sql-str">$1</span>')
      .replace(/\b(SELECT|FROM|WHERE|CASE|WHEN|THEN|ELSE|END|AS|GROUP BY|ORDER BY|ASC|DESC|LIMIT|OVER)\b/g, '<span class="sql-kw">$1</span>')
      .replace(/\b(COUNT|ROUND|AVG|SUM)\b/g, '<span class="sql-fn">$1</span>')
      .replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="sql-num">$1</span>');
  }

  function renderQuery(key, animate) {
    const q = sqlDatasets[key];
    if (!q || !sqlCodeEl) return;
    activeQueryKey = key;

    sqlFilenameEl.textContent = q.filename;
    sqlCodeEl.innerHTML = highlightSQL(q.sql);
    sqlExecTimeEl.textContent = q.execTime;
    sqlVizBadgeEl.textContent = q.badge;
    sqlTakeawayEl.textContent = q.takeaway;

    // Render Table
    const headHtml = `<tr>${q.columns.map((c) => `<th>${c}</th>`).join("")}</tr>`;
    const bodyHtml = q.rows
      .map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join("")}</tr>`)
      .join("");
    sqlTableEl.innerHTML = `<table class="data-table"><thead>${headHtml}</thead><tbody>${bodyHtml}</tbody></table>`;

    // Render Bars
    sqlChartEl.innerHTML = q.bars
      .map(
        (b) => `
        <div class="viz-row">
          <div class="viz-row-head">
            <span>${b.label}</span>
            <strong>${b.display}</strong>
          </div>
          <div class="viz-track">
            <div class="viz-bar" style="width: ${animate ? 0 : b.value}%"></div>
          </div>
        </div>`
      )
      .join("");

    if (animate) {
      requestAnimationFrame(() => {
        $$(".viz-bar", sqlChartEl).forEach((bar, i) => {
          bar.style.width = `${q.bars[i].value}%`;
        });
      });
    }
  }

  $$(".query-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".query-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderQuery(tab.getAttribute("data-query"), true);
    });
  });

  $("#run-sql-btn")?.addEventListener("click", () => {
    renderQuery(activeQueryKey, true);
    showToast("Query executed against local dataset");
  });

  $("#export-sql-csv")?.addEventListener("click", () => {
    const q = sqlDatasets[activeQueryKey];
    if (!q) return;
    const csvLines = [q.columns, ...q.rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csvLines], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeQueryKey}_query_result.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${activeQueryKey}_query_result.csv`);
  });

  renderQuery("attendance", false);

  /* ------------------------------------------------------------------------
     9. Project Case Study Modal
     ------------------------------------------------------------------------ */
  const caseModal = $("#case-modal");
  const modalBody = $("#modal-body");

  const projectDetails = {
    student: {
      title: "Student Performance Analysis Dashboard",
      stack: ["SQL", "Power BI", "MS Excel", "Python", "HTML/CSS/JS"],
      summary:
        "Audited academic performance across 250+ undergraduate students across 4 semesters & engineering streams. Built SQL cleaning pipelines, Excel summary workbooks, DAX measures for Power BI, and an interactive web dashboard.",
      metrics: [
        { label: "Students Audited", value: "250+" },
        { label: "Cohort Avg Score", value: "63.68%" },
        { label: "Cohort Attendance", value: "81.87%" },
        { label: "Overall Pass Rate", value: "73.6%" }
      ],
      findings: [
        "75% Attendance Cliff: Defaulters (<75% attendance) experienced an 85.71% failure rate vs 11.94% for regular students (7.1x higher risk).",
        "Subject Bottlenecks: Data Structures & Algorithms (58.32% avg) and Operating Systems (60.20% avg) accounted for the highest failure counts.",
        "Actionable Deliverable: Generated a high-risk remedial student list (42 students) and Faculty Review Summary Report."
      ],
      repo: "https://github.com/samikshavartak25/student-performance-dashboard"
    },
    ecommerce: {
      title: "E-Commerce Sales & Order-to-Delivery Analysis",
      stack: ["Python (Pandas)", "SQL", "MS Excel", "Chart.js"],
      summary:
        "Evaluated 1,250 order-level marketplace transactions across FY 2024 using Python (Pandas) and SQL window functions to measure MoM growth, category revenue share, and courier SLA compliance.",
      metrics: [
        { label: "Total Booked Orders", value: "1,250" },
        { label: "Net Delivered Revenue", value: "₹30,16,165" },
        { label: "Avg Order Value (AOV)", value: "₹2,781.90" },
        { label: "Avg Delivery Time", value: "4.36 Days" }
      ],
      findings: [
        "Q4 Festive Spike: October delivered +173.59% MoM revenue growth (₹5.35L); Oct–Nov drove 32.1% of annual revenue.",
        "Category Drivers: Home & Kitchen (38.31%) and Electronics (24.82%) generated 63.13% of net revenue.",
        "COD Risk Audit: COD orders faced a 33.18% combined failure rate (RTO + cancellations) vs 92.5%+ fulfillment on Prepaid UPI/Card orders."
      ],
      repo: "https://github.com/samikshavartak25/ecommerce-sales-analysis"
    }
  };

  $$(".open-case-study").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = projectDetails[btn.getAttribute("data-project")];
      if (!p || !modalBody) return;

      modalBody.innerHTML = `
        <span class="section-tag">CASE STUDY BREAKDOWN</span>
        <h2 id="modal-title" style="margin-bottom:12px;">${p.title}</h2>
        <div class="project-badges" style="margin-bottom:16px;">
          ${p.stack.map((s) => `<span style="background:rgba(34,211,238,0.12);color:var(--cyan);border:1px solid var(--border);padding:4px 10px;border-radius:999px;font-size:0.75rem;">${s}</span>`).join("")}
        </div>
        <p style="color:var(--text-muted);margin-bottom:18px;">${p.summary}</p>
        <div class="project-metrics-strip" style="grid-template-columns:repeat(4,1fr);margin-bottom:20px;">
          ${p.metrics.map((m) => `<div><strong>${m.value}</strong><span>${m.label}</span></div>`).join("")}
        </div>
        <h4 style="margin-bottom:10px;">Key Analytical Discoveries</h4>
        <ul class="project-bullets" style="margin-bottom:22px;">
          ${p.findings.map((f) => `<li>${f}</li>`).join("")}
        </ul>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <a class="btn btn-primary btn-sm" href="${p.repo}" target="_blank" rel="noopener">View on GitHub ↗</a>
          <button class="btn btn-glass btn-sm" type="button" id="modal-done-btn">Close</button>
        </div>
      `;
      caseModal.classList.add("open");
      caseModal.setAttribute("aria-hidden", "false");
      $("#modal-done-btn")?.addEventListener("click", closeCaseModal);
    });
  });

  function closeCaseModal() {
    caseModal.classList.remove("open");
    caseModal.setAttribute("aria-hidden", "true");
  }

  $("#close-modal")?.addEventListener("click", closeCaseModal);
  caseModal?.addEventListener("click", (e) => {
    if (e.target === caseModal) closeCaseModal();
  });

  /* ------------------------------------------------------------------------
     10. Command Palette (Ctrl + K)
     ------------------------------------------------------------------------ */
  const cmdModal = $("#cmd-modal");
  const cmdInput = $("#cmd-input");
  const cmdList = $("#cmd-list");

  const commands = [
    { label: "Jump to About & Education", hint: "Section", run: () => navigateTo("#about") },
    { label: "Jump to Skills & Tech Stack", hint: "Section", run: () => navigateTo("#skills") },
    { label: "Open Live SQL & Insights Lab", hint: "Interactive", run: () => navigateTo("#playground") },
    { label: "Jump to Projects Showcase", hint: "Section", run: () => navigateTo("#projects") },
    { label: "Jump to Achievements & Certifications", hint: "Section", run: () => navigateTo("#achievements") },
    { label: "Jump to Leadership & Clubs", hint: "Section", run: () => navigateTo("#leadership") },
    { label: "Jump to Contact / Hire", hint: "Section", run: () => navigateTo("#contact") },
    { label: "Open GitHub Profile (samikshavartak25)", hint: "External", run: () => window.open($(".github-link")?.href || "https://github.com/samikshavartak25", "_blank", "noopener") },
    { label: "Open LinkedIn Profile (Samiksha Vartak)", hint: "External", run: () => window.open($(".linkedin-link")?.href || "https://www.linkedin.com/in/samiksha-vartak-121245330/", "_blank", "noopener") },
    { label: "Toggle Dark / Light Theme", hint: "Action", run: toggleTheme },
    { label: "Copy Email (Vartaksamiksha376@gmail.com)", hint: "Clipboard", run: () => fallbackCopy("Vartaksamiksha376@gmail.com") },
    { label: "Ask Portfolio AI Assistant", hint: "Assistant", run: () => toggleAssistant(true) },
    { label: "Download Resume (PDF)", hint: "Resume", run: () => { const a = document.createElement("a"); a.href = "Samiksha_Prashant_Vartak_Resume.pdf"; a.download = "Samiksha_Prashant_Vartak_Resume.pdf"; a.click(); } },
    { label: "Print / Save Portfolio as PDF", hint: "Resume", run: () => window.print() }
  ];

  let filteredCmds = commands;
  let selectedIdx = 0;

  function navigateTo(hash) {
    const el = $(hash);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  function renderCommands() {
    if (!cmdList) return;
    cmdList.innerHTML = filteredCmds
      .map(
        (c, idx) =>
          `<button type="button" class="cmd-item ${idx === selectedIdx ? "selected" : ""}" data-idx="${idx}">
            <span>${c.label}</span>
            <span class="cmd-hint">${c.hint}</span>
          </button>`
      )
      .join("");

    $$(".cmd-item", cmdList).forEach((item) => {
      item.addEventListener("click", () => {
        const idx = Number(item.getAttribute("data-idx"));
        executeCmd(idx);
      });
    });
  }

  function executeCmd(idx) {
    const cmd = filteredCmds[idx];
    closeCmdPalette();
    if (cmd) cmd.run();
  }

  function openCmdPalette() {
    cmdModal.classList.add("open");
    cmdModal.setAttribute("aria-hidden", "false");
    cmdInput.value = "";
    filteredCmds = commands;
    selectedIdx = 0;
    renderCommands();
    setTimeout(() => cmdInput.focus(), 40);
  }

  function closeCmdPalette() {
    cmdModal.classList.remove("open");
    cmdModal.setAttribute("aria-hidden", "true");
  }

  $("#cmd-trigger")?.addEventListener("click", openCmdPalette);
  $("#open-cmd-footer")?.addEventListener("click", openCmdPalette);
  $("#close-cmd")?.addEventListener("click", closeCmdPalette);
  cmdModal?.addEventListener("click", (e) => {
    if (e.target === cmdModal) closeCmdPalette();
  });

  cmdInput?.addEventListener("input", () => {
    const q = cmdInput.value.trim().toLowerCase();
    filteredCmds = commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
    selectedIdx = 0;
    renderCommands();
  });

  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdModal.classList.contains("open")) closeCmdPalette();
      else openCmdPalette();
      return;
    }
    if (e.key === "Escape") {
      closeCmdPalette();
      closeCaseModal();
      toggleAssistant(false);
    }
    if (cmdModal.classList.contains("open")) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % Math.max(1, filteredCmds.length);
        renderCommands();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + filteredCmds.length) % Math.max(1, filteredCmds.length);
        renderCommands();
      } else if (e.key === "Enter") {
        e.preventDefault();
        executeCmd(selectedIdx);
      }
    }
  });

  /* ------------------------------------------------------------------------
     11. Interactive Portfolio Assistant
     ------------------------------------------------------------------------ */
  const assistantDrawer = $("#assistant-drawer");
  const assistantMessages = $("#assistant-messages");
  const assistantInput = $("#assistant-input");

  function toggleAssistant(force) {
    const open = typeof force === "boolean" ? force : !assistantDrawer.classList.contains("open");
    assistantDrawer.classList.toggle("open", open);
    assistantDrawer.setAttribute("aria-hidden", String(!open));
    if (open) setTimeout(() => assistantInput?.focus(), 60);
  }

  $("#assistant-fab")?.addEventListener("click", () => toggleAssistant());
  $("#open-assistant-hero")?.addEventListener("click", () => toggleAssistant(true));
  $("#close-assistant")?.addEventListener("click", () => toggleAssistant(false));

  function getAssistantReply(query) {
    const q = query.toLowerCase();
    if (q.includes("achiev") || q.includes("award") || q.includes("win") || q.includes("cert") || q.includes("anna") || q.includes("voice") || q.includes("technoparv") || q.includes("apti") || q.includes("atingi")) {
      return "Samiksha won the <strong>PBL Competition</strong> with <em>ANNA SETU – A Surplus Food Distribution System</em>, presented a Python <strong>Voice Assistant</strong> at a National Level Project Exhibition, competed in <strong>Hunting Code (TECHNOPARV-2K25)</strong> &amp; <strong>APTIGENIUS</strong>, and completed certifications in <strong>Power BI Micro Course</strong> and <strong>Digital Safety &amp; Security (atingi)</strong>.";
    }
    if (q.includes("project") || q.includes("dashboard") || q.includes("ecommerce") || q.includes("student")) {
      return "Samiksha built two end-to-end analytics projects: (1) <strong>Student Performance Analysis Dashboard</strong> (SQL, Power BI, Excel — audited 250+ students and uncovered an 85.71% fail rate among <75% attendance defaulters), and (2) <strong>E-Commerce Sales Data Analysis</strong> (Python Pandas, SQL, Excel — analyzed 1,250 orders, ₹30.16L net revenue, and COD 33.18% failure risk).";
    }
    if (q.includes("skill") || q.includes("tech") || q.includes("sql") || q.includes("python") || q.includes("power bi") || q.includes("excel")) {
      return "Her <strong>Technical stack</strong> includes SQL, Power BI, MS Excel (VLOOKUP, Pivot Tables, Dashboards), Python (Pandas), HTML, and CSS. Her <strong>Analytical &amp; Professional skills</strong> cover Process Analysis, Data Analysis, Documentation, Leadership, Presentation Skills, and Team Collaboration.";
    }
    if (q.includes("edu") || q.includes("cgpa") || q.includes("college") || q.includes("degree") || q.includes("btech") || q.includes("tkiet")) {
      return "Samiksha is a Third-Year <strong>B.Tech in Computer Science and Business Systems (CSBS)</strong> student at <strong>TKIET, Warananagar</strong> (Expected Graduation: <strong>2028</strong>) with a <strong>CGPA of 7.86</strong>. She scored <strong>80%</strong> in 10th (SSC) and <strong>60%</strong> in 12th (HSC).";
    }
    if (q.includes("lead") || q.includes("club") || q.includes("extra") || q.includes("codbyte") || q.includes("logicode")) {
      return "She holds three campus leadership roles: <strong>Head of Documentation</strong> at CodByte Coding Club, <strong>Event Management Member</strong> at LogiCode Club, and <strong>Discipline Head</strong> at the Student Association Club.";
    }
    if (q.includes("contact") || q.includes("email") || q.includes("phone") || q.includes("location") || q.includes("hire") || q.includes("github") || q.includes("linkedin")) {
      return "You can reach Samiksha in Palghar, Maharashtra at <strong>Vartaksamiksha376@gmail.com</strong> or <strong>+91 7721926993</strong>, connect on <strong>LinkedIn</strong> (samiksha-vartak-121245330), or view her code at <strong>github.com/samikshavartak25</strong>. She speaks English, Hindi, and Marathi fluently.";
    }
    if (q.includes("lang")) {
      return "Samiksha is fluent in three languages: <strong>English, Hindi, and Marathi</strong>.";
    }
    return "Great question! You can explore her <strong>Projects</strong>, try the <strong>Live SQL Lab</strong> above, or ask me specifically about her <em>CGPA &amp; Education</em>, <em>SQL/Power BI Skills</em>, <em>Leadership Roles</em>, or <em>Contact details</em>.";
  }

  function appendChat(text, who) {
    const div = document.createElement("div");
    div.className = `msg ${who}`;
    div.innerHTML = text;
    assistantMessages.appendChild(div);
    assistantMessages.scrollTop = assistantMessages.scrollHeight;
  }

  function handleAsk(text) {
    const clean = text.trim();
    if (!clean) return;
    appendChat(clean.replace(/</g, "&lt;"), "user");
    setTimeout(() => appendChat(getAssistantReply(clean), "bot"), 220);
  }

  $("#assistant-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    handleAsk(assistantInput.value);
    assistantInput.value = "";
  });

  $$(".quick-q").forEach((btn) => {
    btn.addEventListener("click", () => handleAsk(btn.getAttribute("data-q") || btn.textContent));
  });

  /* ------------------------------------------------------------------------
     12. Contact Form Mailto Composer
     ------------------------------------------------------------------------ */
  $("#contact-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#sender-name").value.trim();
    const email = $("#sender-email").value.trim();
    const msg = $("#sender-message").value.trim();
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Hi Samiksha,\n\n${msg}\n\nBest regards,\n${name} (${email})`);
    window.location.href = `mailto:Vartaksamiksha376@gmail.com?subject=${subject}&body=${body}`;
    showToast("Opening email client with your message...");
  });
})();
