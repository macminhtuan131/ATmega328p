// Các mô phỏng trực quan tương tác chạy ngay trong trình duyệt (không cần thư viện ngoài)
window.Simulators = (() => {
  let activeRaf = null;

  function stopActive() {
    if (activeRaf) {
      cancelAnimationFrame(activeRaf);
      activeRaf = null;
    }
  }

  function mount(type, container) {
    stopActive();
    if (!container || !type) return;
    if (type === "gpio") renderGpioSim(container);
    else if (type === "encoder") renderEncoderSim(container);
    else if (type === "pwm") renderPwmSim(container);
    else if (type === "adc") renderAdcSim(container);
    else if (type === "pid") renderPidSim(container);
  }

  // 1. GPIO & H-Bridge Register Simulator
  function renderGpioSim(el) {
    let ddrd = 0b01110000;  // PD6, PD5, PD4 = Output
    let portd = 0b01010000; // PD6(EN)=1, PD4(IN1)=1, PD5(IN2)=0 -> CW

    const pinLabels = ["RX", "TX", "A", "B", "IN1", "IN2", "EN", "ESTP"];

    function update() {
      const en  = (ddrd & (1 << 6)) && (portd & (1 << 6));
      const in1 = (ddrd & (1 << 4)) && (portd & (1 << 4));
      const in2 = (ddrd & (1 << 5)) && (portd & (1 << 5));
      let motorState = "THẢ TRÔI (Coast)";
      let color = "var(--muted)";
      if (!en) {
        motorState = "TẮT (EN = 0)";
      } else if (in1 && !in2) {
        motorState = "QUAY THUẬN (CW) ↻";
        color = "var(--green-solid)";
      } else if (!in1 && in2) {
        motorState = "QUAY NGHỊCH (CCW) ↺";
        color = "var(--accent)";
      } else if (in1 && in2) {
        motorState = "PHANH ĐỘNG NĂNG (Brake) ⏹";
        color = "#e11d48";
      }

      const hex = (v) => "0x" + v.toString(16).toUpperCase().padStart(2, "0");
      const bin = (v) => "0b" + v.toString(2).padStart(8, "0");

      el.innerHTML = `
        <div class="sim-header">
          <div>
            <strong>Thí nghiệm trực quan: Bấm vào từng bit của DDRD và PORTD</strong>
            <div style="font-size:13px;color:var(--muted)">Thử đổi bit PD4 (IN1), PD5 (IN2), PD6 (EN) để xem cầu H L293D điều khiển động cơ.</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="btn secondary small" data-preset="cw">Quay thuận</button>
            <button class="btn secondary small" data-preset="ccw">Quay nghịch</button>
            <button class="btn secondary small" data-preset="brake">Phanh gấp</button>
          </div>
        </div>
        <div class="reg-row">
          <span class="reg-name">DDRD</span>
          <div class="bit-grid">
            ${[7,6,5,4,3,2,1,0].map(b => `
              <button class="bit-btn ${(ddrd >> b) & 1 ? "on" : ""}" data-reg="ddrd" data-bit="${b}">
                <small>PD${b}</small>
                <strong>${(ddrd >> b) & 1}</strong>
                <small>${pinLabels[b]}</small>
              </button>
            `).join("")}
          </div>
          <code>${hex(ddrd)}</code>
        </div>
        <div class="reg-row">
          <span class="reg-name">PORTD</span>
          <div class="bit-grid">
            ${[7,6,5,4,3,2,1,0].map(b => `
              <button class="bit-btn ${(portd >> b) & 1 ? "on" : ""}" data-reg="portd" data-bit="${b}">
                <small>PD${b}</small>
                <strong>${(portd >> b) & 1}</strong>
                <small>${pinLabels[b]}</small>
              </button>
            `).join("")}
          </div>
          <code>${hex(portd)}</code>
        </div>
        <div class="sim-readout">
          <div class="stat-pill" style="flex:1">
            <small>Trạng thái Động cơ DC</small>
            <strong style="color:${color}">${motorState}</strong>
          </div>
          <div class="stat-pill">
            <small>Mã C tương đương</small>
            <strong>PORTD = ${bin(portd)};</strong>
          </div>
        </div>
      `;

      el.querySelectorAll(".bit-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const b = Number(btn.dataset.bit);
          if (btn.dataset.reg === "ddrd") ddrd ^= (1 << b);
          else portd ^= (1 << b);
          update();
        });
      });
      el.querySelectorAll("[data-preset]").forEach(btn => {
        btn.addEventListener("click", () => {
          ddrd |= (1 << 4) | (1 << 5) | (1 << 6);
          portd |= (1 << 6);
          if (btn.dataset.preset === "cw") { portd |= (1 << 4); portd &= ~(1 << 5); }
          if (btn.dataset.preset === "ccw") { portd &= ~(1 << 4); portd |= (1 << 5); }
          if (btn.dataset.preset === "brake") { portd |= (1 << 4) | (1 << 5); }
          update();
        });
      });
    }
    update();
  }

  // 2. Quadrature Encoder & INT0 Waveform Simulator
  function renderEncoderSim(el) {
    el.innerHTML = `
      <div class="sim-header">
        <strong>Mô phỏng sóng vuông Encoder 2 kênh (Lệch pha 90°) & Ngắt INT0</strong>
        <button class="btn secondary small" id="enc-reset">Reset Ticks = 0</button>
      </div>
      <div class="sim-controls">
        <div class="control-group" style="flex:1">
          <label>Tốc độ & Chiều quay: <strong id="enc-spd-lbl">+40% (CW)</strong></label>
          <input type="range" id="enc-spd" min="-100" max="100" value="40">
        </div>
      </div>
      <canvas class="sim-canvas" id="enc-canvas" width="760" height="190"></canvas>
      <div class="sim-readout">
        <div class="stat-pill"><small>encoder_ticks</small><strong id="enc-ticks">0</strong></div>
        <div class="stat-pill"><small>Chiều phát hiện (Kênh B khi A↑)</small><strong id="enc-dir">B = 0 → CW (+)</strong></div>
        <div class="stat-pill"><small>Số xung / giây</small><strong id="enc-hz">0 Hz</strong></div>
      </div>
    `;

    const canvas = el.querySelector("#enc-canvas");
    const ctx = canvas.getContext("2d");
    const spdInput = el.querySelector("#enc-spd");
    const spdLbl = el.querySelector("#enc-spd-lbl");
    const ticksEl = el.querySelector("#enc-ticks");
    const dirEl = el.querySelector("#enc-dir");
    const hzEl = el.querySelector("#enc-hz");

    let phase = 0;
    let ticks = 0;
    let lastA = 0;
    const histA = new Array(220).fill(0);
    const histB = new Array(220).fill(0);
    const histEdge = new Array(220).fill(0);

    el.querySelector("#enc-reset").addEventListener("click", () => {
      ticks = 0;
      ticksEl.textContent = "0";
    });

    function frame() {
      const spd = Number(spdInput.value);
      spdLbl.textContent = spd === 0 ? "0% (Dừng)" : (spd > 0 ? `+${spd}% (Quay thuận CW)` : `${spd}% (Quay nghịch CCW)`);

      phase += spd * 0.0045;
      const a = Math.sin(phase) >= 0 ? 1 : 0;
      const b = Math.sin(phase - Math.PI / 2) >= 0 ? 1 : 0; // B trễ pha 90 độ khi phase tăng

      let rising = 0;
      if (a === 1 && lastA === 0) {
        rising = 1;
        if (b === 0) {
          ticks++;
          dirEl.textContent = "B = 0 → CW (ticks++)";
        } else {
          ticks--;
          dirEl.textContent = "B = 1 → CCW (ticks--)";
        }
        ticksEl.textContent = String(ticks);
      }
      lastA = a;
      hzEl.textContent = `${Math.round(Math.abs(spd) * 1.4)} Hz`;

      histA.push(a); histA.shift();
      histB.push(b); histB.shift();
      histEdge.push(rising); histEdge.shift();

      // Draw oscilloscope
      const W = canvas.width, H = canvas.height;
      ctx.fillStyle = "#0b1220";
      ctx.fillRect(0, 0, W, H);

      // Grid
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }

      // Labels
      ctx.font = "bold 12px 'Space Mono', monospace";
      ctx.fillStyle = "#38bdf8"; ctx.fillText("Kênh A (PD2/INT0)", 12, 22);
      ctx.fillStyle = "#fbbf24"; ctx.fillText("Kênh B (PD3)", 12, 112);

      const drawWave = (arr, yHigh, yLow, color) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i < arr.length; i++) {
          const x = (i / (arr.length - 1)) * (W - 20) + 10;
          const y = arr[i] ? yHigh : yLow;
          if (i === 0) ctx.moveTo(x, y);
          else {
            const prevY = arr[i - 1] ? yHigh : yLow;
            if (prevY !== y) ctx.lineTo(x, prevY);
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      };

      drawWave(histA, 34, 78, "#38bdf8");
      drawWave(histB, 124, 168, "#fbbf24");

      // Mark INT0 rising edges
      ctx.strokeStyle = "#4ade80";
      ctx.setLineDash([4, 4]);
      for (let i = 0; i < histEdge.length; i++) {
        if (histEdge[i]) {
          const x = (i / (histEdge.length - 1)) * (W - 20) + 10;
          ctx.beginPath(); ctx.moveTo(x, 28); ctx.lineTo(x, 174); ctx.stroke();
        }
      }
      ctx.setLineDash([]);

      activeRaf = requestAnimationFrame(frame);
    }
    frame();
  }

  // 3. Timer0 PWM & Timer1 CTC Calculator/Oscilloscope
  function renderPwmSim(el) {
    el.innerHTML = `
      <div class="sim-header">
        <strong>Mô phỏng Xung Fast PWM (Timer0 - OC0A) & Công thức Timer1 CTC</strong>
      </div>
      <div class="sim-controls">
        <div class="control-group" style="flex:1">
          <label>Thanh ghi OCR0A (Duty Cycle): <strong id="pwm-ocr-lbl">128 (50.2%)</strong></label>
          <input type="range" id="pwm-ocr" min="0" max="255" value="128">
        </div>
        <div class="control-group">
          <label>Timer1 Prescaler</label>
          <select id="t1-pre" style="padding:6px 10px;border-radius:8px;border:1px solid var(--border-strong);background:var(--surface)">
            <option value="8">8</option>
            <option value="64" selected>64 (Khuyên dùng)</option>
            <option value="256">256</option>
            <option value="1024">1024</option>
          </select>
        </div>
        <div class="control-group">
          <label>Chu kỳ ngắt Timer1 (ms)</label>
          <input type="number" id="t1-ms" value="50" min="1" max="1000" style="padding:6px 10px;border-radius:8px;border:1px solid var(--border-strong);background:var(--surface);width:110px">
        </div>
      </div>
      <canvas class="sim-canvas" id="pwm-canvas" width="760" height="150"></canvas>
      <div class="sim-readout">
        <div class="stat-pill"><small>Điện áp TB (nguồn 9V)</small><strong id="pwm-volt">4.52 V</strong></div>
        <div class="stat-pill"><small>Tần số PWM (Pre=64)</small><strong>976.5 Hz</strong></div>
        <div class="stat-pill" style="flex:1"><small>Giá trị OCR1A cần nạp cho Timer1</small><strong id="t1-ocr">OCR1A = 12499</strong></div>
      </div>
    `;

    const ocrInput = el.querySelector("#pwm-ocr");
    const preInput = el.querySelector("#t1-pre");
    const msInput  = el.querySelector("#t1-ms");
    const canvas = el.querySelector("#pwm-canvas");
    const ctx = canvas.getContext("2d");

    function update() {
      const ocr = Number(ocrInput.value);
      const duty = (ocr / 255) * 100;
      el.querySelector("#pwm-ocr-lbl").textContent = `${ocr} (${duty.toFixed(1)}%)`;
      el.querySelector("#pwm-volt").textContent = `${((ocr / 255) * 9).toFixed(2)} V`;

      const pre = Number(preInput.value);
      const ms  = Math.max(1, Number(msInput.value) || 50);
      const ticks = Math.round((16000000 / pre) * (ms / 1000)) - 1;
      const t1El = el.querySelector("#t1-ocr");
      if (ticks > 65535 || ticks < 0) {
        t1El.textContent = `Vượt quá 16-bit (${ticks}) → Hãy tăng Prescaler!`;
        t1El.style.color = "#e11d48";
      } else {
        t1El.textContent = `OCR1A = ${ticks}  (Đúng ${ms} ms)`;
        t1El.style.color = "var(--green-solid)";
      }

      // Draw 5 PWM periods
      const W = canvas.width, H = canvas.height;
      ctx.fillStyle = "#0b1220";
      ctx.fillRect(0, 0, W, H);
      const periods = 5;
      const pw = (W - 40) / periods;
      const yH = 34, yL = 118;

      // Average voltage dashed line
      const yAvg = yL - (ocr / 255) * (yL - yH);
      ctx.strokeStyle = "#fbbf24";
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(20, yAvg); ctx.lineTo(W - 20, yAvg); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#fbbf24";
      ctx.font = "12px 'Space Mono', monospace";
      ctx.fillText(`V_avg = ${((ocr / 255) * 9).toFixed(1)}V`, 24, Math.max(22, yAvg - 6));

      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let p = 0; p < periods; p++) {
        const x0 = 20 + p * pw;
        const xHigh = x0 + (ocr / 255) * pw;
        const xEnd = x0 + pw;
        if (p === 0) ctx.moveTo(x0, ocr > 0 ? yH : yL);
        if (ocr === 0) {
          ctx.lineTo(xEnd, yL);
        } else if (ocr === 255) {
          ctx.lineTo(xEnd, yH);
        } else {
          ctx.lineTo(x0, yH);
          ctx.lineTo(xHigh, yH);
          ctx.lineTo(xHigh, yL);
          ctx.lineTo(xEnd, yL);
        }
      }
      ctx.stroke();
    }

    ocrInput.addEventListener("input", update);
    preInput.addEventListener("change", update);
    msInput.addEventListener("input", update);
    update();
  }

  // 4. ADC 10-bit & Overcurrent Protection Simulator
  function renderAdcSim(el) {
    el.innerHTML = `
      <div class="sim-header">
        <strong>Mô phỏng ADC 10-bit: Chỉnh tốc độ (A0) & Ngắt bảo vệ quá dòng (A1)</strong>
      </div>
      <div class="sim-controls">
        <div class="control-group" style="flex:1">
          <label>Biến trở Tốc độ A0: <strong id="adc-v0">2.50 V</strong></label>
          <input type="range" id="adc-r0" min="0" max="500" value="250">
        </div>
        <div class="control-group" style="flex:1">
          <label>Cảm biến Dòng tải A1 (Ngưỡng 3.66V): <strong id="adc-v1">1.50 V</strong></label>
          <input type="range" id="adc-r1" min="0" max="500" value="150">
        </div>
      </div>
      <div class="sim-readout">
        <div class="stat-pill"><small>ADC0 (0..1023)</small><strong id="adc-n0">512</strong></div>
        <div class="stat-pill"><small>OCR0A (ADC0 &gt;&gt; 2)</small><strong id="adc-pwm">128</strong></div>
        <div class="stat-pill"><small>ADC1 (Dòng tải)</small><strong id="adc-n1">307</strong></div>
        <div class="stat-pill" style="flex:1"><small>Trạng thái Bảo vệ</small><strong id="adc-st">BÌNH THƯỜNG (Motor chạy)</strong></div>
      </div>
    `;

    const r0 = el.querySelector("#adc-r0");
    const r1 = el.querySelector("#adc-r1");
    function update() {
      const v0 = Number(r0.value) / 100;
      const v1 = Number(r1.value) / 100;
      const n0 = Math.round((v0 / 5) * 1023);
      const n1 = Math.round((v1 / 5) * 1023);
      const trip = n1 > 750;
      el.querySelector("#adc-v0").textContent = `${v0.toFixed(2)} V`;
      el.querySelector("#adc-v1").textContent = `${v1.toFixed(2)} V`;
      el.querySelector("#adc-n0").textContent = String(n0);
      el.querySelector("#adc-n1").textContent = String(n1);
      el.querySelector("#adc-pwm").textContent = trip ? "0 (NGẮT)" : String(n0 >> 2);
      const st = el.querySelector("#adc-st");
      st.textContent = trip ? "⚠️ QUÁ DÒNG (>750) — PHANH MOTOR + BẬT LED!" : "✅ BÌNH THƯỜNG (Motor chạy theo A0)";
      st.style.color = trip ? "#e11d48" : "var(--green-solid)";
    }
    r0.addEventListener("input", update);
    r1.addEventListener("input", update);
    update();
  }

  // 5. PID Position Step-Response Simulator
  function renderPidSim(el) {
    el.innerHTML = `
      <div class="sim-header">
        <strong>Phòng thí nghiệm PID Vị trí: Thử chỉnh Kp, Ki, Kd để hết vọt lố (Overshoot)</strong>
        <div style="display:flex;gap:6px">
          <button class="btn secondary small" data-pid="p-only">Chỉ dùng P (Bị vọt lố)</button>
          <button class="btn secondary small" data-pid="tuned">PID Chuẩn (Êm & Chính xác)</button>
        </div>
      </div>
      <div class="sim-controls">
        <div class="control-group"><label>Kp: <strong id="pid-kp-v">1.6</strong></label><input type="range" id="pid-kp" min="0.2" max="5" step="0.1" value="1.6"></div>
        <div class="control-group"><label>Ki: <strong id="pid-ki-v">0.08</strong></label><input type="range" id="pid-ki" min="0" max="0.5" step="0.02" value="0.08"></div>
        <div class="control-group"><label>Kd: <strong id="pid-kd-v">0.45</strong></label><input type="range" id="pid-kd" min="0" max="2.5" step="0.05" value="0.45"></div>
      </div>
      <canvas class="sim-canvas" id="pid-canvas" width="760" height="190"></canvas>
      <div class="sim-readout">
        <div class="stat-pill"><small>Đích (Target)</small><strong>300 xung</strong></div>
        <div class="stat-pill"><small>Đỉnh lớn nhất (Overshoot)</small><strong id="pid-over">0%</strong></div>
        <div class="stat-pill"><small>Sai số cuối (Steady Error)</small><strong id="pid-err">0 xung</strong></div>
      </div>
    `;

    const kpEl = el.querySelector("#pid-kp");
    const kiEl = el.querySelector("#pid-ki");
    const kdEl = el.querySelector("#pid-kd");
    const canvas = el.querySelector("#pid-canvas");
    const ctx = canvas.getContext("2d");

    function update() {
      const kp = Number(kpEl.value), ki = Number(kiEl.value), kd = Number(kdEl.value);
      el.querySelector("#pid-kp-v").textContent = kp.toFixed(1);
      el.querySelector("#pid-ki-v").textContent = ki.toFixed(2);
      el.querySelector("#pid-kd-v").textContent = kd.toFixed(2);

      // Simple DC motor inertia simulation (80 steps x 50ms = 4s)
      const target = 300;
      let pos = 0, vel = 0, integral = 0, prevErr = target;
      const pts = [0];
      let maxPos = 0;

      for (let i = 0; i < 80; i++) {
        const err = target - pos;
        integral = Math.max(-400, Math.min(400, integral + err));
        const deriv = err - prevErr;
        prevErr = err;
        let u = kp * err + ki * integral + kd * deriv;
        u = Math.max(-255, Math.min(255, u));
        // Motor plant dynamics with viscous damping & static friction
        const accel = (u * 0.14) - vel * 0.28;
        vel += accel;
        pos += vel;
        if (pos > maxPos) maxPos = pos;
        pts.push(pos);
      }

      const overshoot = Math.max(0, ((maxPos - target) / target) * 100);
      const finalErr = Math.round(target - pts[pts.length - 1]);
      el.querySelector("#pid-over").textContent = `${overshoot.toFixed(1)}%`;
      el.querySelector("#pid-err").textContent = `${finalErr} xung`;

      const W = canvas.width, H = canvas.height;
      ctx.fillStyle = "#0b1220";
      ctx.fillRect(0, 0, W, H);

      const maxY = 420;
      const toY = (v) => H - 20 - (Math.max(0, Math.min(maxY, v)) / maxY) * (H - 40);

      // Target line
      ctx.strokeStyle = "#fbbf24";
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(20, toY(target)); ctx.lineTo(W - 20, toY(target)); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#fbbf24";
      ctx.font = "12px 'Space Mono', monospace";
      ctx.fillText("Đích: 300 xung", 26, toY(target) - 7);

      // Actual position curve
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      pts.forEach((v, i) => {
        const x = 20 + (i / (pts.length - 1)) * (W - 40);
        const y = toY(v);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    el.querySelectorAll("[data-pid]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.dataset.pid === "p-only") { kpEl.value = 3.2; kiEl.value = 0; kdEl.value = 0; }
        else { kpEl.value = 1.6; kiEl.value = 0.08; kdEl.value = 0.45; }
        update();
      });
    });

    kpEl.addEventListener("input", update);
    kiEl.addEventListener("input", update);
    kdEl.addEventListener("input", update);
    update();
  }

  return { mount, stopActive };
})();
