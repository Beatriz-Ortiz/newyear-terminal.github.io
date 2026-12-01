<!-- src/ui/components/TerminalView.vue -->
<script setup lang="ts">
import {
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  computed,
  nextTick,
} from "vue";
import machine from "../../story/machine.json";
import {
  TerminalStoryRunner,
  type ChoiceState,
  type OutputAdapter,
  type Machine,
  type PrintOptions,
  type LineEffect,
  type LineSpeed,
  type Condition,
  type SceneDef,
} from "../../runner/TerminalStoryRunner";
import { sfx } from "../../audio/sfx";
import SceneView from "./SceneView.vue";
import LoadingScreen from "./LoadingScreen.vue";
import StoryPicture from "../scenes/StoryPicture.vue";
import { PICTURE_MS, parsePicture } from "../scenes/pictures";

// ---------------- Output model ----------------
// "line": salida del sistema (sin prompt)
// "cmd":  lo que "teclea" el usuario (con prompt)
type LineItem = {
  id: number;
  kind: "line";
  text: string;
  active: boolean;
  effects: LineEffect[];
};
type CmdItem = { id: number; kind: "cmd"; text: string };
type BlankItem = { id: number; kind: "blank" };
// Aviso de inventario: objeto conseguido (+) o entregado/gastado (−)
type NoticeItem = {
  id: number;
  kind: "notice";
  tone: "add" | "remove";
  text: string;
};
// Ilustración en pixel art (animada) dentro de la conversación
type PictureItem = {
  id: number;
  kind: "picture";
  name: string;
  arg: string;
  alt: string; // descripción para lectores de pantalla
  effects: LineEffect[];
};
type OutputItem = LineItem | CmdItem | BlankItem | NoticeItem | PictureItem;

const PROMPT = "tú@navidad:~$"; // prompt de las respuestas del usuario

// Catálogo de objetos de la aventura (nombre e icono)
const ITEMS = ((machine as unknown as Machine).items ?? {}) as Record<
  string,
  { name: string; icon: string }
>;
// Escenas de la aventura gráfica
const SCENES = ((machine as unknown as Machine).scenes ?? {}) as Record<string, SceneDef>;

function itemLabel(id: string) {
  const it = ITEMS[id];
  return it ? `${it.icon} ${it.name}` : id;
}


// ---------------- Ritmo de la "conversación" ----------------
// La terminal escribe como si fuera una persona: piensa antes de hablar,
// teclea a velocidad humana, se detiene en la puntuación y te deja leer
// antes de seguir. Todos los valores están en ms salvo CPS.
const CPS = 16; // caracteres por segundo
const CPS_LONG = 22; // líneas de más de 140 caracteres
const CPS_JITTER = 0.15; // ±15 % de variación entre líneas
const PUNCTUATION_PAUSE: Record<string, number> = {
  ".": 350,
  "…": 500,
  ",": 180,
  "!": 350,
  "?": 400,
  ":": 250,
  ";": 220,
  "\n": 450,
};
// "Pensando": cursor parpadeando antes de empezar cada línea
const THINK_MIN = 450;
const THINK_RANDOM = 450;
// Tiempo de lectura tras cada línea, proporcional a su longitud
const READ_BASE = 350;
const READ_PER_CHAR = 18;
const READ_MAX = 1800;
// Línea vacía: una pequeña pausa para respirar
const BLANK_PAUSE = 400;

// Variantes de ritmo que la historia puede pedir por línea ("speed")
// fast: tecleo nervioso (alarmas, barras de progreso)
// slow: tecleo lento e inquietante (sustos, susurros)
const SPEED_PROFILE: Record<
  LineSpeed,
  { cps: number; think: number; punct: number; read: number }
> = {
  normal: { cps: 1, think: 1, punct: 1, read: 1 },
  fast: { cps: 2.8, think: 0.15, punct: 0.2, read: 0.35 },
  slow: { cps: 0.3, think: 1.6, punct: 1.5, read: 1.4 },
};

// Duración de los efectos (ms)
const SHAKE_MS = 600;
const GLITCH_MS = 700;
const FLASH_MS = 900;
const BOOM_HOLD_MS = 1400; // tiempo que la explosión ocupa la pantalla
const BOOM_FADE_MS = 350;
const BLACKOUT_MS = 1800;

let nextOutputId = 0;
const outputItems = reactive<OutputItem[]>([]);
const scrollRef = ref<HTMLElement | null>(null);
const commandsRef = ref<HTMLElement | null>(null);

const ui = reactive({
  choicesPrompt: "",
  choices: [] as ChoiceState["choices"],
  terminated: false,
  announce: "", // texto para lectores de pantalla (línea completa)
  // Efectos de pantalla completa
  shake: false,
  glitch: false,
  flash: false,
  boom: "", // texto de la explosión a pantalla completa
  blackout: false,
  inventory: [] as string[],
  newItem: "", // objeto recién conseguido (para resaltarlo un momento)
  scene: "", // escena de aventura gráfica visible ("" = conversación)
  selItem: "", // objeto del inventario elegido para «Usar … con…»
  // Pantalla de carga al entrar en una sala (null = no se muestra)
  loading: null as null | { title: string; ms: number; key: number },
});

// Pantalla de carga: solo al cambiar a una sala distinta del directorio raíz.
// La primera vez dura más; al volver, menos, para no desesperar.
const LOAD_FIRST_MS = 3600;
const LOAD_AGAIN_MS = 2000;
let lastScene = "";
const loadedRooms = new Set<string>();

// Duración de la lectura de un dibujo ASCII
const ART_READ_MS = 1600;

const typing = reactive({
  isTyping: false,
  skipRequested: false,
});


// Cada reinicio abre una "sesión" nueva; todo lo asíncrono de una sesión
// anterior comprueba este valor y se detiene si ha cambiado.
let session = 0;

// Serializa las impresiones para que nunca se solapen
let printQueue: Promise<void> = Promise.resolve();

