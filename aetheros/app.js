/* ============================================================
   AetherOS — Creative Studio  (Vanilla JS, no build step)
   Modules: WindowManager · ParticleStudio · Synth/Sequencer
            · VoiceControl · Persistence
   ============================================================ */
(function () {
  "use strict";

  /* ---------------- tiny helpers ---------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const uid = () => Math.random().toString(36).slice(2, 9);

  /* ============================================================
     AUDIO BUS — one shared AudioContext + analyser + WAV recorder
     ============================================================ */
  const AudioBus = {
    ctx: null, master: null, analyser: null, rec: null,
    recL: [], recR: [], recording: false, recSample: 44100,
    ensure() {
      if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
      const C = window.AudioContext || window.webkitAudioContext;
      this.ctx = new C();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.7;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 1024;
      this.rec = this.ctx.createScriptProcessor(4096, 2, 2);
      this.recSample = this.ctx.sampleRate;
      this.master.connect(this.rec);
      this.rec.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      this.rec.onaudioprocess = (e) => {
        const iL = e.inputBuffer.getChannelData(0);
        const iR = e.inputBuffer.getChannelData(1);
        const oL = e.outputBuffer.getChannelData(0);
        const oR = e.outputBuffer.getChannelData(1);
        oL.set(iL); oR.set(iR); // pass-through
        if (this.recording) {
          this.recL.push(new Float32Array(iL));
          this.recR.push(new Float32Array(iR));
        }
      };
    },
    level() {
      if (!this.analyser) return 0;
      const a = new Uint8Array(this.analyser.fftSize);
      this.analyser.getByteTimeDomainData(a);
      let s = 0;
      for (let i = 0; i < a.length; i++) { const v = (a[i] - 128) / 128; s += v * v; }
      return Math.sqrt(s / a.length); // RMS 0..1
    },
    freqData() {
      if (!this.analyser) return null;
      const a = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.getByteFrequencyData(a);
      return a;
    },
    startRec() { this.ensure(); this.recL = []; this.recR = []; this.recording = true; },
    stopRec() {
      this.recording = false;
      return encodeWAV(this.recL, this.recR, this.recSample);
    }
  };

  // Encode interleaved stereo Float32 chunks into a 16-bit PCM WAV blob.
  function encodeWAV(chL, chR, sr) {
    const L = flatten(chL), R = flatten(chR);
    const len = Math.min(L.length, R.length);
    const buf = new ArrayBuffer(44 + len * 4);
    const v = new DataView(buf);
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, "RIFF"); v.setUint32(4, 36 + len * 4, true); ws(8, "WAVE");
    ws(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
    v.setUint16(22, 2, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true);
    v.setUint16(32, 4, true); v.setUint16(34, 16, true);
    ws(36, "data"); v.setUint32(40, len * 4, true);
    let o = 44;
    for (let i = 0; i < len; i++) {
      v.setInt16(o, clamp(L[i] * 32767, -32768, 32767), true); o += 2;
      v.setInt16(o, clamp(R[i] * 32767, -32768, 32767), true); o += 2;
    }
    return new Blob([buf], { type: "audio/wav" });
  }
  function flatten(chunks) {
    let n = 0; chunks.forEach((c) => (n += c.length));
    const out = new Float32Array(n); let o = 0;
    chunks.forEach((c) => { out.set(c, o); o += c.length; });
    return out;
  }
  function download(blob, name) {
    const a = el("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* ============================================================
     PERSISTENCE
     ============================================================ */
  const Storage = {
    KEY: "aetheros.state.v1",
    save(state) { try { localStorage.setItem(this.KEY, JSON.stringify(state)); } catch (e) {} },
    load() { try { return JSON.parse(localStorage.getItem(this.KEY) || "null"); } catch (e) { return null; } },
    clear() { localStorage.removeItem(this.KEY); }
  };

  /* ============================================================
     WINDOW MANAGER
     ============================================================ */
  const WM = {
    windows: new Map(),
    z: 10,
    taskItems: null,
    activeId: null,

    init() { this.taskItems = $("#taskItems"); },

    open(id) {
      if (this.windows.has(id)) { this.focus(id); return; }
      const def = APPS[id];
      if (!def) return;
      AudioBus.ensure(); // first gesture unlocks audio

      const w = el("div", "window");
      w.dataset.id = id;
      w.style.width = (def.w || 460) + "px";
      w.style.height = (def.h || 360) + "px";
      const saved = (state.windows && state.windows[id]) || {};
      w.style.left = saved.x != null ? saved.x + "px" : (80 + this.windows.size * 36) + "px";
      w.style.top = saved.y != null ? saved.y + "px" : (70 + this.windows.size * 30) + "px";
      if (saved.w) w.style.width = saved.w + "px";
      if (saved.h) w.style.height = saved.h + "px";
      if (saved.max) w.classList.add("maximized");

      const bar = el("div", "win-titlebar");
      const title = el("div", "win-title", def.title);
      const min = el("button", "win-dot min"); min.title = "Minimize";
      const max = el("button", "win-dot max"); max.title = "Maximize";
      const close = el("button", "win-dot close"); close.title = "Close";
      bar.append(title, min, max, close);
      const body = el("div", "win-body");
      const resize = el("div", "win-resize");
      w.append(bar, body, resize);
      $("#windows").append(w);

      const inst = { id, def, el: w, body, focus: false, app: null };
      this.windows.set(id, inst);
      this.makeDraggable(inst, bar, [min, max, close]);
      this.makeResizable(inst, resize);
      min.onclick = () => { w.classList.add("minimized"); this.renderTasks(); };
      max.onclick = () => { w.classList.toggle("maximized"); this.renderTasks(); };
      close.onclick = () => this.close(id);
      w.addEventListener("mousedown", () => this.focus(id));

      // mount app
      const app = def.mount(body, inst);
      inst.app = app;
      if (app && app.onResize) app.onResize();

      this.focus(id);
      this.renderTasks();
      persist();
    },

    focus(id) {
      const inst = this.windows.get(id);
      if (!inst) return;
      inst.el.style.zIndex = ++this.z;
      this.activeId = id;
      this.renderTasks();
    },

    close(id) {
      const inst = this.windows.get(id);
      if (!inst) return;
      if (inst.app && inst.app.onClose) inst.app.onClose();
      inst.el.remove();
      this.windows.delete(id);
      this.renderTasks();
      persist();
    },

    makeDraggable(inst, handle, ignore) {
      let sx, sy, ox, oy, drag = false;
      handle.addEventListener("mousedown", (e) => {
        if (e.target.closest(".win-dot")) return;
        drag = true; sx = e.clientX; sy = e.clientY;
        ox = inst.el.offsetLeft; oy = inst.el.offsetTop;
        inst.el.classList.remove("maximized");
        e.preventDefault();
      });
      window.addEventListener("mousemove", (e) => {
        if (!drag) return;
        inst.el.style.left = clamp(ox + e.clientX - sx, -200, innerWidth - 80) + "px";
        inst.el.style.top = clamp(oy + e.clientY - sy, 0, innerHeight - 60) + "px";
      });
      window.addEventListener("mouseup", () => { if (drag) { drag = false; persist(); } });
    },

    makeResizable(inst, grip) {
      let sx, sy, ow, oh, res = false;
      grip.addEventListener("mousedown", (e) => {
        res = true; sx = e.clientX; sy = e.clientY;
        ow = inst.el.offsetWidth; oh = inst.el.offsetHeight; e.preventDefault(); e.stopPropagation();
      });
      window.addEventListener("mousemove", (e) => {
        if (!res) return;
        inst.el.style.width = clamp(ow + e.clientX - sx, 320, innerWidth - 20) + "px";
        inst.el.style.height = clamp(oh + e.clientY - sy, 220, innerHeight - 20) + "px";
        if (inst.app && inst.app.onResize) inst.app.onResize();
      });
      window.addEventListener("mouseup", () => { if (res) { res = false; persist(); } });
    },

    renderTasks() {
      this.taskItems.innerHTML = "";
      this.windows.forEach((inst, id) => {
        const c = el("div", "task-chip" + (id === this.activeId ? " active" : ""), inst.def.title);
        c.onclick = () => {
          if (inst.el.classList.contains("minimized")) inst.el.classList.remove("minimized");
          else if (id === this.activeId) inst.el.classList.add("minimized");
          this.focus(id);
        };
        this.taskItems.append(c);
      });
    }
  };

  /* ============================================================
     APP DEFINITIONS
     ============================================================ */
  const APPS = {
    /* ---------- 1. Particle Studio (Three.js) ---------- */
    particles: {
      title: "Particle Studio", w: 520, h: 460,
      mount(body) {
        const wrap = el("div", "studio-wrap");
        const canvas = el("canvas", "studio-canvas");
        wrap.append(canvas); body.append(wrap);

        const ctrls = el("div");
        ctrls.innerHTML = `
          <div class="row"><label>Count</label><input type="range" id="pCount" min="500" max="60000" step="500" value="12000"><span class="badge" id="pCountV"></span></div>
          <div class="row"><label>Speed</label><input type="range" id="pSpeed" min="0" max="3" step="0.05" value="0.7"></div>
          <div class="row"><label>Noise Freq</label><input type="range" id="pFreq" min="0" max="3" step="0.05" value="0.8"></div>
          <div class="row"><label>Glow</label><input type="range" id="pGlow" min="0.2" max="4" step="0.1" value="1.6"></div>
          <div class="row"><label>Palette</label>
            <input type="color" id="c1" value="#00f0ff">
            <input type="color" id="c2" value="#ff00c8">
            <input type="color" id="c3" value="#7b2ff7">
          </div>
          <div class="row">
            <button class="btn" id="pPng">PNG</button>
            <button class="btn ghost" id="pWebm">Record WebM (8s)</button>
            <button class="btn ghost" id="pRand">Randomize</button>
          </div>
          <div class="hint">Reacts to mouse (parallax) and live audio level from the Synth app.</div>`;
        body.append(ctrls);

        const params = Object.assign({ count: 12000, speed: 0.7, freq: 0.8, glow: 1.6,
          c1: "#00f0ff", c2: "#ff00c8", c3: "#7b2ff7" }, (state.particles || {}));

        // --- Three.js scene ---
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, alpha: false });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x05010f, 0.0016);
        const camera = new THREE.PerspectiveCamera(60, 1, 1, 4000);
        camera.position.z = 900;

        // soft round sprite for glow
        const tex = (() => {
          const c = document.createElement("canvas"); c.width = c.height = 64;
          const g = c.getContext("2d");
          const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
          grd.addColorStop(0, "rgba(255,255,255,1)");
          grd.addColorStop(0.4, "rgba(255,255,255,0.5)");
          grd.addColorStop(1, "rgba(255,255,255,0)");
          g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
          return new THREE.CanvasTexture(c);
        })();

        let geo, pts, base, mat;
        function build() {
          if (pts) { scene.remove(pts); geo.dispose(); mat.dispose(); }
          const N = params.count;
          const pos = new Float32Array(N * 3);
          const col = new Float32Array(N * 3);
          base = new Float32Array(N * 3);
          const pc = [new THREE.Color(params.c1), new THREE.Color(params.c2), new THREE.Color(params.c3)];
          for (let i = 0; i < N; i++) {
            const r = 200 + Math.random() * 700;
            const t = Math.random() * Math.PI * 2;
            const p = Math.acos(2 * Math.random() - 1);
            const x = r * Math.sin(p) * Math.cos(t);
            const y = r * Math.sin(p) * Math.sin(t) * 0.6;
            const z = r * Math.cos(p);
            base[i * 3] = x; base[i * 3 + 1] = y; base[i * 3 + 2] = z;
            pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
            const cc = pc[i % 3];
            col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
          }
          geo = new THREE.BufferGeometry();
          geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
          geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
          mat = new THREE.PointsMaterial({ size: params.glow, map: tex, vertexColors: true,
            transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
          pts = new THREE.Points(geo, mat);
          scene.add(pts);
        }
        build();

        function resize() {
          const w = wrap.clientWidth, h = wrap.clientHeight;
          renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
        }
        resize();

        let raf, t = 0, mx = 0, my = 0;
        function animate() {
          raf = requestAnimationFrame(animate);
          t += 0.01 * params.speed;
          const lvl = AudioBus.level();
          const arr = geo.attributes.position.array;
          const f = params.freq;
          for (let i = 0; i < params.count; i++) {
            const ix = i * 3, x = base[ix], y = base[ix + 1], z = base[ix + 2];
            const d = Math.sin(x * 0.002 * f + t) * Math.cos(y * 0.002 * f + t) * (40 + lvl * 400);
            arr[ix] = x + d; arr[ix + 1] = y + d * 0.6; arr[ix + 2] = z + d;
          }
          geo.attributes.position.needsUpdate = true;
          if (mat) mat.size = params.glow * (1 + lvl * 1.5);
          camera.position.x += (mx * 400 - camera.position.x) * 0.05;
          camera.position.y += (-my * 300 - camera.position.y) * 0.05;
          camera.lookAt(0, 0, 0);
          scene.rotation.y += 0.0008 + lvl * 0.01;
          renderer.render(scene, camera);
        }
        animate();

        wrap.addEventListener("mousemove", (e) => {
          mx = (e.offsetX / wrap.clientWidth) * 2 - 1;
          my = (e.offsetY / wrap.clientHeight) * 2 - 1;
        });

        // --- controls binding ---
        const $p = (id) => $("#" + id, body);
        const sync = () => { state.particles = Object.assign({}, params); persist(); };
        $p("pCount").value = params.count; $p("pCountV").textContent = params.count;
        $p("pSpeed").value = params.speed; $p("pFreq").value = params.freq; $p("pGlow").value = params.glow;
        $p("c1").value = params.c1; $p("c2").value = params.c2; $p("c3").value = params.c3;
        $p("pCount").oninput = (e) => { params.count = +e.target.value; $p("pCountV").textContent = params.count; build(); resize(); sync(); };
        $p("pSpeed").oninput = (e) => { params.speed = +e.target.value; sync(); };
        $p("pFreq").oninput = (e) => { params.freq = +e.target.value; sync(); };
        $p("pGlow").oninput = (e) => { params.glow = +e.target.value; sync(); };
        [$p("c1"), $p("c2"), $p("c3")].forEach((inp, i) => inp.oninput = (e) => {
          [params.c1, params.c2, params.c3][i] = e.target.value; build(); sync();
        });
        $p("pRand").onclick = () => {
          const rc = () => "#" + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0");
          params.c1 = rc(); params.c2 = rc(); params.c3 = rc();
          $p("c1").value = params.c1; $p("c2").value = params.c2; $p("c3").value = params.c3;
          build(); sync();
        };
        $p("pPng").onclick = () => download(renderer.domElement.toDataURL("image/png"), "aetheros-particles.png");
        $p("pWebm").onclick = () => {
          const stream = renderer.domElement.captureStream(30);
          const rec = new MediaRecorder(stream, { mimeType: "video/webm" });
          const ch = []; rec.ondataavailable = (e) => ch.push(e.data);
          rec.onstop = () => download(new Blob(ch, { type: "video/webm" }), "aetheros-particles.webm");
          rec.start(); $p("pWebm").textContent = "Recording…";
          setTimeout(() => { rec.stop(); $p("pWebm").textContent = "Record WebM (8s)"; }, 8000);
        };

        return {
          onResize: resize,
          onClose() { cancelAnimationFrame(raf); renderer.dispose(); }
        };
      }
    },

    /* ---------- 2. Synth + 16-step Sequencer + Visualizer + WAV ---------- */
    synth: {
      title: "Synth & Beat", w: 560, h: 520,
      mount(body) {
        const ctrls = el("div");
        ctrls.innerHTML = `
          <div class="row"><label>Osc</label>
            <select id="sOsc"><option>sine</option><option>square</option><option>sawtooth</option><option>triangle</option></select>
            <label>Cutoff</label><input type="range" id="sCut" min="200" max="8000" value="2200">
          </div>
          <div class="row"><label>Attack</label><input type="range" id="sA" min="0.005" max="1" step="0.005" value="0.02">
            <label>Release</label><input type="range" id="sR" min="0.05" max="2" step="0.05" value="0.4">
          </div>
          <div class="row"><label>Tempo</label><input type="range" id="sBpm" min="60" max="180" value="120">
            <span class="badge" id="sBpmV">120</span> BPM
            <button class="btn" id="sPlay">▶ Play</button>
            <button class="btn ghost" id="sRec">● Rec WAV</button>
          </div>
          <canvas id="viz" height="120" style="height:120px"></canvas>
          <div class="seq" id="seq"></div>
          <div class="hint">Tracks: Kick · Snare · Hi-Hat · Synth. Click steps to toggle. Synth track plays a pluck with current OSC/ADSR.</div>`;
        body.append(ctrls);

        const P = Object.assign({ osc: "sine", cut: 2200, a: 0.02, r: 0.4, bpm: 120,
          pattern: null }, (state.synth || {}));
        if (!P.pattern) {
          P.pattern = {
            kick: Array(16).fill(0), snare: Array(16).fill(0), hat: Array(16).fill(0), syn: Array(16).fill(0)
          };
          [0, 4, 8, 12].forEach((i) => (P.pattern.kick[i] = 1));
          [4, 12].forEach((i) => (P.pattern.snare[i] = 1));
          [0, 2, 4, 6, 8, 10, 12, 14].forEach((i) => (P.pattern.hat[i] = 1));
          [0, 3, 6, 10].forEach((i) => (P.pattern.syn[i] = 1));
        }

        const cfg = { osc: P.osc, cut: P.cut, a: P.a, r: P.r };
        const $s = (id) => $("#" + id, body);
        const seq = $s("seq");
        const tracks = ["kick", "snare", "hat", "syn"];
        const labels = { kick: "Kick", snare: "Snare", hat: "Hi-Hat", syn: "Synth" };
        const cells = {};
        // header row
        seq.append(el("div", "seq-head", ""));
        for (let i = 0; i < 16; i++) seq.append(el("div", "seq-head", (i + 1)));
        tracks.forEach((tr) => {
          seq.append(el("div", "track-label", labels[tr]));
          cells[tr] = [];
          for (let i = 0; i < 16; i++) {
            const c = el("div", "step" + (P.pattern[tr][i] ? " on" : ""));
            c.onclick = () => { P.pattern[tr][i] = P.pattern[tr][i] ? 0 : 1; c.classList.toggle("on"); sync(); };
            seq.append(c); cells[tr].push(c);
          }
        });

        const viz = $s("viz"); const vctx = viz.getContext("2d");
        function drawViz() {
          requestAnimationFrame(drawViz);
          const w = viz.width = viz.clientWidth, h = 120;
          vctx.clearRect(0, 0, w, h);
          const fd = AudioBus.freqData();
          if (!fd) return;
          const bw = w / fd.length;
          for (let i = 0; i < fd.length; i++) {
            const v = fd[i] / 255;
            vctx.fillStyle = `hsl(${190 + v * 90},90%,${40 + v * 30}%)`;
            vctx.fillRect(i * bw, h - v * h, bw + 0.5, v * h);
          }
        }
        drawViz();

        // --- synth voices ---
        function note(freq, time, dur, type, cutoff, a, r, gainVal = 0.5) {
          const ctx = AudioBus.ctx;
          const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq;
          const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = cutoff;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0, time);
          g.gain.linearRampToValueAtTime(gainVal, time + a);
          g.gain.exponentialRampToValueAtTime(0.0001, time + dur + r);
          o.connect(f); f.connect(g); g.connect(AudioBus.master);
          o.start(time); o.stop(time + dur + r + 0.05);
        }
        function kick(t) {
          const ctx = AudioBus.ctx; const o = ctx.createOscillator(); const g = ctx.createGain();
          o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.12);
          g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
          o.connect(g); g.connect(AudioBus.master); o.start(t); o.stop(t + 0.32);
        }
        function noiseBuf() {
          const ctx = AudioBus.ctx; const b = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
          const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b;
        }
        function snare(t) {
          const ctx = AudioBus.ctx; const s = ctx.createBufferSource(); s.buffer = noiseBuf();
          const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 1200;
          const g = ctx.createGain(); g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
          s.connect(f); f.connect(g); g.connect(AudioBus.master); s.start(t); s.stop(t + 0.22);
        }
        function hat(t) {
          const ctx = AudioBus.ctx; const s = ctx.createBufferSource(); s.buffer = noiseBuf();
          const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 7000;
          const g = ctx.createGain(); g.gain.setValueAtTime(0.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
          s.connect(f); f.connect(g); g.connect(AudioBus.master); s.start(t); s.stop(t + 0.06);
        }
        const SYN_NOTE = 130.81; // C3

        // --- scheduler ---
        let playing = false, step = 0, nextTime = 0, timer = null;
        function scheduler() {
          const spb = 60 / P.bpm / 4; // sec per 16th
          while (nextTime < AudioBus.ctx.currentTime + 0.1) {
            const t = nextTime;
            if (P.pattern.kick[step]) kick(t);
            if (P.pattern.snare[step]) snare(t);
            if (P.pattern.hat[step]) hat(t);
            if (P.pattern.syn[step]) note(SYN_NOTE, t, spb * 0.9, cfg.osc, cfg.cut, cfg.a, cfg.r, 0.4);
            // playhead UI
            const s = step;
            setTimeout(() => tracks.forEach((tr) => cells[tr].forEach((c, i) => c.classList.toggle("playhead", i === s))), Math.max(0, (t - AudioBus.ctx.currentTime) * 1000));
            step = (step + 1) % 16; nextTime += spb;
          }
        }
        function play(b) {
          AudioBus.ensure();
          playing = b; $s("sPlay").textContent = b ? "⏸ Pause" : "▶ Play";
          if (b) { step = 0; nextTime = AudioBus.ctx.currentTime + 0.05; timer = setInterval(scheduler, 25); }
          else clearInterval(timer);
        }

        // control bindings
        const sync = () => { state.synth = Object.assign({}, P, { pattern: P.pattern }); persist(); };
        $s("sOsc").value = cfg.osc; $s("sCut").value = cfg.cut; $s("sA").value = cfg.a; $s("sR").value = cfg.r; $s("sBpm").value = P.bpm;
        $s("sBpmV").textContent = P.bpm;
        $s("sOsc").onchange = (e) => { cfg.osc = e.target.value; };
        $s("sCut").oninput = (e) => { cfg.cut = +e.target.value; };
        $s("sA").oninput = (e) => { cfg.a = +e.target.value; };
        $s("sR").oninput = (e) => { cfg.r = +e.target.value; };
        $s("sBpm").oninput = (e) => { P.bpm = +e.target.value; $s("sBpmV").textContent = P.bpm; sync(); };
        $s("sPlay").onclick = () => play(!playing);
        $s("sRec").onclick = () => {
          AudioBus.ensure();
          const btn = $s("sRec");
          if (!AudioBus.recording) { AudioBus.startRec(); btn.textContent = "■ Stop"; btn.classList.add("ghost"); }
          else { const blob = AudioBus.stopRec(); download(blob, "aetheros-loop.wav"); btn.textContent = "● Rec WAV"; btn.classList.remove("ghost"); }
        };

        return { onClose() { play(false); } };
      }
    },

    /* ---------- 3. Voice Command Center ---------- */
    voice: {
      title: "Voice Core", w: 420, h: 340,
      mount(body) {
        const ctrls = el("div");
        ctrls.innerHTML = `
          <div class="voice-status" id="vStat">Idle. Press <b>Start</b> and speak a command.</div>
          <div class="row">
            <button class="btn" id="vStart">🎙 Start Listening</button>
            <button class="btn ghost" id="vStop">Stop</button>
            <button class="btn ghost" id="vTest">🔊 Test TTS</button>
          </div>
          <div class="hint">Try: <span class="cmd-pill">open synth</span><span class="cmd-pill">open particles</span>
          <span class="cmd-pill">open voice</span><span class="cmd-pill">theme cyberpunk</span>
          <span class="cmd-pill">theme glass</span><span class="cmd-pill">record audio</span>
          <span class="cmd-pill">maximize visualizer</span><span class="cmd-pill">stop</span></div>
          <div class="voice-cmd" id="vLog"></div>`;
        body.append(ctrls);
        const stat = $("#vStat", body), log = $("#vLog", body);
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        let rec = null;

        function speak(t) { if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(t); speechSynthesis.speak(u); } }
        function logc(t) { const d = el("div", "voice-cmd", "› " + t); log.prepend(d); }

        const COMMANDS = [
          { re: /open (synth|beat|sequencer)/, fn: () => WM.open("synth") },
          { re: /open (particle|visualizer|studio)/, fn: () => WM.open("particles") },
          { re: /open (voice|command)/, fn: () => WM.open("voice") },
          { re: /open (preset|file|settings)/, fn: () => WM.open("files") },
          { re: /theme (cyberpunk|neon)/, fn: () => setTheme("cyberpunk") },
          { re: /theme (glass|light|default)/, fn: () => setTheme("glass") },
          { re: /record (audio|wav|sound)/, fn: () => { WM.open("synth"); setTimeout(() => $("#sRec", document) && $("#sRec", document).click(), 400); } },
          { re: /maximize (visualizer|particle|studio|window)/, fn: () => { const id = WM.activeId; if (id) $(`.window[data-id="${id}"] .win-dot.max`)?.click(); } },
          { re: /minimize/, fn: () => { const id = WM.activeId; if (id) $(`.window[data-id="${id}"] .win-dot.min`)?.click(); } },
          { re: /stop listening|stop/, fn: () => stop() }
        ];

        function handle(text) {
          logc(text);
          let done = false;
          for (const c of COMMANDS) if (c.re.test(text.toLowerCase())) { c.fn(); speak("Done: " + text); done = true; break; }
          if (!done) speak("Command not recognized");
        }

        function start() {
          if (!SR) { stat.textContent = "Web Speech API not supported in this browser."; return; }
          rec = new SR(); rec.continuous = true; rec.interimResults = false; rec.lang = "en-US";
          rec.onresult = (e) => { const t = e.results[e.results.length - 1][0].transcript.trim(); stat.textContent = "Heard: " + t; handle(t); };
          rec.onerror = (e) => { stat.textContent = "Error: " + e.error; };
          rec.onend = () => { if (rec && rec.keep) setTimeout(() => rec.start(), 300); };
          rec.keep = true; rec.start(); stat.textContent = "Listening…";
        }
        function stop() { if (rec) { rec.keep = false; rec.stop(); } stat.textContent = "Idle."; }

        $("#vStart", body).onclick = start;
        $("#vStop", body).onclick = stop;
        $("#vTest", body).onclick = () => speak("AetherOS voice core online.");

        return { onClose() { stop(); } };
      }
    },

    /* ---------- 4. Persistence / Presets ---------- */
    files: {
      title: "Presets", w: 420, h: 320,
      mount(body) {
        const ctrls = el("div");
        ctrls.innerHTML = `
          <div class="row">
            <button class="btn" id="fSave">💾 Save Workspace</button>
            <button class="btn ghost" id="fExport">⬇ Export JSON</button>
            <button class="btn ghost" id="fImport">⬆ Import JSON</button>
          </div>
          <div class="row">
            <button class="btn ghost" id="fReset">⟲ Reset Layout</button>
            <button class="btn ghost" id="fClear">🗑 Clear Storage</button>
          </div>
          <div class="hint">Workspace (window positions, theme, particle + synth settings) auto-saves to localStorage.
          Export bundles everything into a portable .json preset file.</div>
          <div class="voice-cmd" id="fLog"></div>
          <input type="file" id="fFile" accept="application/json" hidden>`;
        body.append(ctrls);
        const log = $("#fLog", body);
        const say = (t) => (log.textContent = t);

        $("#fSave", body).onclick = () => { persist(); say("Saved to localStorage."); };
        $("#fExport", body).onclick = () => { download(new Blob([JSON.stringify(collectState(), null, 2)], { type: "application/json" }), "aetheros-preset.json"); };
        $("#fImport", body).onclick = () => $("#fFile", body).click();
        $("#fFile", body).onchange = (e) => {
          const f = e.target.files[0]; if (!f) return;
          const rd = new FileReader();
          rd.onload = () => { try { applyState(JSON.parse(rd.result)); say("Imported preset."); } catch (err) { say("Invalid JSON."); } };
          rd.readAsText(f);
        };
        $("#fReset", body).onclick = () => { WM.windows.forEach((_, id) => WM.close(id)); applyWindowDefaults(); persist(); say("Layout reset."); };
        $("#fClear", body).onclick = () => { Storage.clear(); say("Storage cleared."); };
        return {};
      }
    }
  };

  /* ============================================================
     STATE + PERSISTENCE GLUE
     ============================================================ */
  let state = Storage.load() || { theme: "glass", windows: {}, particles: null, synth: null };

  function collectState() {
    const w = {};
    WM.windows.forEach((inst, id) => {
      w[id] = { x: inst.el.offsetLeft, y: inst.el.offsetTop, w: inst.el.offsetWidth, h: inst.el.offsetHeight,
        max: inst.el.classList.contains("maximized") };
    });
    return { theme: document.documentElement.dataset.theme, windows: w, particles: state.particles, synth: state.synth };
  }
  function persist() { state.theme = document.documentElement.dataset.theme; state.windows = collectWindowState(); Storage.save(state); }
  function collectWindowState() {
    const w = {};
    WM.windows.forEach((inst, id) => {
      w[id] = { x: inst.el.offsetLeft, y: inst.el.offsetTop, w: inst.el.offsetWidth, h: inst.el.offsetHeight,
        max: inst.el.classList.contains("maximized") };
    });
    return w;
  }
  function applyState(s) {
    if (s.theme) setTheme(s.theme);
    state.particles = s.particles || state.particles;
    state.synth = s.synth || state.synth;
    if (s.windows) state.windows = s.windows;
    // reopen saved windows
    Object.keys(s.windows || {}).forEach((id) => { if (APPS[id]) WM.open(id); });
    persist();
  }
  function applyWindowDefaults() { state.windows = {}; }

  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    state.theme = t; persist();
  }

  /* ============================================================
     BOOT + GLOBAL UI WIRING
     ============================================================ */
  function boot() {
    const fill = $("#bootFill"), status = $("#bootStatus");
    const steps = ["Initializing kernel…", "Mounting audio bus…", "Loading window manager…", "Ready."];
    let i = 0;
    const iv = setInterval(() => {
      status.textContent = steps[i]; fill.style.width = ((i + 1) / steps.length) * 100 + "%";
      i++; if (i >= steps.length) { clearInterval(iv); setTimeout(enter, 350); }
    }, 420);
  }
  function enter() {
    $("#boot").classList.add("hidden");
    $("#desktop").classList.remove("hidden");
    setTheme(state.theme || "glass");
    WM.init();
    wireGlobal();
    if (state.windows && Object.keys(state.windows).length) Object.keys(state.windows).forEach((id) => { if (APPS[id]) WM.open(id); });
    tickClock();
  }

  function wireGlobal() {
    // launcher + start menu open apps
    document.querySelectorAll("[data-app]").forEach((b) => b.onclick = () => { WM.open(b.dataset.app); closeStart(); });
    $("#startBtn").onclick = () => $("#startMenu").classList.toggle("hidden");
    $("#smSave").onclick = () => { persist(); flash("Saved."); };
    $("#smExport").onclick = () => download(new Blob([JSON.stringify(collectState(), null, 2)], { type: "application/json" }), "aetheros-preset.json");
    $("#smImport").onclick = () => $("#importFile").click();
    $("#importFile").onchange = (e) => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader();
      rd.onload = () => { try { applyState(JSON.parse(rd.result)); } catch (err) { alert("Invalid JSON"); } }; rd.readAsText(f); };
    $("#smReset").onclick = () => { WM.windows.forEach((_, id) => WM.close(id)); applyWindowDefaults(); persist(); closeStart(); };
    $("#themeBtn").onclick = () => setTheme(document.documentElement.dataset.theme === "glass" ? "cyberpunk" : "glass");
    $("#voiceToggle").onclick = () => WM.open("voice");
    // taskbar mini visualizer
    const tb = $("#tbViz"), tx = tb.getContext("2d");
    (function viz() {
      requestAnimationFrame(viz);
      const w = tb.width, h = tb.height; tx.clearRect(0, 0, w, h);
      const fd = AudioBus.freqData(); if (!fd) return;
      const bars = 24, step = Math.floor(fd.length / bars);
      for (let i = 0; i < bars; i++) {
        const v = fd[i * step] / 255; tx.fillStyle = `hsl(${180 + v * 80},90%,60%)`;
        tx.fillRect(i * (w / bars), h - v * h, w / bars - 1, v * h);
      }
    })();
    // keyboard shortcuts
    window.addEventListener("keydown", (e) => {
      if (e.ctrlKey && e.key >= "1" && e.key <= "9") {
        const ids = Object.keys(APPS); const id = ids[+e.key - 1]; if (id) WM.open(id);
      }
      if (e.key === "Escape") closeStart();
    });
    document.addEventListener("click", (e) => { if (!e.target.closest("#startMenu") && !e.target.closest("#startBtn")) closeStart(); });
  }
  function closeStart() { $("#startMenu").classList.add("hidden"); }
  function flash(t) { const s = $("#bootStatus"); /* reuse not visible; simple alert-free */ console.log(t); }

  function tickClock() {
    const c = $("#clock");
    setInterval(() => { const d = new Date(); c.textContent = d.toTimeString().slice(0, 5); }, 1000);
  }

  // expose a couple helpers for voice commands
  window.AetherOS = { WM, setTheme, state };

  boot();
})();
