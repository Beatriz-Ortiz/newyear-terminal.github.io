<!-- src/ui/scenes/StoryPicture.vue -->
<!--
  Ilustraciones en pixel art (animadas con CSS) de la conversación: la nota,
  «2027» y el fantasma. Los demás nombres son memes y los dibuja
  MemePicture. Lienzo de 160 × 96; «arg» es un dato opcional.
-->
<script setup lang="ts">
import MemePicture from "./MemePicture.vue";

defineProps<{ name: string; arg?: string }>();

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
        <rect x="78" y="19" width="31" height="12" fill="#1f2b45" />
        <text x="80" y="29" class="pic-t pic-t--big" fill="#ffcf40">2027,</text>
        <rect x="30" y="36" width="40" height="10" fill="#2fe06a" />
        <text x="32" y="44" class="pic-t" fill="#0b1220">RELLENA</text>
        <rect x="73" y="35" width="13" height="12" fill="#ffcf40" />
        <text x="77" y="45" class="pic-t pic-t--big" fill="#0b1220">5</text>
        <rect x="89" y="36" width="42" height="10" fill="#4cc3ff" />
        <text x="91" y="44" class="pic-t" fill="#0b1220">IMPRESOS</text>
        <text x="30" y="62" class="pic-t" fill="#3a2a1a">Por triplicado, claro.</text>
        <text x="30" y="71" class="pic-t" fill="#3a2a1a">Con drama, que es gratis.</text>
        <text x="98" y="82" class="pic-t pic-t--big" fill="#c0283a">— 2026</text>
      </g>
    </g>

    <g v-else-if="name === 'year'">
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
      <text x="80" y="62" class="pic-t pic-year" text-anchor="middle">2027</text>
    </g>

    <g v-else-if="name === 'ghost'" class="pic-ghost" shape-rendering="auto">
      <path d="M52 84 V44 Q52 14 80 14 Q108 14 108 44 V84 L100 76 L92 84 L84 76 L76 84 L68 76 L60 84 Z" fill="#d8d2f0" />
      <ellipse cx="70" cy="44" rx="5" ry="7" fill="#1c2130" />
      <ellipse cx="90" cy="44" rx="5" ry="7" fill="#1c2130" />
      <ellipse cx="80" cy="62" rx="8" ry="5" fill="#1c2130" />
      <rect x="64" y="22" width="32" height="10" fill="#7a5ac8" />
      <text x="80" y="30" class="pic-t" fill="#fff" text-anchor="middle">2026</text>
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
  /* La terminal separa las letras y eso, ampliado, cortaba los textos */
  letter-spacing: 0;
  text-shadow: none;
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