// ---------------- Utils ----------------
function sleep(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

async function scrollToBottom() {
  await nextTick();
  const el = scrollRef.value;
  if (el) el.scrollTop = el.scrollHeight;
}

function enqueuePrint(fn: () => Promise<void>) {
  printQueue = printQueue.then(fn).catch(() => {});
  return printQueue;
}

function skipTyping() {
  if (typing.isTyping) typing.skipRequested = true;
}

// Activa un efecto de pantalla completa durante `ms`
function pulse(effect: "shake" | "glitch" | "flash", ms: number) {
  const mySession = session;
  ui[effect] = false;
  // Forzamos un frame sin la clase para que la animación pueda repetirse
  requestAnimationFrame(() => {
    if (mySession !== session) return;
    ui[effect] = true;
    setTimeout(() => {
      if (mySession === session) ui[effect] = false;
    }, ms);
  });
}

// ---------------- Typewriter ----------------
// Basado en tiempo transcurrido (no en frames): si el navegador limita los
// frames o la pestaña pasa a segundo plano, el texto se pone al día al volver.
async function typeLine(text: string, opts: PrintOptions = {}) {
  const mySession = session;
  const effects = opts.effects ?? [];
  const profile = SPEED_PROFILE[opts.speed ?? "normal"];

  // Apagón: la pantalla se va a negro un momento (se puede saltar)
  if (effects.includes("blackout")) {
    typing.isTyping = true;
    typing.skipRequested = false;
    ui.blackout = true;
    sfx.blackout();
    await waitSkippable(BLACKOUT_MS, mySession);
    if (mySession !== session) return;
    ui.blackout = false;
    sfx.blackoutEnd();
    typing.isTyping = false;
    typing.skipRequested = false;
    if (!text) return;
  }

  // Ilustración: aparece con su animación y se deja un momento en pantalla
  if (opts.picture) {
    const { name, arg } = parsePicture(opts.picture);
    typing.isTyping = true;
    typing.skipRequested = false;
    outputItems.push({ id: ++nextOutputId, kind: "picture", name, arg, alt: text, effects });
    if (effects.includes("shake")) {
      pulse("shake", SHAKE_MS);
      sfx.rumble();
    }
    if (effects.includes("glitch")) {
      pulse("glitch", GLITCH_MS);
      sfx.glitch();
    }
    if (effects.includes("danger")) sfx.alarm();
    if (opts.sound) sfx.play(opts.sound);
    else if (!effects.length) sfx.draw();
    ui.announce = text;
    await scrollToBottom();
    // Al terminar de cargar la imagen el alto cambia: volver a bajar
    setTimeout(() => void scrollToBottom(), 60);
    await waitSkippable(PICTURE_MS[name] ?? 2000, mySession);
    if (mySession !== session) return;
    typing.isTyping = false;
    typing.skipRequested = false;
    return;
  }

  // Dibujo ASCII: aparece entero (con un barrido de arriba abajo).
  // Con "frames" es una animación: los fotogramas se suceden en el mismo sitio.
  const frames = opts.frames?.length ? opts.frames : null;
  if (effects.includes("art") || frames) {
    typing.isTyping = true;
    typing.skipRequested = false;
    outputItems.push({
      id: ++nextOutputId,
      kind: "line",
      text: frames ? frames[0]! : text,
      active: false,
      effects: effects.includes("art") ? effects : ["art", ...effects],
    });
    const item = outputItems[outputItems.length - 1] as LineItem;
    if (!frames) sfx.draw();
    if (opts.sound) sfx.play(opts.sound);
    await scrollToBottom();

    if (frames) {
      for (let f = 1; f < frames.length; f++) {
        await waitSkippable(opts.frameMs ?? 260, mySession);
        if (mySession !== session) return;
        if (typing.skipRequested) break;
        item.text = frames[f]!;
        sfx.tick();
      }
      item.text = frames[frames.length - 1]!; // siempre acaba en el último
    }

    // Los efectos llegan al terminar el dibujo (p. ej. el salto del bug)
    if (effects.includes("shake")) {
      pulse("shake", SHAKE_MS);
      sfx.rumble();
    }
    if (effects.includes("glitch")) {
      pulse("glitch", GLITCH_MS);
      sfx.glitch();
    }
    if (effects.includes("danger")) sfx.alarm();
    ui.announce = text;
    await scrollToBottom();
    await waitSkippable(frames ? ART_READ_MS * 0.75 : ART_READ_MS, mySession);
    if (mySession !== session) return;
    typing.isTyping = false;
    typing.skipRequested = false;
    return;
  }

  // Explosión: el texto ocupa todo el tubo un momento y luego desaparece,
  // sin quedarse en el historial; la conversación sigue donde estaba
  if (effects.includes("flash")) {
    typing.isTyping = true;
    typing.skipRequested = false;
    ui.boom = text;
    ui.announce = text;
    pulse("flash", FLASH_MS);
    if (effects.includes("shake")) {
      pulse("shake", SHAKE_MS);
      sfx.rumble();
    }
    if (effects.includes("glitch")) {
      pulse("glitch", GLITCH_MS);
      sfx.glitch();
    }
    if (opts.sound) sfx.play(opts.sound);
    await waitSkippable(BOOM_HOLD_MS, mySession);
    if (mySession !== session) return;
    ui.boom = "";
    await sleep(BOOM_FADE_MS); // deja terminar el fundido de salida
    if (mySession !== session) return;
    typing.isTyping = false;
    typing.skipRequested = false;
    return;
  }

  if (!text) {
    outputItems.push({ id: ++nextOutputId, kind: "blank" });
    await scrollToBottom();
    await sleep(BLANK_PAUSE);
    return;
  }

  outputItems.push({
    id: ++nextOutputId,
    kind: "line",
    text: "",
    active: true,
    effects,
  });
  // Recuperamos el proxy reactivo para que los cambios se pinten
  const item = outputItems[outputItems.length - 1] as LineItem;
  void scrollToBottom();

  typing.isTyping = true;
  typing.skipRequested = false;

  // 1) Pensando: solo se ve el cursor parpadeando
  if (!opts.instant) {
    await waitSkippable(
      (THINK_MIN + Math.random() * THINK_RANDOM) * profile.think,
      mySession
    );
    if (mySession !== session) return;
  }

  // Los efectos (y sus sonidos) arrancan justo cuando la línea empieza a salir
  if (effects.includes("shake")) {
    pulse("shake", SHAKE_MS);
    sfx.rumble();
  }
  if (effects.includes("glitch")) {
    pulse("glitch", GLITCH_MS);
    sfx.glitch();
  }
  if (effects.includes("danger")) sfx.alarm();
  if (opts.sound) sfx.play(opts.sound);
  const whisper = effects.includes("whisper");

  const chars = Array.from(text); // no parte emojis por la mitad
  const baseCps = chars.length > 140 ? CPS_LONG : CPS;
  const cps =
    baseCps * profile.cps * (1 + (Math.random() * 2 - 1) * CPS_JITTER);
  let shown = opts.instant ? chars.length : 0;
  let start = performance.now();

  while (shown < chars.length) {
    if (mySession !== session) return; // reinicio: abandonar en silencio
    if (typing.skipRequested) {
      shown = chars.length;
      break;
    }

    // 2) Tecleando
    await sleep(16);

    const target = Math.min(
      chars.length,
      Math.floor(((performance.now() - start) / 1000) * cps)
    );
    const prev = shown;
    while (shown < target) {
      const ch = chars[shown++]!;
      const pause = PUNCTUATION_PAUSE[ch];
      if (pause && shown < chars.length) {
        start += pause * profile.punct; // retrasa los siguientes caracteres
        break;
      }
    }
    if (shown !== prev) {
      item.text = chars.slice(0, shown).join("");
      sfx.keyClick(whisper); // los susurros se teclean más flojo
      void scrollToBottom();
    }
  }

  if (mySession !== session) return;

  // 3) Línea terminada: se deja un momento para leerla
  item.text = text;
  item.active = false;
  ui.announce = text;
  await scrollToBottom();

  await waitSkippable(
    Math.min(READ_MAX, READ_BASE + chars.length * READ_PER_CHAR) * profile.read,
    mySession
  );

  if (mySession !== session) return;
  typing.isTyping = false;
  typing.skipRequested = false;
}

// Espera que se corta si el usuario pide saltar (clic/Enter/Espacio)
// o si se reinicia la terminal.
async function waitSkippable(ms: number, mySession: number) {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    if (typing.skipRequested || mySession !== session) return;
    await sleep(30);
  }
}

