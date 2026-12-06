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
      <h4 class="ds-h3">Sơ đồ khối &amp; Biểu đồ thời gian gốc từ PDF (bấm ảnh để phóng to)</h4>
      <div class="ds-figures">
        ${figs.map(f => `
          <div class="ds-fig-card">
            <button type="button" class="ds-fig-thumb" data-lightbox-src="${f.src}" data-lightbox-title="DS40002061B — Page ${f.page}" data-lightbox-pdf="${pdfUrl}#page=${f.page}">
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
          result.push({ type: "page_marker", page: it.page, label: `DS40002061B — Page ${it.page}` });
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

  function renderLessonDatasheet(refs) {
    const db = getDB();
    if (!refs || !refs.length || !db.chapters.length) return "";

    return refs.map((ref, idx) => {
      const { ch, items } = sliceChapter(ref.chapter, ref.sections);
      if (!ch) return "";
      const firstPage = items.find(x => x.page)?.page || ch.pages[0];
      const regCount = items.filter(x => x.type === "reg_card").length;
      const tblCount = items.filter(x => x.type === "table").length;
      const noteCount = items.filter(x => x.type === "note").length;
      const headings = items.filter(x => x.type === "h2" || x.type === "h3");
      const figs = (ref.figurePages && ref.figurePages.length)
        ? ch.figures.filter(f => ref.figurePages.includes(f.page))
        : (ref.includeAllFigures ? ch.figures : []);

      return `
        <div class="ds-box" data-ds-box="${idx}">
          <div class="ds-topbar">
            <div>
              <div class="ds-source-title">${esc(ch.sec)} · ${esc(ref.label || ch.title)}</div>
              <div style="font-size:12px;color:var(--muted);margin-top:2px">
                ${esc(db.source)} · <strong>${regCount}</strong> thanh ghi · <strong>${tblCount}</strong> bảng · <strong>${noteCount}</strong> Note/Caution
              </div>
            </div>
            <div style="display:flex;gap:7px;flex-wrap:wrap">
              <a class="btn secondary small" href="${db.pdfUrl}#page=${firstPage}" target="_blank" rel="noopener">Mở PDF (p.${firstPage}) ↗</a>
              <a class="btn secondary small" href="#ds/${ch.id}">Trọn bộ ${esc(ch.sec)} →</a>
            </div>
          </div>
          ${headings.length > 1 ? `
            <div class="ds-sec-pills">
              ${headings.map(h => `<button type="button" class="ds-toc-pill" data-jump="sec-${esc(h.sec)}">${esc(h.sec)}</button>`).join("")}
            </div>
          ` : ""}
          <div class="ds-body">
            ${items.map(it => renderItem(it, db.pdfUrl)).join("")}
            ${renderFigureCards(figs, db.pdfUrl)}
          </div>
        </div>
      `;
    }).join("");
  }

  function renderDatasheetLibrary(mainEl, activeChapterId) {
    const db = getDB();
    const ch = activeChapterId ? getChapter(activeChapterId) : null;

    if (!ch) {
      mainEl.innerHTML = `
        <section class="hero-card">
          <span class="eyebrow">Microchip Official Documentation · DS40002061B (2020)</span>
          <h1>Thư viện Datasheet ATmega328P Toàn văn</h1>
          <p class="lead">
            Trích xuất nguyên văn 100% từ file <code>ATmega328P.pdf</code> — giữ trọn vẹn
            <strong>60 sơ đồ bit thanh ghi</strong>, <strong>85 bảng chân lý/chế độ/Baud/Status Code</strong>,
            <strong>42 chú ý (Note/Caution)</strong> và <strong>22 trang sơ đồ PDF gốc</strong>.
          </p>
          <div class="ds-search-bar">
            <input type="search" id="ds-search-input" placeholder="Tìm nhanh thanh ghi, bit, bảng hoặc chú ý (vd: TCCR0A, WGM12, ADCSRA, PUD, TWINT, EEMPE, SS)...">
            <a class="btn primary" href="${db.pdfUrl}" target="_blank" rel="noopener">Mở PDF gốc ↗</a>
          </div>
          <div id="ds-search-results"></div>
        </section>

        <section class="card">
          <h2>Danh mục 13 Chương cốt lõi (158 trang nguyên văn)</h2>
          <div class="grid-2">
            ${db.chapters.map(c => {
              const regs = c.items.filter(x => x.type === "reg_card").length;
              const tbls = c.items.filter(x => x.type === "table").length;
              const notes = c.items.filter(x => x.type === "note").length;
              return `
                <a href="#ds/${c.id}" class="periph-card">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                    <span class="badge accent">${esc(c.sec)}</span>
                    <span style="font:700 11.5px var(--mono);color:var(--muted)">${esc(c.pageRange)} (${c.pages.length} tr.)</span>
                  </div>
                  <h3 style="margin-top:9px">${esc(c.viTitle)}</h3>
                  <p>${esc(c.title)}</p>
                  <div class="periph-app" style="color:var(--accent);font:600 12px var(--mono)">
                    ${regs} thanh ghi · ${tbls} bảng · ${notes} Note · ${c.figures.length} sơ đồ →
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
          out.innerHTML = `<p style="color:var(--muted);font-size:14px">Không tìm thấy "${esc(q)}" trong 13 chương Datasheet.</p>`;
          return;
        }
        const re = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig");
        out.innerHTML = `
          <div style="font-size:13px;color:var(--muted);margin-bottom:8px">Tìm thấy ${hits.length}${hits.length === 25 ? "+" : ""} kết quả khớp <strong>${esc(q)}</strong>:</div>
          ${hits.map(h => {
            const idx = h.txt.toLowerCase().indexOf(ql);
            const snippet = h.txt.slice(Math.max(0, idx - 60), idx + 180);
            return `
              <div class="ds-search-hit">
                <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px">
                  <a href="#ds/${h.ch.id}" style="font-weight:700;color:var(--accent)">${esc(h.ch.viTitle)}</a>
                  <a href="${db.pdfUrl}#page=${h.it.page}" target="_blank" rel="noopener" style="font:700 12px var(--mono);color:var(--muted)">p.${h.it.page} ↗</a>
                </div>
                <div style="font-size:13px;color:var(--ink-2)">${esc(snippet).replace(re, "<mark>$1</mark>")}</div>
              </div>
            `;
          }).join("")}
        `;
      });
      return;
    }

    mainEl.innerHTML = `
      <section class="hero-card">
        <span class="eyebrow">${esc(db.source)} · ${esc(ch.sec)} (${esc(ch.pageRange)})</span>
        <h1>${esc(ch.viTitle)}</h1>
        <p class="lead">${esc(ch.title)} — Toàn văn không lược bỏ (${ch.pages.length} trang gốc).</p>
        <div class="btn-row">
          <a href="#datasheet" class="btn secondary">← Thư viện 13 Chương</a>
          <a href="${db.pdfUrl}#page=${ch.pages[0]}" target="_blank" rel="noopener" class="btn primary">Mở PDF gốc (p.${ch.pages[0]}) ↗</a>
        </div>
        ${ch.sections.length ? `
          <div class="tag-row">
            ${ch.sections.map(s => `<button type="button" class="ds-toc-pill" data-jump="sec-${esc(s.sec)}">${esc(s.sec)}</button>`).join("")}
          </div>
        ` : ""}
      </section>

      ${ch.figures.length ? `
        <section class="card">
          ${renderFigureCards(ch.figures, db.pdfUrl)}
        </section>
      ` : ""}

      <section class="card" style="padding:0;overflow:hidden">
        <div class="ds-body">
          ${ch.items.map(it => renderItem(it, db.pdfUrl)).join("")}
        </div>
      </section>
    `;
  }

  return { renderLessonDatasheet, renderDatasheetLibrary, getLessonDatasheetStats, getDB, getChapter };
})();
