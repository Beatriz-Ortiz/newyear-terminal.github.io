<!-- src/ui/components/LoadingScreen.vue -->
<!--
  Pantalla de carga navideña al entrar en una sala.
  No cuenta nada de lo que hay dentro: solo hace esperar con gracia.
  Dura «ms» milisegundos; quien la muestra se encarga de quitarla.
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { sfx } from "../../audio/sfx";

const props = defineProps<{
  title: string; // "/SALON"
  ms: number;
}>();

// Mensajes de carga (sin pistas de lo que hay en las salas)
const MESSAGES = [
  "Desenredando las luces del año pasado…",
  "Buscando el principio del celo…",
  "Contando renos: 1, 2, 3… falta uno…",
  "Convenciendo al cuñado de que no traiga la guitarra…",
  "Poniendo villancicos en bucle…",
  "Escondiendo el turrón de chocolate…",
  "Sacudiendo el espumillón…",
  "Negociando horas extra con los elfos…",
  "Fabricando nieve artificial (sin gluten)…",
  "Buscando al caganer en el belén…",
  "Comprobando que el jersey navideño pica lo suficiente…",
  "Calentando el chocolate. Sin quemarlo. Esta vez…",
  "Pidiendo a la abuela que deje de mandar audios…",
  "Instalando purpurina. No se desinstala nunca…",
  "Planchando el gorro de Papá Noel…",
  "Recontando los polvorones. Faltan tres. Sospechoso…",
];

const TIPS = [
  "No pulses nada. No va más rápido. Lo hemos probado.",
  "Si se queda en el 99 %, sopla en el monitor.",
  "Los elfos trabajan por turnos. Este no es el suyo.",
  "Esta pantalla es decorativa. Como tu bici estática.",
  "Mientras esperas, puedes ir pelando polvorones.",
  "Cargar más rápido cuesta 4,99 €. Es broma. De momento.",
];

const pick = <T,>(list: T[], n: number) => [...list].sort(() => Math.random() - 0.5).slice(0, n);

const msgs = pick(MESSAGES, 3);
const tip = pick(TIPS, 1)[0]!;

const t = ref(0); // 0 → 1 a lo largo de la carga
let raf = 0;
let start = 0;
let lastPct = -1;

// El porcentaje avanza a trompicones y se atasca en el 99 % antes de terminar
const pct = computed(() => {
  const x = t.value;
  if (x >= 0.97) return 100;
  if (x >= 0.72) return 99;
  const steps = [0, 7, 12, 31, 47, 48, 63, 88, 94];
  return steps[Math.min(steps.length - 1, Math.floor((x / 0.72) * steps.length))]!;
});
const msg = computed(() => {
  if (pct.value === 100) return "¡Listo! Pasa, pasa. Y límpiate los pies.";
  if (pct.value === 99) return "Casi… casi… ¡casi!";
  return msgs[Math.min(msgs.length - 1, Math.floor((t.value / 0.72) * msgs.length))]!;
});

function frame(now: number) {
  if (!start) start = now;
  t.value = Math.min(1, (now - start) / props.ms);
  if (pct.value !== lastPct) {
    if (pct.value === 100) sfx.play("beep");
    else if (lastPct !== -1) sfx.tick();
    lastPct = pct.value;
  }
  if (t.value < 1) raf = requestAnimationFrame(frame);
}

onMounted(() => {
  raf = requestAnimationFrame(frame);
});
onBeforeUnmount(() => cancelAnimationFrame(raf));

// Copos de nieve con posiciones y ritmos variados
const FLAKES = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  delay: `${((i * 0.53) % 3).toFixed(2)}s`,
  dur: `${(3 + ((i * 0.71) % 2.5)).toFixed(2)}s`,
  size: `${2 + (i % 3)}px`,
}));
</script>