// ---------------- Runner Adapter ----------------
const adapter: OutputAdapter = {
  // El runner espera a que termine la escritura antes de seguir
  print: async (text: string, opts?: PrintOptions) => {
    await enqueuePrint(() => typeLine(text, opts));
  },

  // La historia actual no usa estados de tipo "input"
  showInput: () => {},

  showChoices: async (prompt, choices) => {
    const mySession = session;
    await printQueue;
    // Deja terminar la animación de entrada de la última línea
    await sleep(300);
    if (mySession !== session) return;

    ui.choicesPrompt = prompt ?? "";
    ui.choices = choices ?? [];
    if (prompt) ui.announce = prompt;

    await scrollToBottom();
    // Foco en la primera opción para poder seguir con teclado
    await nextTick();
    commandsRef.value
      ?.querySelector<HTMLButtonElement>(".terminal__commandBtn")
      ?.focus({ preventScroll: true });
  },

  clearInteractive: () => {
    ui.choices = [];
    ui.choicesPrompt = "";
  },

  onStateChange: (_stateId, mode) => {
    ui.terminated = mode === "terminated";
  },

  // Escenas: se muestran cuando ha terminado de salir el texto pendiente
  showScene: (sceneId) => {
    const mySession = session;
    void printQueue.then(async () => {
      const def = SCENES[sceneId];
      if (def && sceneId !== lastScene && sceneId !== "HUB") {
        const ms = loadedRooms.has(sceneId) ? LOAD_AGAIN_MS : LOAD_FIRST_MS;
        loadedRooms.add(sceneId);
        ui.loading = { title: def.title, ms, key: Date.now() };
        await sleep(ms + 350); // un respiro en el 100 %
        if (mySession !== session) return;
        ui.loading = null;
      } else {
        await sleep(400);
        if (mySession !== session) return;
      }
      lastScene = sceneId;
      ui.scene = sceneId;
      ui.announce = SCENES[sceneId]?.title ?? "";
    });
  },
  hideScene: () => {
    ui.scene = "";
    ui.selItem = "";
    void scrollToBottom();
  },

  onInventoryChange: (items, change) => {
    ui.inventory = [...items];
    const id = change.added ?? change.removed;
    if (!id) return;
    const tone = change.added ? "add" : "remove";
    if (change.added) {
      ui.newItem = change.added;
      const mySession = session;
      setTimeout(() => {
        if (mySession === session && ui.newItem === id) ui.newItem = "";
      }, 2200);
    }
    // El aviso entra en la cola para salir justo después de la línea actual
    void enqueuePrint(async () => {
      outputItems.push({
        id: ++nextOutputId,
        kind: "notice",
        tone,
        text: tone === "add"
          ? `Añadido al inventario: ${itemLabel(id)}`
          : `Ya no tienes: ${itemLabel(id)}`,
      });
      if (tone === "add") sfx.pickup();
      ui.announce = tone === "add"
        ? `Has conseguido ${itemLabel(id)}`
        : `Has entregado ${itemLabel(id)}`;
      await scrollToBottom();
      await sleep(tone === "add" ? 900 : 500);
    });
  },

  onValidationError: (message) => {
    void enqueuePrint(() => typeLine(message));
  },
};

const runner = new TerminalStoryRunner(machine as unknown as Machine, adapter);

// ---------------- Monitor: encendido / apagado ----------------
// POWER apaga el tubo (colapso a una línea) y lo vuelve a encender
// reiniciando la historia. Al cargar la página, el tubo se enciende.
const powered = ref(true);
const crtPhase = ref<"on" | "booting" | "shutting" | "off">("booting");

function bootCrt() {
  crtPhase.value = "booting";
  setTimeout(() => {
    if (crtPhase.value === "booting") crtPhase.value = "on";
  }, 1100);
}

function togglePower() {
  sfx.toggle();
  if (powered.value) {
    sfx.powerOff();
    powered.value = false;
    session++; // detiene escritura y esperas
    runner.stop();
    adapter.clearInteractive();
    typing.isTyping = false;
    typing.skipRequested = false;
    ui.blackout = false;
    ui.scene = "";
    ui.selItem = "";
    crtPhase.value = "shutting";
    setTimeout(() => {
      if (!powered.value) crtPhase.value = "off";
    }, 650);
  } else {
    powered.value = true;
    sfx.powerOn();
    restart();
    bootCrt();
  }
}

function pressReset() {
  if (!powered.value) return;
  sfx.button();
  sfx.powerOn();
  restart();
  bootCrt();
}

// ---------------- Sonido ----------------
const soundOn = ref(sfx.enabled);

function toggleSound() {
  soundOn.value = !soundOn.value;
  sfx.setEnabled(soundOn.value);
  sfx.toggle();
}

// El navegador solo deja sonar audio tras el primer gesto del usuario
function unlockAudio() {
  sfx.unlock();
}

// ---------------- Decoración: nieve, guirnalda y reloj ----------------
// Valores aleatorios calculados una sola vez para que no cambien al repintar
const snowflakes = Array.from({ length: 70 }, (_, i) => ({
  id: i,
  left: Math.random() * 100,
  size: 2 + Math.random() * 4,
  duration: 9 + Math.random() * 14,
  delay: -Math.random() * 20,
  drift: (Math.random() * 2 - 1) * 60,
  opacity: 0.35 + Math.random() * 0.55,
}));

// Guirnalda: tres "comba" de cable con bombillas colgando
const BULB_COLORS = ["#ff3048", "#2bff88", "#ffcf40", "#4cc3ff"];
const GARLAND_SWAGS = 3;
const GARLAND_SAG = 22; // px
function garlandY(x: number) {
  const t = (x * GARLAND_SWAGS) % 1;
  return 4 + Math.sin(Math.PI * t) * GARLAND_SAG;
}
const garlandPath = Array.from({ length: 121 }, (_, i) => {
  const x = i / 120;
  return `${i === 0 ? "M" : "L"}${(x * 1000).toFixed(1)},${garlandY(x).toFixed(1)}`;
}).join(" ");
const bulbs = Array.from({ length: 22 }, (_, i) => {
  const x = (i + 0.5) / 22;
  return {
    id: i,
    left: x * 100,
    top: garlandY(x),
    color: BULB_COLORS[i % BULB_COLORS.length],
    tilt: (Math.random() * 2 - 1) * 14,
    delay: -Math.random() * 3,
  };
});

