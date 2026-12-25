<!-- src/ui/scenes/StoryPicture.vue -->
<!--
  Ilustraciones en pixel art (animadas con CSS) de la conversación: la nota,
  el árbol, «NAVIDAD» y el fantasma. Los demás nombres son memes y los dibuja
  MemePicture. Lienzo de 160 × 96; «arg» es un dato opcional.
-->
<script setup lang="ts">
import MemePicture from "./MemePicture.vue";

defineProps<{ name: string; arg?: string }>();

const TREE_BALLS = [
  [80, 30, "#ff4b55"], [72, 40, "#ffcf40"], [88, 40, "#4cc3ff"], [66, 52, "#ff4b55"],
  [80, 50, "#ffcf40"], [94, 54, "#ff4b55"], [60, 66, "#4cc3ff"], [74, 64, "#ff4b55"],
  [88, 68, "#ffcf40"], [100, 66, "#4cc3ff"],
].map(([x, y, c], i) => ({ x: x as number, y: y as number, c: c as string, d: `${(i * 0.37) % 1.5}s` }));
// Fuegos artificiales: tres explosiones con chispas radiales
const BURSTS = [
  { x: 34, y: 26, c: "#ff4b55", d: 0.2 },
  { x: 128, y: 22, c: "#4cc3ff", d: 0.7 },
  { x: 84, y: 14, c: "#2fe06a", d: 1.2 },
].map((b) => ({
  ...b,
  rays: Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    return { dx: `${Math.round(Math.cos(a) * 18)}px`, dy: `${Math.round(Math.sin(a) * 18)}px` };
  }),
}));
const SPARKS = Array.from({ length: 10 }, (_, i) => ({
  x: 12 + ((i * 37) % 136),
  y: 10 + ((i * 23) % 70),
  d: `${(i * 0.29) % 1.6}s`,
  c: ["#ffcf40", "#ff4b55", "#4cc3ff", "#2fe06a"][i % 4],
}));
</script>

<template>
  <svg viewBox="0 0 160 96" class="pic" shape-rendering="crispEdges" aria-hidden="true">
    <rect width="160" height="96" fill="#0b1220" />

    <g v-if="name === 'note'">
      <g transform="rotate(-3 80 48)" class="pic-flutter">
        <rect x="22" y="10" width="116" height="76" fill="#f1ead2" />
        <rect x="70" y="6" width="20" height="8" fill="#c9c2a0" opacity="0.8" />
        <rect x="30" y="20" width="44" height="10" fill="#ff4b55" />
        <text x="32" y="28" class="pic-t" fill="#fff">SI QUIERES</text>
        <rect x="78" y="19" width="50" height="12" fill="#1f2b45" />
        <text x="80" y="29" class="pic-t pic-t--big" fill="#ffcf40">NAVIDAD,</text>
        <rect x="30" y="36" width="40" height="10" fill="#2fe06a" />
        <text x="32" y="44" class="pic-t" fill="#0b1220">RELLENA</text>
        <rect x="73" y="35" width="13" height="12" fill="#ffcf40" />
        <text x="77" y="45" class="pic-t pic-t--big" fill="#0b1220">5</text>
        <rect x="89" y="36" width="42" height="10" fill="#4cc3ff" />
        <text x="91" y="44" class="pic-t" fill="#0b1220">IMPRESOS</text>
        <text x="30" y="62" class="pic-t" fill="#3a2a1a">Por triplicado, claro.</text>
        <text x="30" y="71" class="pic-t" fill="#3a2a1a">Con drama, que es gratis.</text>
        <text x="74" y="82" class="pic-t pic-t--big" fill="#c0283a">— NOVIEMBRE</text>
      </g>
    </g>

    <g v-else-if="name === 'tree'" shape-rendering="auto">
      <circle v-for="(s, i) in SPARKS" :key="'s' + i" class="pic-snow" :cx="s.x" :cy="s.y" r="1" fill="#fff" :style="{ animationDelay: s.d }" />
      <polygon points="80,8 83,15 90,15 84,19 87,26 80,22 73,26 76,19 70,15 77,15" fill="#ffcf40" class="pic-glow" />
      <polygon points="80,22 64,44 96,44" fill="#1f8a3a" />
      <polygon points="80,34 56,62 104,62" fill="#1a7a33" />
      <polygon points="80,48 48,80 112,80" fill="#16692c" />
      <circle v-for="(b, i) in TREE_BALLS" :key="'b' + i" class="pic-twinkle" :cx="b.x" :cy="b.y" r="2.6" :fill="b.c" :style="{ animationDelay: b.d }" />
      <rect x="75" y="80" width="10" height="8" fill="#6b3f1d" />
      <rect x="36" y="78" width="16" height="12" fill="#c0283a" /><rect x="42" y="78" width="4" height="12" fill="#ffcf40" />
      <rect x="110" y="80" width="14" height="10" fill="#2f6fe0" /><rect x="115" y="80" width="4" height="10" fill="#f4f4f4" />
    </g>

    <g v-else-if="name === 'navidad'">
      <g v-for="(s, i) in SPARKS" :key="'f' + i" class="pic-firework" :style="{ animationDelay: s.d }" shape-rendering="auto">
        <circle :cx="s.x" :cy="s.y" r="6" fill="none" :stroke="s.c" stroke-width="1.5" stroke-dasharray="2 2" />
      </g>
      <g v-for="(b, bi) in BURSTS" :key="'bu' + bi" shape-rendering="auto">
        <line
          v-for="(r, ri) in b.rays"
          :key="'ray' + ri"
          :x1="b.x"
          :y1="b.y"
          :x2="b.x"
          :y2="b.y + 3"
          :stroke="b.c"
          stroke-width="1.6"
          class="pic-ray"
          :style="{ '--dx': r.dx, '--dy': r.dy, animationDelay: `${b.d}s` }"
        />
      </g>
      <text x="80" y="62" class="pic-t pic-year" text-anchor="middle">NAVIDAD</text>
    </g>

    <g v-else-if="name === 'ghost'" class="pic-ghost" shape-rendering="auto">
      <path d="M52 84 V44 Q52 14 80 14 Q108 14 108 44 V84 L100 76 L92 84 L84 76 L76 84 L68 76 L60 84 Z" fill="#d8d2f0" />
      <ellipse cx="70" cy="44" rx="5" ry="7" fill="#1c2130" />
      <ellipse cx="90" cy="44" rx="5" ry="7" fill="#1c2130" />
      <ellipse cx="80" cy="62" rx="8" ry="5" fill="#1c2130" />
      <rect x="64" y="22" width="32" height="10" fill="#7a5ac8" />
      <text x="80" y="30" class="pic-t" fill="#fff" text-anchor="middle">NOV</text>
    </g>

    <!-- ======================= Memes ======================= -->
    <MemePicture v-else :name="name" :arg="arg" />
  </svg>
