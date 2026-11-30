// src/audio/sfx.ts
/* ============================================================================
 * Efectos de sonido sintetizados con Web Audio API (sin archivos de audio).
 * Suenan a ordenador de los 80: altavoz de PC, teclas mecánicas y el zumbido
 * de un tubo CRT.
 *
 * Los navegadores no permiten reproducir audio hasta el primer gesto del
 * usuario (clic o tecla). Hasta entonces todas las llamadas se ignoran en
 * silencio; `unlock()` se engancha a ese primer gesto.
 * ========================================================================== */

/** Sonidos que la historia puede pedir por línea ("sound" en machine.json) */
export type SoundCue = "beep" | "jingle" | "tada" | "boom";

const STORAGE_KEY = "nyt-sound";
const MASTER_VOLUME = 0.35;

class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private hum: { stop: () => void } | null = null;
  private humWanted = false;
  private lastClick = 0;

  /** El usuario puede silenciar el sonido; se recuerda entre visitas */
  enabled = (() => {
    try {
      return localStorage.getItem(STORAGE_KEY) !== "off";
    } catch {
      return true;
    }
  })();

  // ---------------- Ciclo de vida ----------------

  /** Llamar en el primer gesto del usuario */
  unlock(): void {
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? MASTER_VOLUME : 0;
      this.master.connect(this.ctx.destination);
      this.noise = this.makeNoise();
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    if (this.humWanted && !this.hum) this.startHumNow();
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    try {
      localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
    } catch {
      /* modo privado: no pasa nada */
    }
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(
        on ? MASTER_VOLUME : 0,
        this.ctx.currentTime,
        0.02
      );
    }
  }

  private get ready(): boolean {
    return !!this.ctx && !!this.master && this.ctx.state === "running";
  }

  // ---------------- Interacciones ----------------

  /** Tecla al escribir la terminal (limitado para no saturar) */
  keyClick(soft = false): void {
    if (!this.ready) return;
    const now = performance.now();
    if (now - this.lastClick < 38) return;
    this.lastClick = now;
    this.noiseBurst({
      dur: 0.022,
      gain: soft ? 0.05 : 0.14,
      filter: "bandpass",
      freq: 2200 + Math.random() * 1600,
      q: 3,
    });
    this.tone({ freq: 1100 + Math.random() * 300, dur: 0.012, gain: soft ? 0.01 : 0.03 });
  }

  /** Pasar el foco o el ratón por una opción */
  tick(): void {
    if (!this.ready) return;
    this.tone({ freq: 1760, dur: 0.018, gain: 0.04, type: "square" });
  }

  /** Elegir una opción: golpe de tecla Enter */
  enter(): void {
    if (!this.ready) return;
    this.noiseBurst({ dur: 0.05, gain: 0.22, filter: "bandpass", freq: 900, q: 1.5 });
    this.tone({ freq: 140, dur: 0.07, gain: 0.18, type: "sine", delay: 0.01 });
    this.tone({ freq: 880, dur: 0.06, gain: 0.05, type: "square", delay: 0.06 });
  }

  /** Botón mecánico (RESET) */
  button(): void {
    if (!this.ready) return;
    this.noiseBurst({ dur: 0.03, gain: 0.25, filter: "highpass", freq: 1500 });
    this.noiseBurst({ dur: 0.03, gain: 0.18, filter: "highpass", freq: 1200, delay: 0.09 });
  }

  /** Interruptor basculante (POWER, SONIDO) */
  toggle(): void {
    if (!this.ready) return;
    this.noiseBurst({ dur: 0.04, gain: 0.3, filter: "bandpass", freq: 2500, q: 2 });
    this.tone({ freq: 90, dur: 0.05, gain: 0.15 });
  }

  /** Objeto conseguido: arpegio ascendente de 8 bits */
  pickup(): void {
    if (!this.ready) return;
    [659.25, 830.61, 987.77, 1318.5].forEach((f, i) =>
      this.tone({ freq: f, dur: 0.08, gain: 0.07, type: "square", delay: i * 0.06 })
    );
  }

  /** Dibujo ASCII apareciendo: ráfaga de tics como una impresora */
  draw(): void {
    if (!this.ready) return;
    for (let i = 0; i < 12; i++) {
      this.noiseBurst({
        dur: 0.015,
        gain: 0.08,
        filter: "bandpass",
        freq: 2600 + (i % 3) * 400,
        q: 4,
        delay: i * 0.05,
      });
    }
  }

  // ---------------- Monitor ----------------

  /** Encendido del tubo: golpe de relé, chisporroteo y zumbido que sube */
  powerOn(): void {
    this.humWanted = true;
    if (!this.ready) return;
    this.tone({ freq: 55, dur: 0.35, gain: 0.3, type: "sine" });
    this.noiseBurst({ dur: 0.25, gain: 0.08, filter: "highpass", freq: 4000, delay: 0.05 });
    this.sweep({ from: 180, to: 1400, dur: 0.45, gain: 0.05, type: "sine", delay: 0.05 });
    setTimeout(() => this.startHumNow(), 450);
  }

  /** Apagado: barrido descendente y el zumbido se corta */
  powerOff(): void {
    this.humWanted = false;
    this.stopHum();
    if (!this.ready) return;
    this.sweep({ from: 1400, to: 50, dur: 0.55, gain: 0.08, type: "sine" });
    this.noiseBurst({ dur: 0.06, gain: 0.12, filter: "lowpass", freq: 600, delay: 0.5 });
  }

  // ---------------- Efectos de la historia ----------------

  /** danger: pitido de alarma del altavoz del PC */
  alarm(): void {
    if (!this.ready) return;
    for (let i = 0; i < 3; i++) {
      this.tone({ freq: 988, dur: 0.11, gain: 0.09, type: "square", delay: i * 0.24 });
      this.tone({ freq: 740, dur: 0.11, gain: 0.09, type: "square", delay: i * 0.24 + 0.12 });
    }
  }

  /** shake: retumbo grave */
  rumble(): void {
    if (!this.ready) return;
    this.tone({ freq: 48, dur: 0.6, gain: 0.35, type: "sine" });
    this.noiseBurst({ dur: 0.55, gain: 0.25, filter: "lowpass", freq: 160 });
  }

  /** glitch: interferencia digital */
  glitch(): void {
    if (!this.ready) return;
    for (let i = 0; i < 9; i++) {
      const delay = i * 0.06 + Math.random() * 0.03;
      if (Math.random() < 0.5) {
        this.tone({
          freq: 200 + Math.random() * 3000,
          dur: 0.03 + Math.random() * 0.04,
          gain: 0.06,
          type: "square",
          delay,
        });
      } else {
        this.noiseBurst({ dur: 0.04, gain: 0.12, filter: "highpass", freq: 3000, delay });
      }
    }
  }

  /** blackout: golpe seco y silencio */
  blackout(): void {
    if (!this.ready) return;
    this.stopHum();
    this.sweep({ from: 160, to: 35, dur: 0.35, gain: 0.35, type: "sine" });
    this.noiseBurst({ dur: 0.08, gain: 0.15, filter: "lowpass", freq: 800 });
  }

  /** Tras el apagón vuelve el zumbido del tubo */
  blackoutEnd(): void {
    if (this.humWanted && this.ready) this.startHumNow();
  }

  /** Sonidos pedidos por la historia */
  play(cue: SoundCue): void {
    if (!this.ready) return;
    if (cue === "beep") this.tone({ freq: 880, dur: 0.14, gain: 0.1, type: "square" });
    if (cue === "jingle") this.jingle();
    if (cue === "tada") this.tada();
    if (cue === "boom") this.boom();
  }

  /** Explosión: estallido, retumbo que cae y escombros chisporroteando */
  private boom(): void {
    const ctx = this.ctx!;
    const t = ctx.currentTime;

    // Estallido: ruido con un filtro que se va cerrando (de brillante a sordo)
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(5000, t);
    lp.frequency.exponentialRampToValueAtTime(140, t + 1.6);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(1.1, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    src.connect(lp).connect(g).connect(this.master!);
    src.start(t);
    src.stop(t + 2.3);

    // Retumbo grave que cae
    this.sweep({ from: 110, to: 28, dur: 1.6, gain: 0.9, type: "sine" });
    this.sweep({ from: 70, to: 22, dur: 1.9, gain: 0.5, type: "triangle", delay: 0.02 });

    // Escombros: chasquidos sueltos que se apagan
    for (let i = 0; i < 14; i++) {
      this.noiseBurst({
        dur: 0.02 + Math.random() * 0.04,
        gain: 0.25 * (1 - i / 14),
        filter: "bandpass",
        freq: 800 + Math.random() * 3500,
        q: 2,
        delay: 0.15 + i * 0.07 + Math.random() * 0.05,
      });
    }
  }

  // ---------------- Música ----------------

  /** Primeros compases de «Jingle Bells» (J. L. Pierpont, 1857, dominio público) */
  private jingle(): void {
    const E = 659.25, G = 783.99, C = 523.25, D = 587.33;
    const beat = 0.17;
    const notes: Array<[number, number]> = [
      [E, 1], [E, 1], [E, 2],
      [E, 1], [E, 1], [E, 2],
      [E, 1], [G, 1], [C, 1.5], [D, 0.5], [E, 4],
    ];
    let t = 0;
    for (const [freq, beats] of notes) {
      this.bell(freq, beats * beat, t);
      t += beats * beat;
    }
    // cascabeles
    for (let i = 0; i < 16; i++) {
      this.noiseBurst({
        dur: 0.03,
        gain: 0.05,
        filter: "highpass",
        freq: 7000,
        delay: i * beat,
      });
    }
  }

  /** «¡Tachán!» de 8 bits */
  private tada(): void {
    const seq = [523.25, 659.25, 783.99, 1046.5];
    seq.forEach((f, i) =>
      this.tone({ freq: f, dur: 0.09, gain: 0.08, type: "square", delay: i * 0.07 })
    );
    [523.25, 659.25, 783.99, 1046.5].forEach((f) =>
      this.tone({ freq: f, dur: 0.6, gain: 0.05, type: "square", delay: 0.32 })
    );
  }

  /** Nota de campana: triángulo + armónicos que se apagan rápido */
  private bell(freq: number, dur: number, delay: number): void {
    this.tone({ freq, dur: dur * 0.95, gain: 0.12, type: "triangle", delay, release: 0.6 });
    this.tone({ freq: freq * 2, dur: 0.25, gain: 0.04, type: "sine", delay, release: 0.9 });
    this.tone({ freq: freq * 3.01, dur: 0.12, gain: 0.02, type: "sine", delay, release: 0.9 });
  }

  // ---------------- Zumbido del tubo ----------------

  private startHumNow(): void {
    if (!this.ready || this.hum || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.gain.value = 0;
    g.gain.setTargetAtTime(1, ctx.currentTime, 0.4);
    g.connect(this.master);

    const o1 = ctx.createOscillator();
    o1.frequency.value = 50;
    const g1 = ctx.createGain();
    g1.gain.value = 0.02;
    o1.connect(g1).connect(g);

    const o2 = ctx.createOscillator();
    o2.frequency.value = 100;
    const g2 = ctx.createGain();
    g2.gain.value = 0.008;
    o2.connect(g2).connect(g);

    o1.start();
    o2.start();
    this.hum = {
      stop: () => {
        g.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
        o1.stop(ctx.currentTime + 0.3);
        o2.stop(ctx.currentTime + 0.3);
      },
    };
  }

  private stopHum(): void {
    this.hum?.stop();
    this.hum = null;
  }

  // ---------------- Primitivas ----------------

  private tone(o: {
    freq: number;
    dur: number;
    gain: number;
    type?: OscillatorType;
    delay?: number;
    release?: number;
  }): void {
    const ctx = this.ctx!;
    const t = ctx.currentTime + (o.delay ?? 0);
    const osc = ctx.createOscillator();
    osc.type = o.type ?? "sine";
    osc.frequency.value = o.freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(o.gain, t + 0.004);
    g.gain.setTargetAtTime(0, t + o.dur * (1 - (o.release ?? 0.3)), o.dur * 0.25);
    osc.connect(g).connect(this.master!);
    osc.start(t);
    osc.stop(t + o.dur + 0.3);
  }

  private sweep(o: {
    from: number;
    to: number;
    dur: number;
    gain: number;
    type?: OscillatorType;
    delay?: number;
  }): void {
    const ctx = this.ctx!;
    const t = ctx.currentTime + (o.delay ?? 0);
    const osc = ctx.createOscillator();
    osc.type = o.type ?? "sine";
    osc.frequency.setValueAtTime(o.from, t);
    osc.frequency.exponentialRampToValueAtTime(o.to, t + o.dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(o.gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    osc.connect(g).connect(this.master!);
    osc.start(t);
    osc.stop(t + o.dur + 0.05);
  }

  private noiseBurst(o: {
    dur: number;
    gain: number;
    filter: BiquadFilterType;
    freq: number;
    q?: number;
    delay?: number;
  }): void {
    const ctx = this.ctx!;
    const t = ctx.currentTime + (o.delay ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = o.filter;
    f.frequency.value = o.freq;
    f.Q.value = o.q ?? 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(o.gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    src.connect(f).connect(g).connect(this.master!);
    src.start(t, Math.random() * 0.5);
    src.stop(t + o.dur + 0.02);
  }

  private makeNoise(): AudioBuffer {
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }
}

export const sfx = new Sfx();
