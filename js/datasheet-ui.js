// Bộ hiển thị Nguyên văn Datasheet ATmega328P (Microchip DS40002061B)
window.DatasheetUI = (() => {
  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function getDB() {
    return window.DatasheetDB || { source: "", pdfUrl: "./assets/ATmega328P.pdf", chapters: [] };
  }

  function getChapter(chId) {
    return getDB().chapters.find(c => c.id === chId) || null;
  }

  function renderRegCard(it) {
    const bits = it.bits || [];
    const rw = it.rw || [];
    const init = it.init || [];
    const isSpan = bits.length === 1;

    return `
      <div class="ds-reg-wrap">
        <table class="ds-reg-table">
          <tr>
            <td class="reg-label">Bit</td>
            <td>7</td><td>6</td><td>5</td><td>4</td><td>3</td><td>2</td><td>1</td><td>0</td>
            <td class="reg-name-col">${esc(it.name || "REG")}</td>
          </tr>
          <tr>
            <td class="reg-label">${esc(it.addr || "Addr")}</td>
            ${isSpan
              ? `<td colspan="8" class="reg-bit-name">${esc(bits[0])}</td>`
              : bits.map(b => `<td class="reg-bit-name ${b === "–" || b === "-" ? "reserved" : ""}">${esc(b)}</td>`).join("")
            }
            <td class="reg-name-col">${esc(it.name || "")}</td>
          </tr>
          <tr>
            <td class="reg-label">Read/Write</td>
            ${rw.map(x => `<td>${esc(x)}</td>`).join("")}
            <td class="reg-label">p.${it.page}</td>
          </tr>
          <tr>
            <td class="reg-label">Initial Value</td>
            ${init.map(x => `<td>${esc(x)}</td>`).join("")}
            <td class="reg-label">DS40002061B</td>
          </tr>
        </table>
      </div>
    `;
  }

  function renderDataTable(it) {
    const rows = it.rows || [];
    if (!rows.length) return "";
    const head = rows[0];
    const body = rows.slice(1);
    return `
      <div class="ds-table-wrap">
        <table class="ds-data-table">
          <thead>
            <tr>${head.map(c => `<th>${esc(c)}</th>`).join("")}</tr>
          </thead>
          <tbody>
            ${body.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderItem(it, pdfUrl) {
    switch (it.type) {
      case "page_marker":
        return `
          <div class="ds-page-marker">
            <span>${esc(it.label)}</span>
            <a href="${pdfUrl}#page=${it.page}" target="_blank" rel="noopener">Mở PDF gốc (p.${it.page}) ↗</a>
          </div>
        `;
      case "h2":
        return `<h3 class="ds-h2" id="sec-${esc(it.sec)}">${esc(it.text)}</h3>`;
      case "h3":
        return `<h4 class="ds-h3" id="sec-${esc(it.sec)}">${esc(it.text)}</h4>`;
      case "reg_card":
        return renderRegCard(it);
      case "table":
        return renderDataTable(it);
      case "caption":
        return `<div class="ds-caption">${esc(it.text)}</div>`;
      case "note":
        return `<div class="ds-note">${esc(it.text)}</div>`;
      case "bit_desc": {
        const m = it.text.match(/^((?:Bits?|Bit)\s+[^:–-]+(?:[–-][^:]+)?):(.*)$/);
        if (m) {
          return `<div class="ds-bit-desc"><strong>• ${esc(m[1])}:</strong>${esc(m[2])}</div>`;
        }
        return `<div class="ds-bit-desc">• ${esc(it.text)}</div>`;
      }
      case "code_label":
        return `<div class="ds-code-label">${esc(it.text)}</div>`;
      case "code":
        return `<pre class="ds-code">${esc(it.text)}</pre>`;
      default:
        return `<p class="ds-p">${esc(it.text)}</p>`;
    }
  }

  function renderFigureCards(figs, pdfUrl) {
    if (!figs.length) return "";
    return `
      <h4 class="ds-h3">Sơ đồ khối và biểu đồ thời gian gốc từ PDF (bấm ảnh để phóng to)</h4>
      <div class="ds-figures">
        ${figs.map(f => `
          <div class="ds-fig-card">
            <button type="button" class="ds-fig-thumb" data-lightbox-src="${f.src}" data-lightbox-title="DS40002061B · Page ${f.page}" data-lightbox-pdf="${pdfUrl}#page=${f.page}">
              <img src="${f.src}" alt="ATmega328P Datasheet Page ${f.page}" loading="lazy">
            </button>
            <div class="ds-fig-cap">
              <span>DS40002061B · p.${f.page}</span>
              <a href="${pdfUrl}#page=${f.page}" target="_blank" rel="noopener">Mở PDF ↗</a>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  function sliceChapter(chapterId, prefixes) {
    const ch = getChapter(chapterId);
    if (!ch) return { ch: null, items: [] };
    if (!prefixes || !prefixes.length || prefixes.includes("*")) {
      return { ch, items: ch.items };
    }

    const matchPrefix = (sec) => prefixes.some(p => sec === p || sec.startsWith(p + "."));
    const result = [];
    let capturing = false;
    let lastPage = null;

    for (const it of ch.items) {
      if (it.type === "h2" || it.type === "h3") {
        capturing = matchPrefix(it.sec);
        if (capturing && it.page !== lastPage) {
          result.push({ type: "page_marker", page: it.page, label: `DS40002061B · Page ${it.page}` });
          lastPage = it.page;
        }
      }
      if (capturing) {
        if (it.type === "page_marker") {
          if (it.page !== lastPage) {
            result.push(it);
            lastPage = it.page;
          }
        } else {
          result.push(it);
        }
      }
    }
    return { ch, items: result.length ? result : ch.items };
  }

  function getLessonDatasheetStats(refs) {
    let regs = 0, tbls = 0, notes = 0;
    if (!refs) return { regs, tbls, notes };
    refs.forEach(ref => {
      const { items } = sliceChapter(ref.chapter, ref.sections);
      items.forEach(it => {
        if (it.type === "reg_card") regs++;
        else if (it.type === "table") tbls++;
        else if (it.type === "note") notes++;
      });
    });
    return { regs, tbls, notes };
  }

  function renderLessonGuide(lessonId) {
    const guides = window.LessonGuides || {};
    const g = lessonId ? guides[lessonId] : null;
    if (!g) return "";

    return `
      <section class="section-block flush-top guide-section">
        <div class="guide-head">
          <h2>Giải thích dễ hiểu theo Datasheet ATmega328P</h2>
          <p class="guide-citation-line">Nguồn đối chiếu: <strong>${esc(g.citation)}</strong></p>
        </div>
        <div class="guide-prose">
          ${g.core.map(p => `<p>${esc(p)}</p>`).join("")}
        </div>

        ${g.decisions && g.decisions.length ? `
          <h3 class="guide-subhead">Góc nhìn kỹ sư: Tại sao chọn cấu hình này mà không chọn phương án khác?</h3>
          <div class="guide-decisions">
            ${g.decisions.map(d => `
              <div class="guide-decision-item">
                <div class="guide-decision-choice">${esc(d.choice)}</div>
                <p class="guide-decision-why">${esc(d.why)}</p>
              </div>
            `).join("")}
          </div>
        ` : ""}

        ${g.points && g.points.length ? `
          <h3 class="guide-subhead">Phân tích thanh ghi, bit và công thức trọng tâm</h3>
          <dl class="guide-points">
            ${g.points.map(pt => `
              <div class="guide-point-row">
                <dt>
                  <code>${esc(pt.term)}</code>
                  <span class="guide-point-ref">${esc(pt.ref)}</span>
                </dt>
                <dd>${esc(pt.desc)}</dd>
              </div>
            `).join("")}
          </dl>
        ` : ""}

        ${g.pitfalls && g.pitfalls.length ? `
          <div class="guide-pitfalls">
            <div class="guide-pitfalls-title">Lưu ý quan trọng rút từ Note / Caution trong Datasheet</div>
            <ul>
              ${g.pitfalls.map(item => `<li>${esc(item)}</li>`).join("")}
            </ul>
          </div>
        ` : ""}
      </section>
    `;
  }

  function renderLessonDatasheet(refs, lessonId) {
    const db = getDB();
    const guideHtml = renderLessonGuide(lessonId);
    if (!refs || !refs.length || !db.chapters.length) return guideHtml;

    const slicedRefs = refs.map((ref, idx) => {
      const { ch, items } = sliceChapter(ref.chapter, ref.sections);
      if (!ch) return null;
      const firstPage = items.find(x => x.page)?.page || ch.pages[0];
      const regCards = items.filter(x => x.type === "reg_card");
      const tblCount = items.filter(x => x.type === "table").length;
      const noteCount = items.filter(x => x.type === "note").length;
      const headings = items.filter(x => x.type === "h2" || x.type === "h3");
      const figs = (ref.figurePages && ref.figurePages.length)
        ? ch.figures.filter(f => ref.figurePages.includes(f.page))
        : (ref.includeAllFigures ? ch.figures : []);
      return { ref, idx, ch, items, firstPage, regCards, tblCount, noteCount, headings, figs };
    }).filter(Boolean);

    // 1. Sơ đồ bit 8-bit & hình khối trực quan từ Datasheet (luôn hiển thị gọn, không đổ chữ tiếng Anh dài)
    const allRegs = [];
    const seenRegs = new Set();
    const allFigs = [];
    const seenFigs = new Set();
    slicedRefs.forEach(s => {
      s.regCards.forEach(r => {
        const key = `${r.name}_${r.page}`;
        if (!seenRegs.has(key)) {
          seenRegs.add(key);
          allRegs.push(r);
        }
      });
      s.figs.forEach(f => {
        if (!seenFigs.has(f.page)) {
          seenFigs.add(f.page);
          allFigs.push(f);
        }
      });
    });

    const visualSectionHtml = (allRegs.length || allFigs.length) ? `
      <section class="section-block ${guideHtml ? "" : "flush-top"}">
        <h2>Sơ đồ bit thanh ghi và hình vẽ trích từ Datasheet</h2>
        <p class="section-intro">Đối chiếu nhanh vị trí từng bit (<code>Bit 7..0</code>, <code>Read/Write</code>, <code>Initial Value</code>) và sơ đồ khối phần cứng gốc của ATmega328P.</p>
        ${allRegs.map(r => renderRegCard(r)).join("")}
        ${renderFigureCards(allFigs, db.pdfUrl)}
      </section>
    ` : "";

    // 2. Trích dẫn nguyên văn tiếng Anh (gấp gọn mặc định để đối chiếu khi cần)
    const citationsHtml = `
      <section class="section-block">
        <h2>Trích dẫn nguyên văn Datasheet (mở khi cần đối chiếu chi tiết)</h2>
        <p class="section-intro">Dành cho lúc bạn muốn kiểm chứng câu chữ gốc tiếng Anh, bảng chân lý đầy đủ hoặc mở thẳng trang PDF chính hãng Microchip DS40002061B.</p>
        <div class="ds-citations-list">
          ${slicedRefs.map(s => `
            <details class="ds-citation-drawer" data-ds-box="${s.idx}">
              <summary class="ds-citation-summary">
                <span class="ds-citation-summary-main">
                  <span class="ds-citation-chevron" aria-hidden="true">▸</span>
                  <span>
                    <strong class="ds-citation-title">${esc(s.ch.sec)} · ${esc(s.ref.label || s.ch.title)}</strong>
                    <span class="ds-citation-meta">DS40002061B · tr. ${s.firstPage} · ${s.regCards.length} thanh ghi · ${s.tblCount} bảng · ${s.noteCount} Note/Caution</span>
                  </span>
                </span>
                <span class="ds-citation-actions">
                  <a class="text-link" href="${db.pdfUrl}#page=${s.firstPage}" target="_blank" rel="noopener">Mở PDF (p.${s.firstPage}) ↗</a>
                  <a class="text-link" href="#ds/${s.ch.id}">Trọn bộ ${esc(s.ch.sec)} →</a>
                </span>
              </summary>
              <div class="ds-citation-content">
                ${s.headings.length > 1 ? `
                  <div class="ds-sec-nav">
                    <span class="ds-sec-nav-label">Đi nhanh tới mục:</span>
                    ${s.headings.map(h => `<button type="button" class="ds-toc-link" data-jump="sec-${esc(h.sec)}">${esc(h.sec)}</button>`).join("")}
                  </div>
                ` : ""}
                <div class="ds-body">
                  ${s.items.map(it => renderItem(it, db.pdfUrl)).join("")}
                </div>
              </div>
            </details>
          `).join("")}
        </div>
      </section>
    `;

    return guideHtml + visualSectionHtml + citationsHtml;
  }

  function renderDatasheetLibrary(mainEl, activeChapterId) {
    const db = getDB();
    const ch = activeChapterId ? getChapter(activeChapterId) : null;

    if (!ch) {
      mainEl.innerHTML = `
        <header class="page-header">
          <h1>Thư viện Datasheet ATmega328P toàn văn</h1>
          <p class="page-desc">
            Trích xuất nguyên văn 100% từ <code>ATmega328P.pdf</code> (Microchip DS40002061B), giữ trọn 60 sơ đồ bit thanh ghi, 85 bảng chân lý và chế độ, 42 chú ý Note/Caution và 22 trang sơ đồ PDF gốc.
          </p>
          <div class="ds-search-bar">
            <input type="search" id="ds-search-input" placeholder="Tìm nhanh thanh ghi, bit, bảng hoặc chú ý (vd: TCCR0A, WGM12, ADCSRA, PUD, TWINT, EEMPE)...">
            <a class="btn primary" href="${db.pdfUrl}" target="_blank" rel="noopener">Mở PDF gốc ↗</a>
          </div>
          <div id="ds-search-results"></div>
        </header>

        <section class="section-block flush-top">
          <h2>Danh mục 13 chương cốt lõi (158 trang nguyên văn)</h2>
          <div class="matrix-grid">
            ${db.chapters.map(c => {
              const regs = c.items.filter(x => x.type === "reg_card").length;
              const tbls = c.items.filter(x => x.type === "table").length;
              const notes = c.items.filter(x => x.type === "note").length;
              return `
                <a href="#ds/${c.id}" class="matrix-item">
                  <div class="matrix-item-head">
                    <span class="matrix-item-title">${esc(c.sec)} · ${esc(c.viTitle)}</span>
                    <span class="matrix-item-meta">${esc(c.pageRange)}</span>
                  </div>
                  <p class="matrix-item-desc">${esc(c.title)}</p>
                  <div class="matrix-item-foot">
                    ${regs} thanh ghi · ${tbls} bảng · ${notes} Note · ${c.figures.length} sơ đồ
                  </div>
                </a>
              `;
            }).join("")}
          </div>
        </section>
      `;

      const input = document.getElementById("ds-search-input");
      const out = document.getElementById("ds-search-results");
      input.addEventListener("input", () => {
        const q = input.value.trim();
        if (q.length < 2) { out.innerHTML = ""; return; }
        const ql = q.toLowerCase();
        const hits = [];
        for (const c of db.chapters) {
          for (const it of c.items) {
            let txt = "";
            if (it.type === "reg_card") txt = `${it.name} ${it.addr} ${(it.bits || []).join(" ")}`;
            else if (it.type === "table") txt = (it.rows || []).map(r => r.join(" | ")).join(" ; ");
            else if (it.text) txt = it.text;
            if (txt && txt.toLowerCase().includes(ql)) {
              hits.push({ ch: c, it, txt });
              if (hits.length >= 25) break;
            }
          }
          if (hits.length >= 25) break;
        }
        if (!hits.length) {
          out.innerHTML = `<p style="color:var(--muted);margin-top:12px">Không tìm thấy "${esc(q)}" trong 13 chương Datasheet.</p>`;
          return;
        }
        const re = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig");
        out.innerHTML = `
          <div style="font-size:var(--fs-sm);color:var(--muted);margin:14px 0 6px">Tìm thấy ${hits.length}${hits.length === 25 ? "+" : ""} kết quả khớp <strong>${esc(q)}</strong>:</div>
          ${hits.map(h => {
            const idx = h.txt.toLowerCase().indexOf(ql);
            const snippet = h.txt.slice(Math.max(0, idx - 60), idx + 180);
            return `
              <div class="ds-search-hit">
                <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px">
                  <a href="#ds/${h.ch.id}" class="text-link">${esc(h.ch.viTitle)}</a>
                  <a href="${db.pdfUrl}#page=${h.it.page}" target="_blank" rel="noopener" style="font-family:var(--mono);font-size:var(--fs-sm);color:var(--muted)">p.${h.it.page} ↗</a>
                </div>
                <div style="font-size:var(--fs-sm);color:var(--ink-2)">${esc(snippet).replace(re, "<mark>$1</mark>")}</div>
              </div>
            `;
          }).join("")}
        `;
      });
      return;
    }

    mainEl.innerHTML = `
      <header class="page-header">
        <h1>${esc(ch.viTitle)}</h1>
        <p class="page-desc">${esc(ch.title)} (${esc(ch.sec)}, ${esc(ch.pageRange)}, ${ch.pages.length} trang nguyên văn DS40002061B).</p>
        <div class="action-row">
          <a href="${db.pdfUrl}#page=${ch.pages[0]}" target="_blank" rel="noopener" class="btn primary">Mở PDF gốc (p.${ch.pages[0]}) ↗</a>
          <a href="#datasheet" class="text-link">← Quay lại thư viện 13 chương</a>
        </div>
        ${ch.sections.length ? `
          <div class="ds-sec-nav" style="border-bottom:none;margin:14px 0 0;padding-bottom:0">
            <span class="ds-sec-nav-label">Mục lục chương:</span>
            ${ch.sections.map(s => `<button type="button" class="ds-toc-link" data-jump="sec-${esc(s.sec)}">${esc(s.sec)}</button>`).join("")}
          </div>
        ` : ""}
      </header>

      ${ch.figures.length ? `
        <section class="section-block flush-top">
          ${renderFigureCards(ch.figures, db.pdfUrl)}
        </section>
      ` : ""}

      <section class="section-block ${ch.figures.length ? "" : "flush-top"}">
        <div class="ds-body">
          ${ch.items.map(it => renderItem(it, db.pdfUrl)).join("")}
        </div>
      </section>
    `;
  }

  return { renderLessonDatasheet, renderDatasheetLibrary, getLessonDatasheetStats, getDB, getChapter };
})();