<template>
  <div class="load" role="status" :aria-label="`Cargando ${title}`">
    <span
      v-for="(f, i) in FLAKES"
      :key="i"
      class="load__flake"
      :style="{ left: f.left, animationDelay: f.delay, animationDuration: f.dur, width: f.size, height: f.size }"
      aria-hidden="true"
    />

    <div class="load__box">
      <p class="load__title">CARGANDO <span class="load__path">{{ title }}</span></p>

      <div class="load__track" aria-hidden="true">
        <div class="load__fill" :style="{ width: `${pct}%` }">
          <span class="load__sleigh">🦌🛷</span>
        </div>
      </div>

      <p class="load__pct" :class="{ 'load__pct--stuck': pct === 99 }">{{ pct }} %</p>
      <p class="load__msg">{{ msg }}</p>
      <p class="load__tip">CONSEJO: {{ tip }}</p>
    </div>
  </div>
</template>

<style scoped>
.load {
  position: relative;
  min-height: 0;
  overflow: hidden;
  display: grid;
  place-items: center;
  border: 2px solid rgba(61, 255, 127, 0.35);
  background:
    radial-gradient(ellipse at 50% 40%, rgba(61, 255, 127, 0.08), transparent 70%),
    rgba(0, 0, 0, 0.25);
  margin: 2px 0 6px;
  text-align: center;
}

.load__box {
  position: relative;
  width: min(560px, 86%);
  display: grid;
  gap: 12px;
}

.load__title {
  margin: 0;
  font-size: 30px;
  letter-spacing: 2px;
  color: var(--phosphor);
  animation: load-blink 1s steps(2) infinite;
}
.load__path {
  color: var(--amber, #ffb43a);
  text-shadow: 0 0 10px rgba(255, 180, 58, 0.55);
}

/* Barra de bastón de caramelo */
.load__track {
  height: 22px;
  border: 2px solid var(--phosphor);
  padding: 2px;
  box-shadow: 0 0 12px rgba(61, 255, 127, 0.25);
}
.load__fill {
  position: relative;
  height: 100%;
  min-width: 4px;
  background: repeating-linear-gradient(-45deg, #e8303f 0 8px, #f6f1e8 8px 16px);
  background-size: 22.6px 22.6px;
  animation: load-candy 0.6s linear infinite;
  transition: width 0.25s steps(3);
  box-shadow: 0 0 10px rgba(255, 75, 85, 0.5);
}
.load__sleigh {
  position: absolute;
  right: -6px;
  top: 50%;
  translate: 100% -58%;
  scale: -1 1; /* los emojis miran a la izquierda: así el reno tira hacia delante */
  font-size: 22px;
  line-height: 1;
  font-family: "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif;
  text-shadow: none;
  animation: load-bob 0.5s ease-in-out infinite alternate;
}

.load__pct {
  margin: 0;
  font-size: 26px;
  color: var(--phosphor);
}
.load__pct--stuck {
  color: #ff4b55;
  animation: load-shake 0.25s linear infinite;
}
.load__msg {
  margin: 0;
  min-height: 2.4em;
  font-size: 22px;
  line-height: 1.2;
  color: var(--phosphor);
}
.load__tip {
  margin: 6px 0 0;
  font-size: 16px;
  opacity: 0.7;
}

/* Nieve */
.load__flake {
  position: absolute;
  top: -8px;
  background: #e8f4ff;
  box-shadow: 0 0 4px rgba(232, 244, 255, 0.7);
  animation: load-snow linear infinite;
  opacity: 0.8;
}

@keyframes load-candy {
  to {
    background-position: 22.6px 0;
  }
}
@keyframes load-bob {
  to {
    translate: 100% -78%;
  }
}
@keyframes load-blink {
  50% {
    opacity: 0.55;
  }
}
@keyframes load-shake {
  25% {
    transform: translateX(-2px);
  }
  75% {
    transform: translateX(2px);
  }
}
@keyframes load-snow {
  to {
    transform: translateY(110cqh) translateX(14px);
  }
}
.load {
  container-type: size;
}

@media (max-width: 640px) {
  .load__title {
    font-size: 24px;
  }
  .load__msg {
    font-size: 19px;
  }
  .load__tip {
    font-size: 14px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .load__flake,
  .load__fill,
  .load__sleigh,
  .load__title,
  .load__pct--stuck {
    animation: none;
  }
}
</style>
