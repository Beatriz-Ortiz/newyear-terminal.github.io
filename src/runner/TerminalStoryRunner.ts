// src/runner/TerminalStoryRunner.ts
/* ============================================================================
 * TerminalStoryRunner.ts (TypeScript) — framework-agnostic
 * - Async print support (typewriter)
 * - Per-line print options: { instant?, speed?, effects?, sound? }
 * - sequence lines can include: { text, delayMs, instant?, speed?, effects?,
 *   sound?, when?, actions? }
 * - Aventura de opciones: condiciones (when) en líneas y opciones,
 *   bifurcaciones (branches) y contadores (count/top) para el final
 * ========================================================================== */

/**
 * Efectos visuales por línea (la interfaz decide cómo pintarlos):
 * - danger:   texto en rojo de alarma
 * - shake:    la ventana tiembla al aparecer la línea
 * - glitch:   la línea (y la pantalla) parpadean como si fallaran
 * - whisper:  texto tenue, en cursiva, como un susurro
 * - blackout: la pantalla se apaga un momento (la línea suele ir vacía)
 * - flash:    explosión: el texto ocupa todo el tubo un momento con un
 *             destello y desaparece (no se queda en el historial)
 * - art:      dibujo ASCII: se muestra entero, sin teclear, respetando espacios
 */
export type LineEffect =
  | "danger"
  | "shake"
  | "glitch"
  | "whisper"
  | "blackout"
  | "flash"
  | "art";

/** fast: tecleo nervioso, casi sin pausas · slow: tecleo lento e inquietante */
export type LineSpeed = "normal" | "fast" | "slow";

/**
 * Sonido extra al empezar la línea (los efectos ya llevan el suyo):
 * - beep:   pitido del altavoz del PC
 * - jingle: primeros compases de «Jingle Bells»
 * - tada:   «¡tachán!» de 8 bits
 * - boom:   explosión
 */
export type LineSound = "beep" | "jingle" | "tada" | "boom";

export type Machine = {
  id: string;
  version: string;
  context: { vars: Record<string, string> };
  start: string;
  /** Enlace y texto que se comparten desde las opciones con «share» */
  share?: { url: string; title: string; text: string };
  states: State[];
};

/**
 * Condición para mostrar una línea u opción, o para tomar una bifurcación.
 * Todas las partes indicadas deben cumplirse.
 * - vars:     cada variable vale exactamente lo indicado
 * - notVars:  ninguna variable vale lo indicado
 * - visits:   cuántas veces se ha entrado en un estado en esta partida
 *             (sin «state», el estado actual; la visita actual ya cuenta).
 *             Sirve para responder distinto cuando alguien repite algo.
 */
export type Condition = {
  vars?: Record<string, string>;
  notVars?: Record<string, string>;
  visits?: { state?: string; min?: number; max?: number };
};

export type State = SequenceState | InputState | ChoiceState;

export type SequenceLine = {
  text: string;
  delayMs: number;
  instant?: boolean;
  speed?: LineSpeed;
  effects?: LineEffect[];
  sound?: LineSound;
  /**
   * Animación ASCII: fotogramas que se muestran uno tras otro en el mismo
   * sitio (se queda el último). Implica el efecto "art".
   */
  frames?: string[];
  /** Milisegundos por fotograma (por defecto 260) */
  frameMs?: number;
  /**
   * Ilustración (pixel art animado) que se muestra en la conversación en
   * lugar de texto, p. ej. "phone" o "stamp:APROBADO" (nombre:dato).
   * El texto de la línea es su descripción para lectores de pantalla.
   */
  picture?: string;
  /**
   * Pantalla de carga navideña a pantalla completa con este título.
   * Al terminar desaparece y la conversación sigue.
   */
  loading?: string;
  /**
   * Quién habla, si no es la terminal (p. ej. "abuela"). «tú» usa el color
   * del usuario; cualquier otro nombre, el de los demás personajes.
   */
  voice?: string;
  /** La línea solo se muestra si se cumple la condición */
  when?: Condition;
  /** Acciones que se aplican justo después de mostrar la línea */
  actions?: Action[];
};