const clock = ref("");
function tickClock() {
  const d = new Date();
  clock.value = `${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
}
let clockTimer: number | undefined;

// ---------------- UI logic ----------------
const hasChoices = computed(() => ui.choices.length > 0 && !ui.terminated);

function printUserCommand(cmd: string) {
  outputItems.push({ id: ++nextOutputId, kind: "cmd", text: cmd });
  void scrollToBottom();
}

// Desde una escena: abrir el diálogo de la acción elegida
function onSceneAct(to: string, vars?: Record<string, string>) {
  void runner.interact(to, vars);
}
const checkCondition = (c?: Condition) => runner.check(c);

// Inventario en las escenas: elegir un objeto para «Usar … con…»
function selectItem(id: string) {
  if (!ui.scene) return;
  ui.selItem = ui.selItem === id ? "" : id;
  sfx.tick();
}

function choose(id: string) {
  if (ui.terminated || !powered.value) return;
  const c = ui.choices.find((x) => x.id === id);
  if (!c) return;

  skipTyping();
  sfx.enter();
  printUserCommand(c.label);
  void runner.choose(id);
}

function restart() {
  session++; // cancela escritura y esperas de la sesión anterior
  outputItems.splice(0);
  ui.choicesPrompt = "";
  ui.choices = [];
  ui.terminated = false;
  ui.announce = "";
  ui.shake = false;
  ui.glitch = false;
  ui.flash = false;
  ui.boom = "";
  ui.blackout = false;
  ui.inventory = [];
  ui.newItem = "";
  ui.scene = "";
  ui.selItem = "";
  ui.loading = null;
  lastScene = "";
  loadedRooms.clear();

  typing.isTyping = false;
  typing.skipRequested = false;

  printQueue = Promise.resolve();
  runner.start();
}

// Teclado: 1–9 eligen opción; Enter/Espacio saltan la línea en curso;
// M activa o silencia el sonido
function onKeydown(e: KeyboardEvent) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  if (e.key === "m" || e.key === "M") {
    e.preventDefault();
    toggleSound();
    return;
  }

  if (!powered.value) return;
  if (ui.scene) return; // en las escenas manda SceneView

  if (/^[1-9]$/.test(e.key) && hasChoices.value) {
    const c = ui.choices[Number(e.key) - 1];
    if (c) {
      e.preventDefault();
      choose(c.id);
    }
    return;
  }

  if ((e.key === "Enter" || e.key === " ") && typing.isTyping) {
    // Si el foco está en un botón, dejamos que el botón reciba la tecla
    if ((e.target as HTMLElement | null)?.closest("button, [role=button]"))
      return;
    e.preventDefault();
    skipTyping();
  }
}

onMounted(() => {
  // En fase de captura: el audio se desbloquea antes de que el gesto
  // dispare cualquier sonido
  window.addEventListener("pointerdown", unlockAudio, true);
  window.addEventListener("keydown", unlockAudio, true);
  window.addEventListener("keydown", onKeydown);
  tickClock();
  clockTimer = window.setInterval(tickClock, 15000);
  sfx.powerOn(); // sin gesto previo será mudo, pero deja pedido el zumbido
  bootCrt();
  runner.start();
});
onBeforeUnmount(() => {
  window.removeEventListener("pointerdown", unlockAudio, true);
  window.removeEventListener("keydown", unlockAudio, true);
  window.removeEventListener("keydown", onKeydown);
  sfx.powerOff();
  window.clearInterval(clockTimer);
  session++;
  runner.stop();
});
</script>

<template>
  <div class="room">
    <h1 class="sr-only">Terminal navideña 2026</h1>

    <!-- Nieve cayendo en la habitación, detrás del monitor -->
    <div class="snow" aria-hidden="true">
      <span
        v-for="f in snowflakes"
        :key="f.id"
        class="snow__flake"
        :style="{
          left: f.left + '%',
          width: f.size + 'px',
          height: f.size + 'px',
          opacity: f.opacity,
          animationDuration: f.duration + 's',
          animationDelay: f.delay + 's',
          '--drift': f.drift + 'px',
        }"
      ></span>
    </div>

    <div :class="['monitor', { 'monitor--shake': ui.shake }]">
      <!-- Guirnalda colgada sobre el monitor -->
      <div class="garland" aria-hidden="true">
        <svg
          class="garland__wire"
          viewBox="0 0 1000 40"
          preserveAspectRatio="none"
        >
          <path :d="garlandPath" />
        </svg>
        <span
          v-for="b in bulbs"
          :key="b.id"
          class="garland__bulb"
          :style="{
            left: b.left + '%',
            top: b.top + 'px',
            '--bulb': b.color,
            '--tilt': b.tilt + 'deg',
            animationDelay: b.delay + 's',
          }"
        ></span>
      </div>

      <div class="monitor__bezel">
        <!-- Pegatina de acebo en la esquina de la carcasa -->
        <svg class="holly" viewBox="0 0 120 90" aria-hidden="true">
          <path
            class="holly__leaf"
            d="M58 50 C48 40 40 44 34 36 C30 42 22 40 18 34 C14 42 6 42 2 38 C8 50 4 56 8 62 C16 60 22 66 24 72 C30 64 38 66 44 70 C44 62 52 56 58 50 Z"
          />
          <path
            class="holly__leaf"
            d="M62 50 C72 40 80 44 86 36 C90 42 98 40 102 34 C106 42 114 42 118 38 C112 50 116 56 112 62 C104 60 98 66 96 72 C90 64 82 66 76 70 C76 62 68 56 62 50 Z"
          />
          <circle class="holly__berry" cx="52" cy="54" r="8" />
          <circle class="holly__berry" cx="68" cy="54" r="8" />
          <circle class="holly__berry" cx="60" cy="42" r="8" />
        </svg>

        <!-- Tubo CRT -->
        <div
          :class="[
            'crt',
            `crt--${crtPhase}`,
            {
              'crt--glitch': ui.glitch,
              'crt--flash': ui.flash,
              'crt--blackout': ui.blackout,
            },
          ]"
          @click="skipTyping"
        >
          <div class="crt__content">
            <!-- Barra de estado en vídeo inverso -->
            <div class="status" aria-hidden="true">
              <span>NAVIDAD-OS v20.26</span>
              <span class="status__mid">TTY1 · 9600 BAUDIOS</span>
              <span>❄ {{ clock }}</span>
            </div>

            <!-- Salida: solo esta zona hace scroll -->
            <!-- Aventura gráfica: escena con objetos pulsables -->
            <SceneView
              v-if="ui.scene && SCENES[ui.scene]"
              class="crt__scene"
              :scene="SCENES[ui.scene]!"
              :check="checkCondition"
              :selected-item="ui.selItem"
              :item-label="itemLabel"
              @act="onSceneAct"
              @cancel-item="ui.selItem = ''"
            />

            <!-- Pantalla de carga navideña al entrar en una sala -->
            <LoadingScreen
              v-if="ui.loading"
              :key="ui.loading.key"
              class="crt__scene"
              :title="ui.loading.title"
              :ms="ui.loading.ms"
            />

            <main v-show="!ui.scene && !ui.loading" ref="scrollRef" class="terminal__output">
              <transition-group name="line" tag="div">
                <div v-for="(item, idx) in outputItems" :key="item.id">
                  <!-- Etiqueta al empezar cada turno de la terminal -->
                  <div
                    v-if="
                      item.kind !== 'cmd' &&
                      (idx === 0 || outputItems[idx - 1]?.kind === 'cmd')
                    "
                    class="terminal__speaker"
                    aria-hidden="true"
                  >
                    ▸ terminal
                  </div>
                  <div
                    v-if="item.kind === 'cmd'"
                    class="terminal__line terminal__line--cmd"
                  >
                    <span class="terminal__outputPrompt">{{ PROMPT }}</span>
                    <span class="terminal__outputText">{{ item.text }}</span>
                  </div>
                  <div
                    v-else-if="item.kind === 'line'"
                    :class="[
                      'terminal__line',
                      item.effects.map((e) => `terminal__line--${e}`),
                    ]"
                  >
                    <span class="terminal__outputText"
                      >{{ item.text
                      }}<span
                        v-if="item.active"
                        class="terminal__cursor"
                        aria-hidden="true"
                      ></span
                    ></span>
                  </div>
                  <div
                    v-else-if="item.kind === 'picture'"
                    :class="[
                      'terminal__picture',
                      item.effects.map((e) => `terminal__picture--${e}`),
                    ]"
                    role="img"
                    :aria-label="item.alt"
                  >
                    <StoryPicture :name="item.name" :arg="item.arg" />
                  </div>
                  <div
                    v-else-if="item.kind === 'notice'"
                    :class="['terminal__notice', `terminal__notice--${item.tone}`]"
                  >
                    <span aria-hidden="true">{{
                      item.tone === "add" ? "[+]" : "[-]"
                    }}</span>
                    {{ item.text }}
                  </div>
                  <div v-else class="terminal__line" aria-hidden="true">
                    &nbsp;
                  </div>
                </div>
              </transition-group>
            </main>

            <!-- Turno del usuario -->
            <footer class="terminal__bottom">
              <div
                v-if="ui.inventory.length"
                class="inventory"
                aria-label="Inventario"
              >
                <span class="inventory__label">Inventario:</span>
                <component
                  :is="ui.scene ? 'button' : 'span'"
                  v-for="id in ui.inventory"
                  :key="id"
                  :class="[
                    'inventory__item',
                    {
                      'inventory__item--new': ui.newItem === id,
                      'inventory__item--btn': ui.scene,
                      'inventory__item--sel': ui.selItem === id,
                    },
                  ]"
                  :aria-pressed="ui.scene ? ui.selItem === id : undefined"
                  @click.stop="selectItem(id)"
                  >{{ itemLabel(id) }}</component
                >
              </div>
              <div
                v-if="hasChoices && ui.choicesPrompt"
                class="terminal__choicesPrompt"
              >
                {{ ui.choicesPrompt }}
              </div>

              <div v-if="hasChoices" ref="commandsRef">
                <div class="terminal__commandsLabel" id="commands-label">
                  ▸ Tu turno — elige tu respuesta:
                </div>
                <transition-group
                  name="cmd"
                  tag="div"
                  class="terminal__commandsList"
                  role="group"
                  aria-labelledby="commands-label"
                >
                  <button
                    v-for="(c, idx) in ui.choices"
                    :key="c.id"
                    class="terminal__commandBtn"
                    :aria-keyshortcuts="idx < 9 ? String(idx + 1) : undefined"
                    @click.stop="choose(c.id)"
                    @mouseenter="sfx.tick()"
                    @focus="sfx.tick()"
                  >
                    <span class="terminal__commandIndex" aria-hidden="true"
                      >[{{ idx + 1 }}]</span
                    >
                    <span class="terminal__commandText">{{ c.label }}</span>
                  </button>
                </transition-group>
              </div>

              <div class="terminal__footerline">
                <template v-if="hasChoices">
                  Pulsa un número o haz clic en una opción
                </template>
                <template v-else-if="ui.scene && ui.selItem">
                  Ahora pulsa dónde quieres usarlo (Esc para cancelar)
                </template>
                <template v-else-if="ui.scene">
                  Pulsa los objetos de la escena · Para usar algo, elígelo en el inventario
                </template>
                <template v-else-if="ui.terminated">
                  Fin. Pulsa RESET si quieres volver a sufrir
                </template>
                <template v-else-if="typing.isTyping">
                  Clic, Enter o Espacio para saltar la línea
                </template>
                <template v-else>&nbsp;</template>
              </div>
            </footer>
          </div>

          <!-- Capas del cristal: líneas de escaneo, barra de refresco,
               viñeteado y reflejo -->
          <transition name="boom">
            <div v-if="ui.boom" class="crt__boom" aria-hidden="true">
              <span class="crt__boomText">{{ ui.boom }}</span>
            </div>
          </transition>
          <div class="crt__scanlines" aria-hidden="true"></div>
          <div class="crt__roll" aria-hidden="true"></div>
          <div class="crt__vignette" aria-hidden="true"></div>
          <div class="crt__glare" aria-hidden="true"></div>
        </div>

        <!-- Panel frontal de la carcasa -->
        <div class="panel">
          <div class="panel__badge">
            <span class="panel__brand">NOCHEBUENA</span>
            <span class="panel__model">Terminal navideña · Mod. 2026</span>
          </div>

          <div class="panel__controls">
            <button
              :class="['panel__power', 'panel__sound', { 'panel__power--on': soundOn }]"
              :aria-pressed="soundOn"
              aria-label="Activar o silenciar el sonido (tecla M)"
              title="Sonido (M)"
              @click.stop="toggleSound"
            >
              <span class="panel__powerKnob"></span>
              <span class="panel__powerLabel">SONIDO</span>
            </button>
            <button class="panel__reset" :disabled="!powered" @click.stop="pressReset">
              RESET
            </button>
            <span
              :class="['panel__led', { 'panel__led--on': powered }]"
              aria-hidden="true"
            ></span>
            <button
              :class="['panel__power', { 'panel__power--on': powered }]"
              :aria-pressed="powered"
              aria-label="Encender o apagar el monitor"
              @click.stop="togglePower"
            >
              <span class="panel__powerKnob"></span>
              <span class="panel__powerLabel">POWER</span>
            </button>
          </div>
        </div>
      </div>
      <div class="monitor__foot" aria-hidden="true"></div>
    </div>

    <!-- Lectores de pantalla: se anuncia cada línea completa, no letra a letra -->
    <div class="sr-only" aria-live="polite" aria-atomic="true">
      {{ ui.announce }}
    </div>
  </div>
</template>

<style scoped>
/* =====================================================================
   Monitor CRT de fósforo (1983) encendido en Nochebuena.
   - Fósforo verde: la terminal · Fósforo ámbar: el usuario
   - Carcasa beige envejecida, guirnalda de bombillas, nieve y acebo
   ===================================================================== */
.room {
  --phosphor: #3dff7f;
  --phosphor-dim: rgba(61, 255, 127, 0.55);
  --phosphor-faint: rgba(61, 255, 127, 0.18);
  --amber: #ffb43a;
  --amber-dim: rgba(255, 180, 58, 0.6);
  --alarm: #ff4b55;
  --glass: #020d06;

  --plastic-hi: #e9e0c8;
  --plastic: #d3c8aa;
  --plastic-lo: #a89d80;
  --plastic-shadow: #6f6650;

  --font-crt: "VT323", ui-monospace, "Courier New", monospace;
  --line-h: 30px;
  --msg-gap: 10px; /* separación entre mensajes */

  position: fixed;
  inset: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  place-items: center;
  padding: clamp(28px, 5vh, 56px) clamp(10px, 3vw, 40px) clamp(14px, 3vh, 28px);
  overflow: hidden;
  background:
    radial-gradient(ellipse 70% 45% at 50% 105%, rgba(255, 150, 60, 0.16), transparent 70%),
    radial-gradient(ellipse 60% 50% at 50% 40%, rgba(40, 120, 90, 0.12), transparent 70%),
    linear-gradient(180deg, #050912 0%, #0a1322 55%, #120d12 100%);
  font-family: var(--font-crt);
}

/* ---------------- Nieve ---------------- */
.snow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}
.snow__flake {
  position: absolute;
  top: -12px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 6px rgba(255, 255, 255, 0.8);
  animation-name: snowfall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}
@keyframes snowfall {
  0% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(var(--drift), 55vh, 0);
  }
  100% {
    transform: translate3d(0, 110vh, 0);
  }
}

/* ---------------- Monitor ---------------- */
.monitor {
  position: relative;
  z-index: 1;
  width: min(1100px, 100%);
  min-width: 0;
  height: 100%;
  max-height: 900px;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.monitor--shake {
  animation: fx-shake 0.6s cubic-bezier(0.36, 0.07, 0.19, 0.97);
}

.monitor__bezel {
  position: relative;
  width: 100%;
  min-width: 0;
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: 1fr auto;
  gap: 14px;
  padding: clamp(16px, 3.2vw, 38px) clamp(16px, 3.4vw, 42px) 14px;
  border-radius: 30px 30px 22px 22px;
  background:
    /* grano del plástico */
    repeating-radial-gradient(circle at 30% 20%, rgba(0, 0, 0, 0.025) 0 1px, transparent 1px 3px),
    linear-gradient(180deg, var(--plastic-hi) 0%, var(--plastic) 45%, var(--plastic-lo) 100%);
  box-shadow:
    inset 0 2px 0 rgba(255, 255, 255, 0.7),
    inset 0 -6px 12px rgba(0, 0, 0, 0.25),
    inset 6px 0 10px rgba(255, 255, 255, 0.25),
    inset -6px 0 10px rgba(0, 0, 0, 0.15),
    0 30px 60px rgba(0, 0, 0, 0.65),
    0 0 120px rgba(61, 255, 127, 0.06);
}

.monitor__foot {
  width: 38%;
  height: 16px;
  border-radius: 0 0 14px 14px;
  background: linear-gradient(180deg, var(--plastic-lo), var(--plastic-shadow));
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.6);
}

/* ---------------- Acebo (pegatina) ---------------- */
.holly {
  position: absolute;
  top: 2px;
  right: 10px;
  width: 84px;
  z-index: 6;
  transform: rotate(10deg);
  filter: drop-shadow(0 3px 3px rgba(0, 0, 0, 0.45));
}
.holly__leaf {
  fill: #1f7a3a;
  stroke: #0f4a22;
  stroke-width: 2;
}
.holly__berry {
  fill: #d81e2c;
  stroke: #8d0f18;
  stroke-width: 1.5;
}

/* ---------------- Guirnalda ---------------- */
.garland {
  position: absolute;
  top: -10px;
  left: -2%;
  width: 104%;
  height: 44px;
  z-index: 5;
  pointer-events: none;
}
.garland__wire {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 40px;
  overflow: visible;
}
.garland__wire path {
  fill: none;
  stroke: #17301f;
  stroke-width: 3;
  vector-effect: non-scaling-stroke;
}
.garland__bulb {
  position: absolute;
  width: 11px;
  height: 17px;
  margin-left: -5.5px;
  border-radius: 50% 50% 45% 45% / 62% 62% 38% 38%;
  background: radial-gradient(circle at 35% 30%, #fff 0 12%, var(--bulb) 45%);
  box-shadow: 0 0 10px 2px var(--bulb), 0 0 26px 4px color-mix(in srgb, var(--bulb) 45%, transparent);
  transform-origin: 50% -4px;
  transform: translateY(3px) rotate(var(--tilt));
  animation: bulb-twinkle 2.6s ease-in-out infinite;
}
.garland__bulb::before {
  /* casquillo */
  content: "";
  position: absolute;
  top: -5px;
  left: 2px;
  width: 7px;
  height: 6px;
  border-radius: 2px;
  background: #2a3b2e;
}
@keyframes bulb-twinkle {
  0%,
  100% {
    filter: brightness(1);
    opacity: 1;
  }
  45% {
    filter: brightness(0.55);
    opacity: 0.7;
  }
  55% {
    filter: brightness(1.25);
  }
}

/* ---------------- Tubo CRT ---------------- */
.crt {
  position: relative;
  min-height: 0;
  container-type: inline-size; /* el BUM se dimensiona según el ancho del tubo */
  border-radius: 26px / 30px;
  overflow: hidden;
  background: radial-gradient(ellipse at 50% 45%, #06210f 0%, var(--glass) 70%);
  /* hueco de la carcasa alrededor del cristal */
  box-shadow:
    0 0 0 10px #1c1a15,
    0 0 0 12px rgba(0, 0, 0, 0.5),
    0 0 0 14px var(--plastic-lo),
    inset 0 0 40px rgba(0, 0, 0, 0.9);
  cursor: default;
}

.crt__content {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: auto 1fr auto;
  padding: 18px 26px 14px;
  color: var(--phosphor);
  font-size: 23px;
  line-height: var(--line-h);
  letter-spacing: 0.6px;
  text-shadow: 0 0 1px currentColor, 0 0 5px rgba(61, 255, 127, 0.35);
  animation: crt-flicker 6s steps(1, end) infinite;
  transform-origin: 50% 50%;
}
@keyframes crt-flicker {
  0%,
  100% {
    opacity: 1;
  }
  31% {
    opacity: 0.96;
  }
  32% {
    opacity: 1;
  }
  77% {
    opacity: 0.97;
  }
  78% {
    opacity: 1;
  }
}

/* Encendido: un punto que se abre a línea y luego a pantalla completa */
.crt--booting .crt__content {
  animation: crt-on 1.1s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
@keyframes crt-on {
  0% {
    transform: scale(0.02, 0.003);
    filter: brightness(6);
    opacity: 1;
  }
  35% {
    transform: scale(1, 0.006);
    filter: brightness(4);
  }
  65% {
    transform: scale(1, 1.03);
    filter: brightness(1.8);
  }
  100% {
    transform: none;
    filter: none;
  }
}
/* Apagado: la imagen colapsa en una línea y luego en un punto */
.crt--shutting .crt__content {
  animation: crt-off 0.65s cubic-bezier(0.6, 0, 0.8, 0.4) forwards;
}
@keyframes crt-off {
  0% {
    transform: none;
    filter: none;
  }
  55% {
    transform: scale(1, 0.006);
    filter: brightness(4);
  }
  85% {
    transform: scale(0.03, 0.004);
    filter: brightness(8);
    opacity: 1;
  }
  100% {
    transform: scale(0, 0);
    opacity: 0;
  }
}
.crt--off .crt__content {
  opacity: 0;
  animation: none;
}

/* Capas del cristal */
.crt__scanlines,
.crt__roll,
.crt__vignette,
.crt__glare {
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: inherit;
}
.crt__scanlines {
  background: repeating-linear-gradient(
    180deg,
    rgba(0, 0, 0, 0.18) 0 1px,
    transparent 1px 3px
  );
  mix-blend-mode: multiply;
}
.crt__roll {
  /* barra de refresco que baja despacio */
  background: linear-gradient(
    180deg,
    transparent 0%,
    rgba(61, 255, 127, 0.05) 48%,
    rgba(61, 255, 127, 0.09) 50%,
    transparent 56%
  );
  background-size: 100% 260%;
  animation: crt-roll 9s linear infinite;
}
@keyframes crt-roll {
  from {
    background-position: 0 100%;
  }
  to {
    background-position: 0 -160%;
  }
}
.crt__vignette {
  background: radial-gradient(ellipse 85% 80% at 50% 50%, transparent 58%, rgba(0, 0, 0, 0.72) 100%);
  box-shadow: inset 0 0 70px rgba(0, 0, 0, 0.85);
}
.crt__glare {
  background:
    radial-gradient(ellipse 45% 30% at 22% 12%, rgba(255, 255, 255, 0.09), transparent 70%),
    linear-gradient(165deg, rgba(255, 255, 255, 0.05) 0%, transparent 30%);
}
.crt--off .crt__roll {
  display: none;
}

/* ---------------- Barra de estado (vídeo inverso) ---------------- */
.status {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  padding: 0 8px;
  background: var(--phosphor);
  color: var(--glass);
  text-shadow: none;
  box-shadow: 0 0 14px rgba(61, 255, 127, 0.45);
  font-size: 19px;
  line-height: 24px;
  white-space: nowrap;
  overflow: hidden;
}
.status__mid {
  opacity: 0.75;
}

/* ---------------- Salida ---------------- */
/* La conversación y el mundo 3D ocupan la misma fila (se alternan) */
.terminal__output,
.crt__scene {
  grid-row: 2;
  grid-column: 1;
}
.terminal__output {
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 4px 6px 60px 0;
  white-space: pre-wrap;
  word-break: break-word;
  scrollbar-width: thin;
  scrollbar-color: var(--phosphor-faint) transparent;
  transition: opacity 120ms ease;
}

/* Espaciado uniforme: todas las líneas miden lo mismo y solo el turno
   del usuario lleva hueco extra arriba y abajo. */
.terminal__line,
.terminal__speaker {
  margin: 0;
  padding-left: 14px;
  border-left: 2px solid var(--phosphor-faint);
}
.terminal__line {
  display: flex;
  align-items: baseline;
  gap: 10px;
  line-height: var(--line-h);
  margin-bottom: var(--msg-gap);
}
.terminal__speaker {
  font-size: 16px;
  line-height: 22px;
  margin-bottom: 4px;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--phosphor-dim);
}
.terminal__outputText {
  flex: 1;
  max-width: 62ch;
}

/* Cursor de bloque parpadeante */
.terminal__cursor {
  display: inline-block;
  width: 0.55em;
  height: 0.95em;
  margin-left: 2px;
  vertical-align: -0.12em;
  background: currentColor;
  box-shadow: 0 0 8px currentColor;
  animation: caret 1s steps(1, end) infinite;
}
@keyframes caret {
  50% {
    opacity: 0;
  }
}

/* Turno del usuario: fósforo ámbar */
.terminal__line--cmd {
  margin: 18px 0;
  padding-top: 2px;
  padding-bottom: 2px;
  border-left-color: var(--amber);
  background: linear-gradient(90deg, rgba(255, 180, 58, 0.12), transparent 75%);
  color: var(--amber);
  text-shadow: 0 0 1px currentColor, 0 0 8px rgba(255, 180, 58, 0.55);
}
.terminal__outputPrompt {
  white-space: nowrap;
  opacity: 0.8;
}

/* ---------------- Turno del usuario (opciones) ---------------- */
.terminal__bottom {
  grid-row: 3;
  padding-top: 10px;
  border-top: 1px dashed var(--phosphor-faint);
}
.terminal__choicesPrompt {
  white-space: pre-wrap;
  margin-bottom: 14px;
  max-width: 62ch;
}
.terminal__commandsLabel {
  color: var(--amber);
  text-shadow: 0 0 8px rgba(255, 180, 58, 0.5);
  text-transform: uppercase;
  letter-spacing: 1px;
  font-size: 18px;
}
.terminal__commandsList {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 8px 0 4px;
  padding-left: 12px;
  border-left: 2px solid var(--amber-dim);
}
.terminal__commandBtn {
  all: unset;
  box-sizing: border-box;
  display: flex;
  gap: 12px;
  padding: 0 8px;
  cursor: pointer;
  color: var(--amber);
  font: inherit;
  line-height: 34px;
  text-shadow: 0 0 1px currentColor, 0 0 5px rgba(255, 180, 58, 0.35);
}
.terminal__commandIndex {
  opacity: 0.75;
}
/* Selección en vídeo inverso, como un menú de la época */
.terminal__commandBtn:hover,
.terminal__commandBtn:focus-visible {
  background: var(--amber);
  color: var(--glass);
  text-shadow: none;
  box-shadow: 0 0 16px rgba(255, 180, 58, 0.55);
}
.terminal__commandBtn:hover .terminal__commandIndex,
.terminal__commandBtn:focus-visible .terminal__commandIndex {
  opacity: 1;
}
.terminal__footerline {
  margin-top: 8px;
  font-size: 16px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: var(--phosphor-dim);
  text-shadow: none;
}

/* ---------------- Panel frontal ---------------- */
.panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 6px;
}
.panel__badge {
  display: flex;
  align-items: baseline;
  gap: 12px;
  color: #5d5442;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.6);
}
.panel__brand {
  font-size: 22px;
  letter-spacing: 4px;
  color: #8b1d24;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.5);
}
.panel__model {
  font-size: 16px;
  letter-spacing: 1px;
}
.panel__controls {
  display: flex;
  align-items: center;
  gap: 16px;
}
.panel__reset {
  all: unset;
  cursor: pointer;
  padding: 2px 12px;
  border-radius: 4px;
  font-family: var(--font-crt);
  font-size: 20px;
  letter-spacing: 2px;
  color: #4d4536;
  background: linear-gradient(180deg, #f3ecd8, #c9bea0);
  box-shadow: 0 2px 0 #8d836a, 0 3px 6px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 #fff;
}
.panel__reset:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: 0 0 0 #8d836a, inset 0 1px 3px rgba(0, 0, 0, 0.3);
}
.panel__reset:disabled {
  opacity: 0.5;
  cursor: default;
}
.panel__reset:focus-visible,
.panel__power:focus-visible {
  outline: 2px solid #8b1d24;
  outline-offset: 3px;
}
.panel__led {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #3a2a1a;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.6);
}
.panel__led--on {
  background: #4dff8a;
  box-shadow: 0 0 8px #4dff8a, 0 0 2px #fff inset;
}
.panel__power {
  all: unset;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
}
.panel__powerKnob {
  position: relative;
  width: 34px;
  height: 18px;
  border-radius: 4px;
  background: #2b2720;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.7), 0 1px 0 rgba(255, 255, 255, 0.5);
}
.panel__powerKnob::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 14px;
  height: 14px;
  border-radius: 3px;
  background: linear-gradient(180deg, #f3ecd8, #b9ae90);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  transition: transform 160ms ease;
}
.panel__power--on .panel__powerKnob::after {
  transform: translateX(16px);
}
.panel__powerLabel {
  font-size: 20px;
  letter-spacing: 2px;
  color: #4d4536;
}

/* ---------------- Efectos de la historia ("effects" en machine.json) ---------------- */

/* danger: alarma roja que parpadea al aparecer */
.terminal__line--danger {
  border-left-color: var(--alarm);
  color: var(--alarm);
  text-shadow: 0 0 1px currentColor, 0 0 10px rgba(255, 75, 85, 0.8),
    0 0 22px rgba(255, 75, 85, 0.35);
}
.terminal__line--danger .terminal__outputText {
  animation: fx-danger-blink 0.45s steps(1, end) 3;
}
@keyframes fx-danger-blink {
  50% {
    opacity: 0.2;
  }
}

/* whisper: susurro tenue */
.terminal__line--whisper {
  color: var(--phosphor-dim);
  letter-spacing: 1.5px;
  text-shadow: none;
}

/* glitch: la línea se descompone en rojo/cian */
.terminal__line--glitch {
  animation: fx-line-glitch 0.35s steps(2, end) 3;
}
@keyframes fx-line-glitch {
  0% {
    transform: translateX(0);
    text-shadow: 2px 0 rgba(255, 59, 77, 0.9), -2px 0 rgba(0, 220, 255, 0.9);
  }
  25% {
    transform: translateX(-3px) skewX(-8deg);
    text-shadow: -3px 0 rgba(255, 59, 77, 0.9), 3px 0 rgba(0, 220, 255, 0.9);
  }
  50% {
    transform: translateX(2px);
    clip-path: inset(20% 0 35% 0);
  }
  75% {
    transform: translateX(-1px) skewX(6deg);
    clip-path: inset(55% 0 5% 0);
  }
  100% {
    transform: none;
    clip-path: none;
  }
}

/* shake: todo el monitor tiembla */
@keyframes fx-shake {
  10%,
  90% {
    transform: translate(-1px, 0);
  }
  20%,
  80% {
    transform: translate(3px, -1px);
  }
  30%,
  50%,
  70% {
    transform: translate(-6px, 1px) rotate(-0.4deg);
  }
  40%,
  60% {
    transform: translate(6px, -1px) rotate(0.4deg);
  }
}

/* glitch de pantalla: interferencia en el tubo */
.crt--glitch .crt__content {
  animation: fx-screen-glitch 0.7s steps(1, end);
}
@keyframes fx-screen-glitch {
  15% {
    filter: invert(1) hue-rotate(180deg);
    transform: translateX(5px) skewX(-2deg);
  }
  30% {
    filter: none;
    transform: none;
  }
  45% {
    filter: saturate(4) hue-rotate(-60deg) contrast(1.6);
    transform: translate(-4px, 2px);
  }
  60% {
    filter: none;
    transform: scaleY(0.98);
  }
  75% {
    filter: brightness(2.2) contrast(2);
    transform: none;
  }
}

/* flash: explosión. El tubo se satura de blanco y la línea sale en grande */
.crt--flash .crt__content {
  animation: fx-flash 0.9s cubic-bezier(0.1, 0.7, 0.3, 1);
}
@keyframes fx-flash {
  0% {
    filter: brightness(9) saturate(0) blur(1px);
    transform: scale(1.04);
  }
  15% {
    filter: brightness(4) saturate(0.3);
  }
  100% {
    filter: none;
    transform: none;
  }
}
.crt__boom {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: grid;
  place-items: center;
  padding: 0 24px;
  background: radial-gradient(
    circle at 50% 50%,
    rgba(255, 250, 225, 0.97) 0%,
    rgba(255, 190, 70, 0.9) 18%,
    rgba(255, 75, 85, 0.7) 40%,
    rgba(25, 6, 2, 0.96) 72%
  );
  animation: boom-bg 1.4s ease-out both;
}
@keyframes boom-bg {
  0% {
    filter: brightness(4);
  }
  25% {
    filter: brightness(1.3);
  }
  100% {
    filter: brightness(1);
  }
}
.crt__boomText {
  /* Siempre en una sola línea (emojis incluidos) y con un tamaño que
     cabe en el ancho del tubo: ~10 % del ancho, sin pasar de 140 px */
  white-space: nowrap;
  font-size: min(140px, 10cqi);
  line-height: 1;
  letter-spacing: 0.06em;
  text-align: center;
  color: #fff6d8;
  text-shadow: 0 0 6px #fff, 0 0 30px #ffb43a, 0 0 80px #ff4b55,
    0 6px 0 rgba(120, 20, 0, 0.6);
  animation: boom-text 1.4s cubic-bezier(0.2, 1.6, 0.4, 1) both;
}
@keyframes boom-text {
  0% {
    transform: scale(3);
    opacity: 0;
  }
  12% {
    transform: scale(0.92);
    opacity: 1;
  }
  22% {
    transform: scale(1.05);
  }
  30%,
  100% {
    transform: scale(1);
  }
}
/* Al terminar, la explosión se disipa y vuelve la conversación */
.boom-leave-active {
  transition: opacity 0.35s ease, transform 0.35s ease;
}
.boom-leave-to {
  opacity: 0;
  transform: scale(1.15);
}

/* blackout: el tubo se queda a oscuras un momento */
.crt--blackout .terminal__output,
.crt--blackout .terminal__bottom {
  opacity: 0;
}
.crt--blackout .crt__roll {
  display: none;
}

/* ---------------- Animaciones de entrada ---------------- */
.line-enter-from {
  opacity: 0;
  filter: brightness(2.5);
}
.line-enter-active {
  transition: opacity 180ms ease, filter 400ms ease;
}
.cmd-enter-from {
  opacity: 0;
  transform: translateX(-6px);
}
.cmd-enter-active {
  transition: all 220ms ease;
}
.cmd-enter-active:nth-child(2) {
  transition-delay: 60ms;
}
.cmd-enter-active:nth-child(3) {
  transition-delay: 120ms;
}
.cmd-enter-active:nth-child(4) {
  transition-delay: 180ms;
}
.cmd-enter-active:nth-child(5) {
  transition-delay: 240ms;
}

/* ---------------- Pantallas pequeñas ---------------- */
@media (max-width: 640px) {
  .room {
    padding: 26px 6px 8px;
  }
  .monitor__bezel {
    border-radius: 18px;
    gap: 10px;
  }
  .crt {
    border-radius: 14px / 18px;
    box-shadow: 0 0 0 6px #1c1a15, 0 0 0 8px var(--plastic-lo),
      inset 0 0 30px rgba(0, 0, 0, 0.9);
  }
  .crt__content {
    padding: 12px 12px 10px;
    font-size: 20px;
    --line-h: 27px;
  }
  /* Más hueco para la conversación: opciones algo más juntas y sin la
     ayuda de teclado (en móvil se toca, no se pulsan números) */
  .terminal__commandBtn {
    line-height: 30px;
  }
  .terminal__choicesPrompt {
    margin-bottom: 8px;
  }
  .terminal__footerline {
    display: none;
  }
  .status__mid,
  .panel__model,
  .panel__powerLabel {
    display: none;
  }
  .panel {
    padding: 0;
    gap: 8px;
  }
  .panel__controls {
    gap: 10px;
  }
  .panel__brand {
    font-size: 18px;
    letter-spacing: 2px;
  }
  .holly {
    width: 64px;
    right: 8px;
  }
  .monitor__foot {
    display: none;
  }
}

/* ---------------- Aventura: dibujos, avisos e inventario ---------------- */

/* Dibujo ASCII: respeta espacios, no se parte y aparece con un barrido */

.terminal__line--art {
  white-space: pre;
  overflow: hidden;
  /* Escala con el ancho del tubo: grande en escritorio, cabe en móvil
     (los dibujos miden como mucho 36 columnas) */
  font-size: clamp(14px, 2.6cqi, 22px);
  line-height: 1;
  letter-spacing: 0;
  padding-top: 6px;
  padding-bottom: 6px;
  border-left-color: transparent;
  animation: fx-art-draw 0.7s steps(14, end) both;
}
@keyframes fx-art-draw {
  from {
    clip-path: inset(0 0 100% 0);
  }
  to {
    clip-path: inset(0 0 0 0);
  }
}

/* Ilustraciones en la conversación */
.terminal__picture {
  margin: 8px 0;
  padding-left: 14px;
  border-left: 2px solid var(--phosphor-faint);
  animation: fx-picture-in 0.35s ease-out;
}
.terminal__picture--danger :deep(.pic) {
  border-color: var(--alarm);
  box-shadow: 0 0 18px rgba(255, 75, 85, 0.45);
}
@keyframes fx-picture-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}

/* Avisos de inventario */
.terminal__notice {
  margin: 6px 0;
  padding: 0 10px;
  border-left: 2px solid var(--amber);
  color: var(--amber);
  font-size: 18px;
  line-height: var(--line-h);
  letter-spacing: 0.5px;
  text-transform: uppercase;
  text-shadow: 0 0 1px currentColor, 0 0 8px rgba(255, 180, 58, 0.5);
}
.terminal__notice--add {
  background: linear-gradient(90deg, rgba(255, 180, 58, 0.18), transparent 70%);
  animation: fx-notice 0.9s ease-out;
}
.terminal__notice--remove {
  opacity: 0.7;
  border-left-style: dashed;
}
@keyframes fx-notice {
  0% {
    filter: brightness(2.5);
    transform: translateX(-6px);
  }
  100% {
    filter: none;
    transform: none;
  }
}

/* Barra de inventario */
.inventory {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 14px;
  margin-bottom: 8px;
  font-size: 18px;
  line-height: 22px;
}
.inventory__label {
  color: var(--phosphor-dim);
  text-transform: uppercase;
  letter-spacing: 1.5px;
  font-size: 16px;
}
.inventory__item {
  color: var(--amber);
  text-shadow: 0 0 8px rgba(255, 180, 58, 0.45);
  white-space: nowrap;
}
.inventory__item--btn {
  all: unset;
  cursor: pointer;
  padding: 0 4px;
  color: var(--amber);
  white-space: nowrap;
  outline: 1px dotted rgba(255, 180, 58, 0.35);
}
.inventory__item--btn:hover,
.inventory__item--btn:focus-visible {
  outline: 1px dashed var(--amber);
}
.inventory__item--sel {
  background: var(--amber);
  color: var(--glass);
  text-shadow: none;
}
.inventory__item--new {
  animation: fx-item-new 0.5s steps(1, end) 4;
}
@keyframes fx-item-new {
  50% {
    background: var(--amber);
    color: var(--glass);
    text-shadow: none;
  }
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
