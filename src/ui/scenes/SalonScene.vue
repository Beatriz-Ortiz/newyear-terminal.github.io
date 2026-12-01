<!-- /SALON: árbol, chimenea con calcetín y el regalo -->
<script setup lang="ts">
import type { Condition } from "../../runner/TerminalStoryRunner";
import { GARLAND, PLANKS } from "./SceneBits";
import ExitSign from "./ExitSign.vue";
defineProps<{ check: (c?: Condition) => boolean; active?: string }>();

// Bolas del árbol: posición, color y retraso del parpadeo
const BALLS = [
  [56, 50, "#ff4b55"], [48, 62, "#ffcf40"], [64, 60, "#4cc3ff"],
  [42, 80, "#ff4b55"], [58, 76, "#ffcf40"], [72, 86, "#ff4b55"], [50, 88, "#4cc3ff"],
  [34, 104, "#ffcf40"], [50, 110, "#ff4b55"], [66, 102, "#ffcf40"], [80, 112, "#4cc3ff"], [42, 116, "#ff4b55"],
].map(([x, y, c], i) => ({ x: x as number, y: y as number, c: c as string, d: `${(i * 0.15).toFixed(2)}s` }));
// Luces pequeñas que recorren el árbol en secuencia
const LIGHTS = Array.from({ length: 18 }, (_, i) => {
  const t = i / 17;
  const y = 44 + t * 74;
  const half = 6 + t * 30;
  const x = 56 + Math.sin(i * 1.7) * half * 0.85;
  return { x, y, d: `${(i * 0.09).toFixed(2)}s` };
});
</script>