export type SequenceState = {
  id: string;
  type: "sequence";
  lines: SequenceLine[];
  to?: string;
  /** Al terminar, va a la primera bifurcación cuya condición se cumpla; si ninguna, a "to" */
  branches?: Array<{ when: Condition; to: string }>;
  await?: { event: "enter" };
  on?: Array<{ event: "enter"; to: string }>;
  actions?: Action[];
  terminal?: boolean;
};

export type InputState = {
  id: string;
  type: "input";
  input: {
    id: string;
    label: string;
    placeholder?: string;
    minLength?: number;
    maxLength?: number;
    trim?: boolean;
  };
  on: Array<Transition>;
};

export type ChoiceState = {
  id: string;
  type: "choice";
  prompt: string;
  /** Quién hace la pregunta, si no es la terminal */
  voice?: string;
  choices: Array<{
    id: string;
    label: string;
    /** Además de avanzar, comparte el enlace (la interfaz deja «shareOk» en yes/no) */
    share?: "copy" | "whatsapp" | "native";
    actions?: Action[];
    /** La opción solo aparece si se cumple la condición */
    when?: Condition;
    to: string;
  }>;
};

export type Transition = {
  event: "submit";
  guards?: Guard[];
  actions?: Action[];
  to: string;
};

export type Guard = { type: "minLength"; field: "value"; value: number };

export type Action =
  | {
      type: "setVar";
      key: string;
      value?: string;
      /** Si se indica, se elige uno de estos valores al azar */
      values?: string[];
      valueFrom?: "value";
    }
  /** Suma 1 a una variable numérica */
  | { type: "count"; key: string }
  /** Guarda en «key» el nombre del contador más alto (los empates, al azar) */
  | { type: "top"; key: string; from: string[] }
  /** Vuelve a dejar las variables como al principio */
  | { type: "reset" };

export type RunnerMode =
  | "idle"
  | "running"
  | "waiting_input"
  | "waiting_choice"
  | "waiting_enter"
  | "terminated";

export type PrintOptions = {
  instant?: boolean;
  speed?: LineSpeed;
  effects?: LineEffect[];
  sound?: LineSound;
  frames?: string[];
  frameMs?: number;
  picture?: string;
  loading?: string;
  voice?: string;
};

export type OutputAdapter = {
  /**
   * Called when runner prints a line to the terminal output.
   * Can be async (e.g., typewriter). Runner will await it.
   * opts.instant means: print without typewriter (UI decides behavior).
   */
  print: (text: string, opts?: PrintOptions) => void | Promise<void>;

  showInput: (spec: InputState["input"]) => void | Promise<void>;
  showChoices: (
    prompt: string,
    choices: ChoiceState["choices"],
    voice?: string
  ) => void | Promise<void>;
  clearInteractive: () => void;

  onStateChange?: (stateId: string, mode: RunnerMode) => void;
  onValidationError?: (message: string) => void;
};

type Pending =
  | { kind: "none" }
  | { kind: "input"; stateId: string }
  | { kind: "choice"; stateId: string }
  | { kind: "enter"; stateId: string };

export class TerminalStoryRunner {
  private machine: Machine;
  private output: OutputAdapter;

  private stateIndex: Map<string, State> = new Map();
  private _mode: RunnerMode = "idle";
  private _currentStateId: string | null = null;

  private pending: Pending = { kind: "none" };
  private cancelledToken = 0;

  public readonly vars: Record<string, string>;
  /** Veces que se ha entrado en cada estado en esta partida */
  private visitCount = new Map<string, number>();

  constructor(machine: Machine, output: OutputAdapter) {
    this.machine = machine;
    this.output = output;

    for (const st of machine.states) this.stateIndex.set(st.id, st);
    if (!this.stateIndex.has(machine.start)) {
      throw new Error(`Machine start state not found: ${machine.start}`);
    }

    this.vars = { ...(machine.context?.vars || {}) };
  }

  get mode(): RunnerMode {
    return this._mode;
  }

  get currentStateId(): string | null {
    return this._currentStateId;
  }

  /** Empieza la historia desde cero (variables incluidas) */
  public start(): void {
    this.cancelledToken++;
    this.pending = { kind: "none" };
    this.resetGame();
    this.output.clearInteractive();
    this.transitionTo(this.machine.start);
  }

