// Controller chính — Xưởng Nhúng ATmega328P Silicon Precision Workbench
(() => {
  const STORAGE_KEY = "xn_dc_encoder_checks_v1";
  const THEME_KEY = "xn_dc_encoder_theme_v1";
  const LAST_LESSON_KEY = "xn_last_lesson_v1";
  const data = window.CourseData;

  const ICONS = {
    sun: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    moon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
    book: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`,
    pin: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
    home: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
    copy: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    search: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`
  };

  let checkedMap = {};
  try { checkedMap = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch {}
  let sidebarFilter = "";
  const collapsedGroups = new Set();

  const sidebarEl = document.getElementById("sidebar");
  const mainEl = document.getElementById("main");
  const toastEl = document.getElementById("toast");
  const backdropEl = document.getElementById("sidebar-backdrop");

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove("show"), 2000);
  }

  function escapeHtml(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // Lightweight AVR C / C++ syntax highlighter
  function highlightC(code) {
    const tokens = [];
    const stash = (cls, raw) => {
      const id = `\u0000T${tokens.length}\u0000`;
      tokens.push(`<span class="${cls}">${escapeHtml(raw)}</span>`);
      return id;
    };

    let s = String(code ?? "");
    // 1. Stash comments and strings first
    s = s.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, m => stash("tok-cmt", m));
    s = s.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, m => stash("tok-str", m));
    // 2. Escape remaining HTML
    s = escapeHtml(s);
    // 3. Preprocessor lines
    s = s.replace(/^(\s*#\s*(?:define|include|ifdef|ifndef|endif)\b[^\n]*)/gm, `<span class="tok-pre">$1</span>`);
    // 4. AVR registers & ISR macros
    s = s.replace(/\b(DDR[BCD]|PORT[BCD]|PIN[BCD]|P[BCD][0-7]|TCCR[012][ABC]|TCNT[012]|OCR[012][AB]|ICR1|TIMSK[012]|TIFR[012]|EICRA|EIMSK|EIFR|PCICR|PCIFR|PCMSK[012]|PCINT\d+|PCIE[012]|ISC[01][01]|INT[01]|INTF[01]|COM[012][AB][01]|WGM[012][0-3]|CS[012][0-2]|OCIE[012][AB]|OCF[012][AB]|ADMUX|ADCSRA|ADCSRB|ADCL|ADCH|ADC|DIDR0|REFS[01]|ADEN|ADSC|ADPS[0-2]|UBRR0[HL]?|UCSR0[ABC]|UDR0|RXEN0|TXEN0|RXCIE0|UDRE0|UCSZ0[01]|TWBR|TWCR|TWSR|TWDR|TWAR|TWEN|TWINT|TWSTA|TWSTO|SPCR|SPSR|SPDR|SPE|MSTR|SPR[01]|SPIF|EEAR|EEDR|EECR|EEPE|EEMPE|EERE|SREG|MCUCR|CLKPR|F_CPU|ISR|sei|cli)\b/g, `<span class="tok-reg">$1</span>`);
    // 5. C keywords & types
    s = s.replace(/\b(void|int|char|float|double|const|static|volatile|typedef|enum|struct|if|else|for|while|return|uint8_t|uint16_t|uint32_t|int8_t|int16_t|int32_t)\b/g, `<span class="tok-kw">$1</span>`);
    // 6. Hex & numeric literals
    s = s.replace(/\b(0x[0-9A-Fa-f]+|0b[01]+|\d+(?:\.\d+)?[ULf]*)\b/g, `<span class="tok-num">$1</span>`);
    // 7. Restore stashed comments & strings
    s = s.replace(/\u0000T(\d+)\u0000/g, (_, idx) => tokens[Number(idx)]);
    return s;
  }

  function saveChecks() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedMap)); } catch {}
    updateProgressUI();
    renderSidebar(getCurrentRoute());
  }

  function isLessonDone(lesson) {
    return lesson.tinkercad.checks.every((_, idx) => Boolean(checkedMap[`${lesson.id}_${idx}`]));
  }

  function updateProgressUI() {
    let total = 0, done = 0;
    data.lessons.forEach(l => {
      l.tinkercad.checks.forEach((_, idx) => {
        total++;
        if (checkedMap[`${l.id}_${idx}`]) done++;
      });
    });
    const pct = total ? Math.round((done / total) * 100) : 0;
    document.getElementById("progress-ring").style.setProperty("--value", `${pct}%`);
    document.getElementById("progress-text").textContent = `${pct}%`;
  }

  function getCurrentRoute() {
    return (location.hash || "#overview").replace(/^#/, "") || "overview";
  }

  function closeMobileMenu() {
    sidebarEl.classList.remove("open");
    backdropEl.classList.remove("open");
  }

  // ---------- Sidebar with Collapsible Phases + Filter ----------
  function renderSidebar(route) {
    const groups = [];
    data.lessons.forEach(l => {
      let g = groups.find(x => x.name === l.group);
      if (!g) { g = { name: l.group, items: [] }; groups.push(g); }
      g.items.push(l);
    });

    const q = sidebarFilter.trim().toLowerCase();
    const activeLesson = data.lessons.find(l => l.id === route);

    sidebarEl.innerHTML = `
      <div class="sidebar-search">
        ${ICONS.search}
        <input type="search" id="sidebar-filter-input" placeholder="Lọc nhanh 26 bài..." value="${escapeHtml(sidebarFilter)}">
      </div>
      <div class="sidebar-section-label">Điều hướng chính</div>
      <a href="#overview" class="nav-item ${route === "overview" ? "active" : ""}">
        <span class="nav-num">${ICONS.home}</span>
        <span><span class="nav-title">Tổng quan &amp; 10 Ngoại vi</span><span class="nav-sub">Dự án Quạt Thông minh</span></span>
      </a>
      <a href="#datasheet" class="nav-item ${route === "datasheet" || route.startsWith("ds/") ? "active" : ""}">
        <span class="nav-num">${ICONS.book}</span>
        <span><span class="nav-title">Datasheet DS40002061B</span><span class="nav-sub">13 Chương · 158 Trang gốc</span></span>
      </a>
      <a href="#pinout" class="nav-item ${route === "pinout" ? "active" : ""}">
        <span class="nav-num">${ICONS.pin}</span>
        <span><span class="nav-title">Sơ đồ chân chuẩn</span><span class="nav-sub">0 xung đột chân</span></span>
      </a>

      ${groups.map(g => {
        const filtered = q
          ? g.items.filter(l => (l.shortTitle + " " + l.title + " " + l.peripherals.join(" ")).toLowerCase().includes(q))
          : g.items;
        if (!filtered.length) return "";
        const doneCnt = g.items.filter(isLessonDone).length;
        const hasActive = activeLesson && activeLesson.group === g.name;
        const isCollapsed = !q && !hasActive && collapsedGroups.has(g.name);
        return `
          <div class="phase-accordion">
            <button type="button" class="phase-toggle" data-phase="${escapeHtml(g.name)}">
              <span>${escapeHtml(g.name)}</span>
              <span class="phase-meta-pill ${doneCnt === g.items.length ? "all-done" : ""}">${doneCnt}/${g.items.length}</span>
            </button>
            <div class="phase-list ${isCollapsed ? "collapsed" : ""}">
              ${filtered.map(l => {
                const done = isLessonDone(l);
                return `
                  <a href="#${l.id}" class="nav-item ${route === l.id ? "active" : ""} ${done ? "done" : ""}">
                    <span class="nav-num">${done ? "✓" : l.num}</span>
                    <span>
                      <span class="nav-title">${escapeHtml(l.shortTitle)}</span>
                      <span class="nav-sub">${l.peripherals.slice(0, 2).join(" · ")}${l.peripherals.length > 2 ? "…" : ""}</span>
                    </span>
                  </a>
                `;
              }).join("")}
            </div>
          </div>
        `;
      }).join("")}
    `;

    const filterInput = document.getElementById("sidebar-filter-input");
    if (filterInput) {
      filterInput.addEventListener("input", () => {
        sidebarFilter = filterInput.value;
        const pos = filterInput.selectionStart;
        renderSidebar(route);
        const reInput = document.getElementById("sidebar-filter-input");
        if (reInput) { reInput.focus(); reInput.setSelectionRange(pos, pos); }
      });
    }

    sidebarEl.querySelectorAll(".phase-toggle").forEach(btn => {
      btn.addEventListener("click", () => {
        const name = btn.dataset.phase;
        if (collapsedGroups.has(name)) collapsedGroups.delete(name);
        else collapsedGroups.add(name);
        renderSidebar(route);
      });
    });

    sidebarEl.querySelectorAll("a.nav-item").forEach(a => {
      a.addEventListener("click", closeMobileMenu);
    });

    document.querySelectorAll(".top-links a").forEach(a => {
      const target = a.dataset.nav;
      const isAct = (target === "overview" && route === "overview")
        || (target === "datasheet" && (route === "datasheet" || route.startsWith("ds/")))
        || (target === "pinout" && route === "pinout")
        || (target === "lessons" && route.startsWith("lesson-"));
      a.classList.toggle("active", isAct);
    });
  }

  // ---------- Overview Dashboard ----------
  function renderOverview() {
    window.Simulators.stopActive();
    const lastId = (() => { try { return localStorage.getItem(LAST_LESSON_KEY); } catch { return null; } })();
    const lastLesson = data.lessons.find(l => l.id === lastId);
    const doneLessons = data.lessons.filter(isLessonDone).length;

    mainEl.innerHTML = `
      <section class="hero-card">
        <span class="eyebrow">Microchip DS40002061B Verbatim · Bare-metal C · Tinkercad &amp; Microchip Studio</span>
        <h1>Học ATmega328P trực tiếp từ Datasheet gốc — 10 Ngoại vi &amp; Quạt Thông minh</h1>
        <p class="lead">
          Mọi kiến thức thanh ghi, bảng chân lý, công thức và chú ý đều trích xuất <strong>nguyên văn 100% từ file <code>ATmega328P.pdf</code></strong>,
          kết hợp trực tiếp với <strong>26 bài thực hành Tinkercad &amp; Microchip Studio</strong> (mỗi bài 1 lệnh) để hoàn thiện dự án <strong>Quạt Làm mát Thông minh</strong>.
        </p>
        <div class="btn-row">
          ${lastLesson
            ? `<a href="#${lastLesson.id}" class="btn primary">Tiếp tục Bài ${lastLesson.num}: ${escapeHtml(lastLesson.shortTitle)} →</a>`
            : `<a href="#lesson-1" class="btn primary">Bắt đầu Bài 01 (Datasheet + Thực hành) →</a>`}
          <a href="#datasheet" class="btn secondary">Thư viện Datasheet gốc (13 Chương)</a>
          <a href="#pinout" class="btn secondary">Sơ đồ chân chuẩn</a>
        </div>
      </section>

      <section class="metrics-strip">
        <div class="metric-tile">
          <small>Tài liệu Datasheet gốc</small>
          <strong>158 trang</strong>
          <span>13 chương DS40002061B</span>
        </div>
        <div class="metric-tile">
          <small>Sơ đồ &amp; Bảng chính hãng</small>
          <strong>60 · 85</strong>
          <span>Thanh ghi &amp; Bảng đầy đủ</span>
        </div>
        <div class="metric-tile">
          <small>Chú ý &amp; Sơ đồ PDF</small>
          <strong>42 · 22</strong>
          <span>Note/Caution &amp; Biểu đồ</span>
        </div>
        <div class="metric-tile">
          <small>Tiến độ thực hành</small>
          <strong>${doneLessons}/${data.lessons.length}</strong>
          <span>Bài hoàn thành checklist</span>
        </div>
      </section>

      <section class="card">
        <h2>Bản đồ 10 Ngoại vi trong Dự án Quạt Thông minh</h2>
        <p style="font-size:14px;color:var(--muted);margin-bottom:14px">Bấm vào từng ngoại vi để mở bài thực hành và tài liệu Datasheet gốc tương ứng.</p>
        <div class="grid-2">
          ${data.peripherals.map(p => {
            const n = p.lessonId.replace("lesson-", "").padStart(2, "0");
            return `
              <a href="#${p.lessonId}" class="periph-card">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <span class="badge ${p.badge}">${escapeHtml(p.name)}</span>
                  <span style="font:700 12px var(--mono);color:var(--accent)">Bài ${n} →</span>
                </div>
                <p>${escapeHtml(p.basics)}</p>
                <div class="periph-app"><strong>Ứng dụng:</strong> ${escapeHtml(p.app)}</div>
              </a>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }

  // ---------- Master Pinout ----------
  function renderPinout() {
    window.Simulators.stopActive();
    mainEl.innerHTML = `
      <section class="hero-card">
        <span class="eyebrow">Hardware Pin Allocation · Zero Pin Conflict</span>
        <h1>Sơ đồ chân ATmega328P chuẩn cho toàn bộ 10 Ngoại vi</h1>
        <p class="lead">
          Phân bổ cố định từ Bài 01 đến Bài 26 giúp bạn lắp nối tiếp trên cùng một mạch Tinkercad mà không xung đột giữa
          <code>PWM</code>, <code>INT0</code>, <code>PCINT2</code>, <code>ADC</code>, <code>USART0</code>, <code>TWI (I2C)</code> và <code>SPI</code>.
        </p>
        <div class="btn-row">
          <a href="#ds/ch-pinout" class="btn secondary">Xem Section 1 Datasheet (Sơ đồ chân PDIP gốc) →</a>
        </div>
      </section>

      <section class="card">
        <h2>Bảng ánh xạ chân chuẩn (Master Pinout)</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Chân ATmega328P</th><th>Chân Arduino Uno</th><th>Ngoại vi</th><th>Vai trò trong Quạt Thông minh</th></tr>
            </thead>
            <tbody>
              ${data.masterPinout.map(row => `
                <tr>
                  <td><code>${escapeHtml(row.avr)}</code></td>
                  <td><strong>${escapeHtml(row.uno)}</strong></td>
                  <td><span class="badge accent">${escapeHtml(row.peripheral)}</span></td>
                  <td>${escapeHtml(row.role)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  // ---------- Lesson Workbench (Tabbed + 2-Col Practice Split) ----------
  function renderLesson(lessonId) {
    const idx = data.lessons.findIndex(l => l.id === lessonId);
    if (idx === -1) { renderOverview(); return; }
    const lesson = data.lessons[idx];
    const prev = data.lessons[idx - 1];
    const next = data.lessons[idx + 1];

    try { localStorage.setItem(LAST_LESSON_KEY, lesson.id); } catch {}

    const dsStats = window.DatasheetUI ? window.DatasheetUI.getLessonDatasheetStats(lesson.datasheetRefs) : { regs: 0, tbls: 0, notes: 0 };
    const checkedCount = lesson.tinkercad.checks.filter((_, ci) => checkedMap[`${lesson.id}_${ci}`]).length;
    const totalChecks = lesson.tinkercad.checks.length;

    mainEl.innerHTML = `
      <section class="hero-card">
        <span class="eyebrow">${escapeHtml(lesson.group)} · Bài ${lesson.num} / ${String(data.lessons.length).padStart(2, "0")}</span>
        <h1>${escapeHtml(lesson.title)}</h1>
        <p class="lead">${escapeHtml(lesson.summary)}</p>
        <div class="tag-row">
          ${lesson.peripherals.map(p => `<span class="badge accent">${escapeHtml(p)}</span>`).join("")}
          <span class="badge cyan">${dsStats.regs} thanh ghi · ${dsStats.tbls} bảng · ${dsStats.notes} Note (DS40002061B)</span>
          <span class="badge ${checkedCount === totalChecks ? "green" : "amber"}" id="lesson-check-badge">${checkedCount}/${totalChecks} kiểm chứng Tinkercad</span>
        </div>
      </section>

      <div class="workspace-tabs" role="tablist" aria-label="Chế độ xem bài học">
        <button type="button" class="ws-tab active" data-ws="datasheet">1. Datasheet gốc <span class="ws-count">${dsStats.regs + dsStats.tbls}</span></button>
        <button type="button" class="ws-tab" data-ws="practice">2. Mạch &amp; Code Tinkercad <span class="ws-count">${checkedCount}/${totalChecks}</span></button>
        <button type="button" class="ws-tab" data-ws="verify">3. ${lesson.simulator ? "Mô phỏng &amp; " : ""}Trắc nghiệm</button>
        <button type="button" class="ws-tab" data-ws="all">Xem tất cả</button>
      </div>

      <!-- PANE 1: VERBATIM DATASHEET -->
      <div class="ws-pane" data-pane="datasheet">
        <section class="card" style="padding:18px 20px">
          <h2 style="margin-bottom:6px">Tài liệu gốc trích nguyên văn từ ATmega328P.pdf (DS40002061B)</h2>
          <p style="font-size:13.5px;color:var(--muted);margin-bottom:14px">
            Đọc đầy đủ sơ đồ bit thanh ghi (<code>Read/Write</code>, <code>Initial Value</code>), bảng chân lý/chế độ, công thức, <code>Note:</code>/<code>Caution:</code> và sơ đồ PDF trước khi thực hành.
          </p>
          ${window.DatasheetUI && lesson.datasheetRefs
            ? window.DatasheetUI.renderLessonDatasheet(lesson.datasheetRefs)
            : `<div class="prose">${lesson.theoryHtml}</div>`}
        </section>
      </div>

      <!-- PANE 2: TINKERCAD WIRING + CODE (2-COLUMN WORKBENCH) -->
      <div class="ws-pane is-hidden" data-pane="practice">
        <div class="practice-split">
          <div>
            <section class="card">
              <h2>Linh kiện &amp; Sơ đồ nối mạch Tinkercad</h2>
              <div class="info-box" style="margin-bottom:12px">
                <strong style="font-size:13px">Linh kiện cần kéo ra:</strong>
                <div class="tag-row" style="margin-top:7px">
                  ${lesson.tinkercad.parts.map(p => `<span class="badge">${escapeHtml(p)}</span>`).join("")}
                </div>
              </div>
              <div class="table-wrap">
                <table>
                  <thead><tr><th>Linh kiện / Chân</th><th>Chân Arduino Uno</th><th>Ghi chú</th></tr></thead>
                  <tbody>
                    ${lesson.tinkercad.wiring.map(w => `
                      <tr>
                        <td><strong>${escapeHtml(w[0])}</strong></td>
                        <td><code>${escapeHtml(w[1])}</code></td>
                        <td>${escapeHtml(w[2])}</td>
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              </div>
            </section>

            <section class="card">
              <h2>Checklist tự kiểm chứng trên Tinkercad</h2>
              <p style="font-size:13.5px;color:var(--muted)">Chạy mô phỏng và đánh dấu khi quan sát đúng kết quả:</p>
              <ul class="checklist">
                ${lesson.tinkercad.checks.map((text, ci) => {
                  const key = `${lesson.id}_${ci}`;
                  const isChecked = Boolean(checkedMap[key]);
                  return `
                    <li class="check-item ${isChecked ? "checked" : ""}" data-check-key="${key}">
                      <input type="checkbox" ${isChecked ? "checked" : ""} aria-label="Kiểm tra mục ${ci + 1}">
                      <span>${escapeHtml(text)}</span>
                    </li>
                  `;
                }).join("")}
              </ul>
            </section>
          </div>

          <div class="sticky-code-col">
            <section class="card" style="padding:16px">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap">
                <h2 style="margin:0">Code thực hành (Bare-metal AVR)</h2>
                <span class="badge purple">ATmega328P · 16 MHz</span>
              </div>
              <div class="code-panel">
                <div class="code-toolbar">
                  <div class="code-tabs">
                    <button class="code-tab active" data-code-tab="tinkercad">Tinkercad (C++)</button>
                    <button class="code-tab" data-code-tab="microchip">Microchip Studio (C)</button>
                  </div>
                  <button class="copy-btn" id="copy-code-btn">${ICONS.copy} Copy Code</button>
                </div>
                <pre class="code-pre"><code id="code-display" style="background:none;color:inherit;padding:0">${highlightC(lesson.tinkercad.codeTinkercad)}</code></pre>
              </div>
            </section>
          </div>
        </div>
      </div>

      <!-- PANE 3: SIMULATOR & QUIZ -->
      <div class="ws-pane is-hidden" data-pane="verify">
        ${lesson.simulator ? `
          <section class="card">
            <h2>Mô phỏng tương tác trực tiếp</h2>
            <div class="sim-box" id="sim-container"></div>
          </section>
        ` : ""}
        <section class="card">
          <h2>Kiểm tra nhanh kiến thức Datasheet</h2>
          <div class="quiz-box">
            <div class="quiz-q">${escapeHtml(lesson.quiz.q)}</div>
            <div class="quiz-opts">
              ${lesson.quiz.options.map((opt, oi) => `
                <button class="quiz-opt" data-opt="${oi}">${String.fromCharCode(65 + oi)}. ${escapeHtml(opt)}</button>
              `).join("")}
            </div>
            <div class="quiz-feedback" id="quiz-feedback"></div>
          </div>
        </section>
      </div>

      <div class="lesson-footer">
        ${prev ? `<a href="#${prev.id}" class="btn secondary">← Bài ${prev.num}: ${escapeHtml(prev.shortTitle)}</a>` : `<a href="#overview" class="btn secondary">← Tổng quan</a>`}
        ${next ? `<a href="#${next.id}" class="btn primary">Sang Bài ${next.num}: ${escapeHtml(next.shortTitle)} →</a>` : `<a href="#datasheet" class="btn primary">Mở Thư viện Datasheet ★</a>`}
      </div>
    `;

    // Workspace Tabs Controller
    let simMounted = false;
    function setWsTab(mode) {
      mainEl.querySelectorAll(".ws-tab").forEach(b => b.classList.toggle("active", b.dataset.ws === mode));
      mainEl.querySelectorAll(".ws-pane").forEach(p => {
        const show = mode === "all" || p.dataset.pane === mode;
        p.classList.toggle("is-hidden", !show);
      });
      if ((mode === "verify" || mode === "all") && lesson.simulator && !simMounted) {
        window.Simulators.mount(lesson.simulator, document.getElementById("sim-container"));
        simMounted = true;
      }
    }
    mainEl.querySelectorAll(".ws-tab").forEach(btn => {
      btn.addEventListener("click", () => setWsTab(btn.dataset.ws));
    });

    // Code Tabs & Copy
    let activeCode = lesson.tinkercad.codeTinkercad;
    const codeDisplay = document.getElementById("code-display");
    mainEl.querySelectorAll(".code-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        mainEl.querySelectorAll(".code-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        activeCode = tab.dataset.codeTab === "tinkercad"
          ? lesson.tinkercad.codeTinkercad
          : lesson.tinkercad.codeMicrochip;
        codeDisplay.innerHTML = highlightC(activeCode);
      });
    });

    document.getElementById("copy-code-btn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(activeCode);
        showToast("Đã copy code vào Clipboard!");
      } catch {
        showToast("Hãy bôi đen và nhấn Ctrl+C để copy.");
      }
    });

    // Checklist binding
    mainEl.querySelectorAll(".check-item").forEach(li => {
      const cb = li.querySelector("input");
      const key = li.dataset.checkKey;
      const toggle = (val) => {
        checkedMap[key] = val;
        cb.checked = val;
        li.classList.toggle("checked", val);
        saveChecks();
        const doneNow = lesson.tinkercad.checks.filter((_, ci) => checkedMap[`${lesson.id}_${ci}`]).length;
        const badge = document.getElementById("lesson-check-badge");
        if (badge) {
          badge.textContent = `${doneNow}/${totalChecks} kiểm chứng Tinkercad`;
          badge.className = `badge ${doneNow === totalChecks ? "green" : "amber"}`;
        }
        const tabCnt = mainEl.querySelector('[data-ws="practice"] .ws-count');
        if (tabCnt) tabCnt.textContent = `${doneNow}/${totalChecks}`;
      };
      li.addEventListener("click", (e) => { if (e.target !== cb) toggle(!cb.checked); });
      cb.addEventListener("change", () => toggle(cb.checked));
    });

    // Quiz binding
    const fb = document.getElementById("quiz-feedback");
    mainEl.querySelectorAll(".quiz-opt").forEach(btn => {
      btn.addEventListener("click", () => {
        const chosen = Number(btn.dataset.opt);
        mainEl.querySelectorAll(".quiz-opt").forEach(b => b.classList.remove("correct", "wrong"));
        if (chosen === lesson.quiz.answer) {
          btn.classList.add("correct");
          fb.style.color = "var(--emerald)";
          fb.textContent = "✓ " + lesson.quiz.explain;
        } else {
          btn.classList.add("wrong");
          fb.style.color = "var(--rose)";
          fb.textContent = "✕ Chưa đúng — đối chiếu lại bảng trong Tab 1 (Datasheet gốc) rồi chọn lại nhé!";
        }
      });
    });

    bindDatasheetInteractions();
  }

  // Bind Section Jump Pills & Lightbox Figure Buttons inside mainEl
  function bindDatasheetInteractions() {
    mainEl.querySelectorAll("[data-jump]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.getElementById(btn.dataset.jump);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    mainEl.querySelectorAll("[data-lightbox-src]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.getElementById("lightbox-img").src = btn.dataset.lightboxSrc;
        document.getElementById("lightbox-title").textContent = btn.dataset.lightboxTitle || "";
        document.getElementById("lightbox-pdf").href = btn.dataset.lightboxPdf || "#";
        document.getElementById("lightbox-modal").hidden = false;
      });
    });
  }

  // ---------- Global Command Palette (Ctrl + K) ----------
  const cmdModal = document.getElementById("cmd-modal");
  const cmdInput = document.getElementById("cmd-input");
  const cmdResults = document.getElementById("cmd-results");

  function openCmd() {
    cmdModal.hidden = false;
    cmdInput.value = "";
    renderCmdResults("");
    setTimeout(() => cmdInput.focus(), 10);
  }
  function closeCmd() { cmdModal.hidden = true; }

  function renderCmdResults(q) {
    const ql = q.trim().toLowerCase();
    const db = window.DatasheetUI.getDB();

    if (!ql) {
      cmdResults.innerHTML = `
        <div class="cmd-group-label">Lối tắt nhanh</div>
        <a href="#datasheet" class="cmd-hit"><div><strong>Thư viện Datasheet DS40002061B</strong><small>13 chương · 158 trang · 60 thanh ghi · 85 bảng</small></div><span class="badge accent">PDF</span></a>
        <a href="#pinout" class="cmd-hit"><div><strong>Sơ đồ chân chuẩn ATmega328P</strong><small>Không xung đột giữa 10 ngoại vi</small></div><span class="badge">Pinout</span></a>
        <a href="#lesson-9" class="cmd-hit"><div><strong>Bài 09 · TCCR0A (Fast PWM)</strong><small>Tables 15-2..15-8 + Oscilloscope Tinkercad</small></div><span class="badge cyan">PWM</span></a>
        <a href="#lesson-12" class="cmd-hit"><div><strong>Bài 12 · EICRA &amp; INT0</strong><small>Tables 13-1, 13-2 + External Interrupt</small></div><span class="badge rose">INT</span></a>
        <a href="#lesson-26" class="cmd-hit"><div><strong>Bài 26 · BTL Quạt Thông minh</strong><small>Tổng hợp 10 ngoại vi hoàn chỉnh</small></div><span class="badge green">BTL</span></a>
      `;
      cmdResults.querySelectorAll("a").forEach(a => a.addEventListener("click", closeCmd));
      return;
    }

    const re = new RegExp(`(${q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig");
    const lessonHits = data.lessons.filter(l =>
      (l.title + " " + l.shortTitle + " " + l.summary + " " + l.peripherals.join(" ")).toLowerCase().includes(ql)
    ).slice(0, 6);

    const dsHits = [];
    for (const c of db.chapters) {
      for (const it of c.items) {
        let txt = "";
        if (it.type === "reg_card") txt = `${it.name} ${it.addr} ${(it.bits || []).join(" ")}`;
        else if (it.type === "h2" || it.type === "h3") txt = it.text;
        else if (it.type === "table") txt = (it.rows || []).map(r => r.join(" | ")).join(" ; ");
        else if (it.text) txt = it.text;
        if (txt && txt.toLowerCase().includes(ql)) {
          dsHits.push({ ch: c, it, txt });
          if (dsHits.length >= 10) break;
        }
      }
      if (dsHits.length >= 10) break;
    }

    let html = "";
    if (lessonHits.length) {
      html += `<div class="cmd-group-label">Bài thực hành (${lessonHits.length})</div>`;
      html += lessonHits.map(l => `
        <a href="#${l.id}" class="cmd-hit">
          <div>
            <strong>Bài ${l.num} · ${escapeHtml(l.title).replace(re, "<mark>$1</mark>")}</strong>
            <small>${escapeHtml(l.summary).slice(0, 110)}…</small>
          </div>
          <span class="badge accent">${escapeHtml(l.peripherals[0] || "")}</span>
        </a>
      `).join("");
    }
    if (dsHits.length) {
      html += `<div class="cmd-group-label">Datasheet DS40002061B (${dsHits.length})</div>`;
      html += dsHits.map(h => {
        const idx = h.txt.toLowerCase().indexOf(ql);
        const snip = h.txt.slice(Math.max(0, idx - 35), idx + 115);
        return `
          <a href="#ds/${h.ch.id}" class="cmd-hit">
            <div>
              <strong>${escapeHtml(h.ch.viTitle)}</strong>
              <small>${escapeHtml(snip).replace(re, "<mark>$1</mark>")}</small>
            </div>
            <span class="badge">p.${h.it.page}</span>
          </a>
        `;
      }).join("");
    }
    if (!html) {
      html = `<div style="padding:20px;text-align:center;color:var(--muted);font-size:14px">Không tìm thấy kết quả nào cho "<strong>${escapeHtml(q)}</strong>".</div>`;
    }
    cmdResults.innerHTML = html;
    cmdResults.querySelectorAll("a").forEach(a => a.addEventListener("click", closeCmd));
  }

  document.getElementById("cmd-trigger").addEventListener("click", openCmd);
  document.getElementById("cmd-close").addEventListener("click", closeCmd);
  cmdModal.addEventListener("click", (e) => { if (e.target === cmdModal) closeCmd(); });
  cmdInput.addEventListener("input", () => renderCmdResults(cmdInput.value));

  // Lightbox Close
  const lightboxModal = document.getElementById("lightbox-modal");
  document.getElementById("lightbox-close").addEventListener("click", () => { lightboxModal.hidden = true; });
  lightboxModal.addEventListener("click", (e) => { if (e.target === lightboxModal) lightboxModal.hidden = true; });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdModal.hidden) openCmd(); else closeCmd();
    } else if (e.key === "Escape") {
      if (!cmdModal.hidden) closeCmd();
      if (!lightboxModal.hidden) lightboxModal.hidden = true;
      closeMobileMenu();
    }
  });

  // Mobile Menu Drawer
  document.getElementById("menu-toggle").addEventListener("click", () => {
    sidebarEl.classList.toggle("open");
    backdropEl.classList.toggle("open");
  });
  backdropEl.addEventListener("click", closeMobileMenu);

  // Router
  function route() {
    const r = getCurrentRoute();
    renderSidebar(r);
    if (r === "overview") renderOverview();
    else if (r === "datasheet") { window.Simulators.stopActive(); window.DatasheetUI.renderDatasheetLibrary(mainEl, null); }
    else if (r.startsWith("ds/")) { window.Simulators.stopActive(); window.DatasheetUI.renderDatasheetLibrary(mainEl, r.slice(3)); bindDatasheetInteractions(); }
    else if (r === "pinout") renderPinout();
    else if (r.startsWith("lesson-")) renderLesson(r);
    else renderOverview();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // Theme Toggle
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");
  function applyTheme(t) {
    root.dataset.theme = t;
    themeIcon.innerHTML = t === "dark" ? ICONS.sun : ICONS.moon;
    try { localStorage.setItem(THEME_KEY, t); } catch {}
  }
  const savedTheme = (() => { try { return localStorage.getItem(THEME_KEY); } catch { return null; } })();
  applyTheme(savedTheme === "dark" ? "dark" : "light");
  themeBtn.addEventListener("click", () => applyTheme(root.dataset.theme === "dark" ? "light" : "dark"));

  window.addEventListener("hashchange", route);
  updateProgressUI();
  route();
})();