<template>
  <svg viewBox="0 0 320 180" class="ill" shape-rendering="crispEdges" role="img"
    aria-label="Salón: árbol de Navidad, chimenea encendida con un calcetín colgado y un regalo">
    <!-- Papel pintado de rayas y guirnalda -->
    <rect width="320" height="140" fill="#6a1f2b" />
    <rect v-for="i in 16" :key="'s' + i" :x="(i - 1) * 20 + 6" y="0" width="8" height="136" fill="#5a1a24" />
    <rect v-for="i in 16" :key="'d' + i" :x="(i - 1) * 20 + 2" y="60" width="2" height="2" fill="#c9a14a" opacity="0.5" />
    <rect width="320" height="10" fill="#4a1520" />
    <path d="M0 10 Q 40 22 80 10 T 160 10 T 240 10 T 320 10" stroke="#1f5a32" stroke-width="3" fill="none" shape-rendering="auto" />
    <circle v-for="(b, i) in GARLAND" :key="'g' + i" class="ill-chase" :cx="b.x" :cy="b.y - 2" r="2.5" :fill="b.c" :style="{ animationDelay: `${i * 0.12}s` }" shape-rendering="auto" />

    <!-- Ventana con nieve -->
    <rect x="222" y="26" width="56" height="44" fill="#3a2016" />
    <rect x="226" y="30" width="48" height="36" fill="#0b1630" />
    <circle cx="266" cy="38" r="4" fill="#f4f0d8" shape-rendering="auto" />
    <circle cx="264" cy="37" r="4" fill="#0b1630" shape-rendering="auto" />
    <circle v-for="(s, i) in [[232,38],[246,48],[262,52],[268,58],[238,58],[254,62],[242,34]]" :key="'n' + i" class="ill-snow" :cx="s[0]" :cy="s[1]" r="1.2" fill="#ffffff" :style="{ animationDelay: `${i * 0.45}s` }" shape-rendering="auto" />
    <rect x="249" y="30" width="2" height="36" fill="#3a2016" />
    <rect x="226" y="47" width="48" height="2" fill="#3a2016" />
    <rect x="220" y="70" width="60" height="4" fill="#4a2c1a" />

    <!-- Suelo de madera, alfombra y resplandor del fuego -->
    <rect y="136" width="320" height="4" fill="#2b1d14" />
    <rect y="140" width="320" height="40" fill="#5b3a22" />
    <rect v-for="y in PLANKS" :key="'p' + y" x="0" :y="y" width="320" height="1" fill="#4a2f1b" />
    <ellipse cx="158" cy="160" rx="70" ry="14" fill="#2f6b3a" shape-rendering="auto" />
    <ellipse cx="158" cy="160" rx="62" ry="10" fill="none" stroke="#c9a14a" stroke-width="1" shape-rendering="auto" />
    <ellipse cx="158" cy="146" rx="60" ry="10" fill="#ff8a2a" opacity="0.16" class="ill-fireglow" shape-rendering="auto" />

    <!-- Árbol de Navidad -->
    <g :class="['obj', 'obj-sway', { 'obj--on': active === 'tree' }]" shape-rendering="auto">
      <!-- La estrella la tiene secuestrada Noviembre: solo queda su hueco -->
      <polygon points="56,26 59,33 66,33 60,37 63,44 56,40 49,44 52,37 46,33 53,33" fill="none" stroke="#ffcf40" stroke-width="1" stroke-dasharray="2 2" class="ill-star-missing" />
      <polygon points="56,40 36,70 76,70" fill="#1f8a3a" />
      <polygon points="56,40 56,70 76,70" fill="#187030" />
      <polygon points="56,56 28,96 84,96" fill="#1a7a33" />
      <polygon points="56,56 56,96 84,96" fill="#14642a" />
      <polygon points="56,78 20,122 92,122" fill="#16692c" />
      <polygon points="56,78 56,122 92,122" fill="#115523" />
      <path d="M40 66 Q56 74 72 64 M34 92 Q56 100 78 90 M28 116 Q56 124 86 114" stroke="#e8e8f0" stroke-width="1.2" stroke-dasharray="2 1" fill="none" />
      <circle v-for="(l, i) in LIGHTS" :key="'l' + i" class="ill-chase" :cx="l.x" :cy="l.y" r="1.2" fill="#fff6c0" :style="{ animationDelay: l.d }" />
      <g v-for="(b, i) in BALLS" :key="'b' + i">
        <circle class="ill-light" :cx="b.x" :cy="b.y" r="3" :fill="b.c" :style="{ animationDelay: b.d }" />
        <circle :cx="b.x - 1" :cy="b.y - 1" r="0.9" fill="#ffffff" opacity="0.8" />
      </g>
    </g>
    <rect x="50" y="122" width="12" height="8" fill="#6b3f1d" />
    <rect x="42" y="128" width="28" height="12" fill="#c0283a" />
    <rect x="42" y="128" width="28" height="3" fill="#e0475a" />
    <!-- Regalitos bajo el árbol -->
    <rect x="18" y="130" width="14" height="10" fill="#2f6fe0" /><rect x="24" y="130" width="2" height="10" fill="#f4f4f4" />
    <rect x="76" y="132" width="12" height="8" fill="#ffcf40" /><rect x="81" y="132" width="2" height="8" fill="#c0283a" />

    <!-- Chimenea de ladrillo con fuego -->
    <g :class="['obj', 'obj-flare', { 'obj--on': active === 'fire' }]">
      <rect x="118" y="74" width="80" height="66" fill="#8a3b2a" />
      <rect v-for="(r, i) in [80, 88, 96, 104, 112, 120, 128]" :key="'l' + i" x="118" :y="r" width="80" height="1" fill="#6e2d20" />
      <rect v-for="(b, i) in [[130,74],[150,82],[170,74],[186,82],[126,90],[178,98],[140,106],[190,114],[124,122],[166,130]]" :key="'k' + i" :x="b[0]" :y="b[1]" width="1" height="6" fill="#6e2d20" />
      <rect x="118" y="74" width="4" height="66" fill="#6e2d20" />
      <rect x="112" y="62" width="92" height="12" fill="#4a2c1a" />
      <rect x="112" y="62" width="92" height="3" fill="#6b4228" />
      <!-- Guirnalda en la repisa -->
      <path d="M112 74 q11 6 23 0 t23 0 t23 0 t23 0" stroke="#1f8a3a" stroke-width="3" fill="none" shape-rendering="auto" />
      <circle v-for="x in [124, 147, 170, 193]" :key="'mb' + x" :cx="x" cy="77" r="1.6" fill="#ff4b55" shape-rendering="auto" />
      <rect x="136" y="96" width="44" height="44" fill="#120806" />
      <ellipse cx="158" cy="118" rx="18" ry="14" fill="#ff7a1a" opacity="0.25" class="ill-fireglow" shape-rendering="auto" />
      <rect x="142" y="132" width="32" height="5" fill="#5a3418" />
      <rect x="146" y="129" width="24" height="4" fill="#6b4020" />
      <g class="ill-fire" shape-rendering="auto">
        <polygon points="144,132 150,110 156,124 160,104 166,124 170,112 174,132" fill="#ff7a1a" />
        <polygon points="150,132 155,118 159,128 163,116 168,132" fill="#ffcf40" />
        <polygon points="155,132 158,124 161,132" fill="#fff6c0" />
      </g>
      <circle v-for="(sp, i) in [[150, 100], [160, 94], [168, 102]]" :key="'sp' + i" class="ill-spark" :cx="sp[0]" :cy="sp[1]" r="0.9" fill="#ffcf40" :style="{ animationDelay: `${i * 0.5}s` }" shape-rendering="auto" />
      <!-- Velas sobre la repisa -->
      <rect x="122" y="52" width="4" height="10" fill="#f0e6d0" />
      <polygon points="124,46 126,51 122,51" fill="#ffcf40" class="ill-fire" shape-rendering="auto" />
      <rect x="190" y="52" width="4" height="10" fill="#f0e6d0" />
      <polygon points="192,46 194,51 190,51" fill="#ffcf40" class="ill-fire" shape-rendering="auto" />
    </g>

    <!-- Calcetín colgado (desaparece cuando coges lo de dentro) -->
    <g v-if="check({ notItems: ['manopla'] })" :class="['obj', 'obj-swing', { 'obj--on': active === 'stocking' }]">
      <rect x="211" y="66" width="2" height="8" fill="#9aa2ae" />
      <rect x="206" y="72" width="14" height="6" fill="#f4f4f4" />
      <polygon points="207,78 219,78 219,98 226,98 226,106 207,106" fill="#c8202f" />
      <polygon points="207,78 211,78 211,106 207,106" fill="#a81a27" />
      <rect x="210" y="84" width="6" height="6" fill="#1f8a3a" />
      <rect x="219" y="100" width="7" height="6" fill="#f4f4f4" />
      <!-- Algo abulta dentro… -->
      <polygon points="214,74 218,68 222,74" fill="#f4f4f4" class="ill-peek" />
    </g>
    <rect v-else x="211" y="66" width="2" height="8" fill="#9aa2ae" />

    <!-- Regalo: cerrado con lazo, o abierto y vacío -->
    <g v-if="check({ notItems: ['p20'] })" :class="['obj', 'obj-hop', { 'obj--on': active === 'gift' }]">
      <rect x="244" y="112" width="44" height="28" fill="#c0283a" />
      <rect x="244" y="112" width="6" height="28" fill="#a81f30" />
      <rect x="240" y="104" width="52" height="10" fill="#d93848" />
      <rect x="240" y="104" width="52" height="2" fill="#f06070" />
      <rect x="262" y="104" width="8" height="36" fill="#ffcf40" />
      <polygon points="266,104 252,94 256,104" fill="#ffcf40" shape-rendering="auto" />
      <polygon points="266,104 280,94 276,104" fill="#ffcf40" shape-rendering="auto" />
      <circle cx="266" cy="103" r="2.5" fill="#e0a820" shape-rendering="auto" />
      <!-- Etiqueta colgando -->
      <path d="M276 118 l8 6" stroke="#f4f4f4" stroke-width="1" shape-rendering="auto" />
      <rect x="280" y="122" width="14" height="9" fill="#f4f0d8" transform="rotate(12 287 126)" shape-rendering="auto" />
      <text x="281" y="130" class="ill-tag" style="fill:#5a1a24; font-size: 6px" transform="rotate(12 287 126)">1/3</text>
    </g>
    <g v-else :class="['obj', 'obj-hop', { 'obj--on': active === 'giftOpen' }]">
      <rect x="244" y="112" width="44" height="28" fill="#c0283a" />
      <rect x="248" y="112" width="36" height="6" fill="#5a0d16" />
      <polygon points="292,130 316,122 318,132 294,140" fill="#d93848" shape-rendering="auto" />
      <path d="M236 138 q6 -8 12 0 q6 -8 12 0 M296 142 q5 -6 10 0" stroke="#ffcf40" stroke-width="2" fill="none" shape-rendering="auto" />
      <rect v-for="(c, i) in [[250,108],[262,104],[276,108],[286,102]]" :key="'pp' + i" :x="c[0]" :y="c[1]" width="3" height="3" :fill="['#ffcf40', '#4cc3ff', '#2fe06a', '#ff4b55'][i]" />
    </g>

    <ExitSign :on="active === 'exit'" />
  </svg>
</template>