  public stop(): void {
    this.cancelledToken++;
    this.pending = { kind: "none" };
    this._mode = "terminated";
    this.emitState();
  }

  public async submit(value: string): Promise<void> {
    if (this.pending.kind !== "input") return;

    const state = this.getState<InputState>(this.pending.stateId, "input");

    let v = value ?? "";
    if (state.input.trim) v = v.trim();
    if (typeof state.input.maxLength === "number")
      v = v.slice(0, state.input.maxLength);

    const t = state.on.find((x) => x.event === "submit");
    if (!t) return;

    const guardError = this.evaluateGuards(t.guards, v);
    if (guardError) {
      this.output.onValidationError?.(guardError);
      return;
    }

    this.applyActions(t.actions, v);

    this.pending = { kind: "none" };
    this.output.clearInteractive();
    await this.transitionTo(t.to);
  }

  public async choose(choiceId: string): Promise<void> {
    if (this.pending.kind !== "choice") return;

    const state = this.getState<ChoiceState>(this.pending.stateId, "choice");
    const choice = state.choices.find((c) => c.id === choiceId);
    if (!choice || !this.check(choice.when)) return;

    this.applyActions(choice.actions, undefined);

    this.pending = { kind: "none" };
    this.output.clearInteractive();
    await this.transitionTo(choice.to);
  }

  public async enter(): Promise<void> {
    if (this.pending.kind !== "enter") return;

    const state = this.getState<SequenceState>(
      this.pending.stateId,
      "sequence"
    );
    const next = state.on?.find((x) => x.event === "enter")?.to;

    this.pending = { kind: "none" };
    if (next) await this.transitionTo(next);
  }

  /* -------------------------- Internals -------------------------- */

  private async transitionTo(stateId: string): Promise<void> {
    const st = this.stateIndex.get(stateId);
    if (!st) throw new Error(`Unknown state: ${stateId}`);

    this._currentStateId = stateId;
    this.visitCount.set(stateId, (this.visitCount.get(stateId) ?? 0) + 1);

    switch (st.type) {
      case "sequence":
        void this.runSequence(st);
        return;

      case "input":
        this._mode = "waiting_input";
        this.pending = { kind: "input", stateId: st.id };
        this.emitState();
        await this.output.showInput(st.input);
        return;

      case "choice": {
        this._mode = "waiting_choice";
        this.pending = { kind: "choice", stateId: st.id };
        this.emitState();

        const prompt = st.prompt ? this.interpolate(st.prompt) : "";
        const available = st.choices.filter((c) => this.check(c.when));
        await this.output.showChoices(prompt, available, st.voice);
        return;
      }

      default: {
        const _exhaustive: never = st;
        void _exhaustive; // Marca como usado para TypeScript
        throw new Error(`Unsupported state type: ${(st as State).type}`);
      }
    }
  }

  private async runSequence(state: SequenceState): Promise<void> {
    const token = ++this.cancelledToken;
    this._mode = "running";
    this.emitState();

    this.applyActions(state.actions, undefined);

    for (let idx = 0; idx < state.lines.length; idx++) {
      const line = state.lines[idx];
      if (!line || this.cancelledToken !== token) return;
      if (!this.check(line.when)) continue;

      const text = this.interpolate(line.text);

      await this.output.print(text, {
        instant: !!line.instant,
        speed: line.speed ?? "normal",
        effects: line.effects ?? [],
        sound: line.sound,
        frames: line.frames,
        frameMs: line.frameMs,
        picture: line.picture,
        loading: line.loading ? this.interpolate(line.loading) : undefined,
        voice: line.voice,
      });

      if (this.cancelledToken !== token) return;
      this.applyActions(line.actions, undefined);

      if (line.delayMs && line.delayMs > 0)
        await this.sleep(line.delayMs);
    }

    if (this.cancelledToken !== token) return;

    if (state.await?.event === "enter") {
      this._mode = "waiting_enter";
      this.pending = { kind: "enter", stateId: state.id };
      this.emitState();
      return;
    }

    // Un estado "terminal" imprime sus líneas y termina la historia
    if (!state.terminal) {
      const branch = state.branches?.find((b) => this.check(b.when));
      const next = branch?.to ?? state.to;
      if (next) {
        await this.transitionTo(next);
        return;
      }
    }

    this._mode = "terminated";
    this.emitState();
  }