</template>

<style scoped>
.pic {
  display: block;
  width: min(100%, 440px);
  height: auto;
  border: 2px solid rgba(61, 255, 127, 0.35);
  box-shadow: 0 0 16px rgba(61, 255, 127, 0.15);
}
.pic-t {
  font-family: "VT323", monospace;
  font-size: 9px;
}
.pic-t--big {
  font-size: 12px;
}
.pic-twinkle {
  animation: pic-twinkle 1.4s ease-in-out infinite;
}
.pic-glow {
  animation: pic-twinkle 1s ease-in-out infinite;
  filter: drop-shadow(0 0 3px #ffe680);
}
.pic-snow {
  animation: pic-snow 3s linear infinite;
}
.pic-firework {
  transform-box: fill-box;
  transform-origin: 50% 50%;
  animation: pic-firework 1.6s ease-out infinite;
}
.pic-year {
  font-size: 30px;
  fill: #ffcf40;
  filter: drop-shadow(0 0 6px #ffcf40);
  animation: pic-pop 0.8s cubic-bezier(0.2, 1.6, 0.4, 1) both;
}
.pic-ghost {
  animation: pic-ghost-in 1.6s ease-out both, pic-float 1.6s 1.6s ease-in-out infinite alternate;
}
.pic-flutter {
  transform-box: fill-box;
  transform-origin: 50% 0%;
  animation: pic-flutter 2.4s ease-in-out infinite alternate;
}
.pic-ray {
  opacity: 0;
  animation: pic-ray 1.4s ease-out infinite;
}
@keyframes pic-flutter {
  from {
    transform: rotate(-1.5deg);
  }
  to {
    transform: rotate(1.5deg);
  }
}
@keyframes pic-ray {
  0% {
    opacity: 1;
    transform: translate(0, 0);
  }
  70% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(var(--dx), var(--dy));
  }
}
@keyframes pic-twinkle {
  50% {
    opacity: 0.35;
  }
}
@keyframes pic-snow {
  from {
    transform: translateY(-10px);
  }
  to {
    transform: translateY(20px);
  }
}
@keyframes pic-firework {
  from {
    transform: scale(0.2);
    opacity: 1;
  }
  to {
    transform: scale(2.2);
    opacity: 0;
  }
}
@keyframes pic-pop {
  from {
    transform: scale(2.5);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
@keyframes pic-ghost-in {
  from {
    opacity: 0;
    transform: translateY(10px) scaleY(0.6);
  }
  to {
    opacity: 0.92;
    transform: none;
  }
}
@keyframes pic-float {
  to {
    transform: translateY(-4px);
  }
}
</style>