  // Tras despertar, runSequence comprueba el token y se detiene si se canceló
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private interpolate(text: string): string {
    return (text ?? "").replace(/\{([a-zA-Z0-9_]+)\}/g, (_match, key) => {
      const v = this.vars[key];
      return (v ?? "").toString();
    });
  }

  private applyActions(
    actions: Action[] | undefined,
    submittedValue: string | undefined
  ): void {
    if (!actions?.length) return;

    for (const a of actions) {
      if (a.type === "reset") {
        this.resetGame();
      } else if (a.type === "count") {
        this.vars[a.key] = String(Number(this.vars[a.key] ?? 0) + 1);
      } else if (a.type === "top") {
        const score = (k: string) => Number(this.vars[k] ?? 0);
        const max = Math.max(...a.from.map(score));
        const best = a.from.filter((k) => score(k) === max);
        this.vars[a.key] = best[Math.floor(Math.random() * best.length)] ?? "";
      } else if (a.type === "setVar") {
        let v = "";
        if (a.valueFrom === "value") v = submittedValue ?? "";
        else if (a.values?.length)
          v = a.values[Math.floor(Math.random() * a.values.length)] ?? "";
        else if (typeof a.value === "string") v = a.value;
        this.vars[a.key] = v;
      }
    }
  }

  /** Variables y visitas como al principio */
  private resetGame(): void {
    for (const k of Object.keys(this.vars)) delete this.vars[k];
    Object.assign(this.vars, this.machine.context?.vars || {});
    this.visitCount = new Map();
  }

  /** ¿Se cumple la condición? (sin condición: sí) */
  public check(c: Condition | undefined): boolean {
    if (!c) return true;
    if (c.vars && !Object.entries(c.vars).every(([k, v]) => this.vars[k] === v))
      return false;
    if (
      c.notVars &&
      Object.entries(c.notVars).some(([k, v]) => this.vars[k] === v)
    )
      return false;
    if (c.visits) {
      const n = this.visits(c.visits.state ?? this._currentStateId ?? "");
      if (c.visits.min !== undefined && n < c.visits.min) return false;
      if (c.visits.max !== undefined && n > c.visits.max) return false;
    }
    return true;
  }

  /** Veces que se ha entrado en un estado en esta partida */
  public visits(stateId: string): number {
    return this.visitCount.get(stateId) ?? 0;
  }

  private evaluateGuards(
    guards: Guard[] | undefined,
    value: string
  ): string | null {
    if (!guards?.length) return null;

    for (const g of guards) {
      if (g.type === "minLength") {
        if ((value ?? "").length < g.value) {
          return `Introduce al menos ${g.value} carácter(es).`;
        }
      }
    }
    return null;
  }

  private getState<T extends State>(stateId: string, type: T["type"]): T {
    const st = this.stateIndex.get(stateId);
    if (!st) throw new Error(`Unknown state: ${stateId}`);
    if (st.type !== type)
      throw new Error(`State ${stateId} is not type ${type}`);
    return st as T;
  }

  private emitState(): void {
    this.output.onStateChange?.(this._currentStateId ?? "?", this._mode);
  }
}

/* ============================================================================
 * Optional: Console adapter for quick smoke testing
 * ========================================================================== */
export class ConsoleAdapter implements OutputAdapter {
  print(text: string): void {
    // eslint-disable-next-line no-console
    console.log(text);
  }
  showInput(spec: InputState["input"]): void {
    // eslint-disable-next-line no-console
    console.log(`[INPUT] ${spec.label}`);
  }
  showChoices(prompt: string, choices: ChoiceState["choices"]): void {
    // eslint-disable-next-line no-console
    if (prompt) console.log(prompt);
    // eslint-disable-next-line no-console
    console.log("[CHOICES]", choices.map((c) => c.label).join(" | "));
  }
  clearInteractive(): void {}
  onValidationError(message: string): void {
    // eslint-disable-next-line no-console
    console.log(`[VALIDATION] ${message}`);
  }
}
