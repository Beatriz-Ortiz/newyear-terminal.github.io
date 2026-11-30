<!-- /PAPELERA: el gato sobre la papelera y el ordenador de archivos borrados -->
<script setup lang="ts">
import type { Condition } from "../../runner/TerminalStoryRunner";
import { GARLAND, PLANKS } from "./SceneBits";
import ExitSign from "./ExitSign.vue";
defineProps<{ check: (c?: Condition) => boolean; active?: string }>();

// Papeles pegados en la pared (posición y giro)
const NOTES = [
  { x: 120, y: 30, r: -6 },
  { x: 150, y: 44, r: 8 },
  { x: 100, y: 58, r: 4 },
  { x: 176, y: 26, r: -10 },
];
// Bolas de papel por el suelo
const PAPERS = [
  { x: 104, y: 150 }, { x: 186, y: 158 }, { x: 96, y: 166 }, { x: 300, y: 152 },
];
</script>

<template>
  <svg viewBox="0 0 320 180" class="ill" shape-rendering="crispEdges" role="img"
    aria-label="Papelera: una papelera de reciclaje con un gato encima y un ordenador de archivos borrados">
    <!-- Pared oscura con papeles pegados -->
    <rect width="320" height="140" fill="#262c3a" />
    <rect v-for="i in 8" :key="'pl' + i" :x="(i - 1) * 40" y="10" width="1" height="126" fill="#2e3546" />
    <g v-for="(n, i) in NOTES" :key="'n' + i" :transform="`rotate(${n.r} ${n.x + 9} ${n.y + 7})`" shape-rendering="auto">
      <rect :x="n.x" :y="n.y" width="18" height="14" fill="#e8e2c8" />
      <rect :x="n.x + 6" :y="n.y - 2" width="6" height="3" fill="#ff4b55" />
      <rect :x="n.x + 3" :y="n.y + 5" width="12" height="1" fill="#9aa2ae" />
      <rect :x="n.x + 3" :y="n.y + 8" width="9" height="1" fill="#9aa2ae" />
    </g>
    <rect width="320" height="10" fill="#1c2130" />
    <path d="M0 10 Q 40 22 80 10 T 160 10 T 240 10 T 320 10" stroke="#1f5a32" stroke-width="3" fill="none" shape-rendering="auto" />
    <circle v-for="(b, i) in GARLAND" :key="'g' + i" class="ill-chase" :cx="b.x" :cy="b.y - 2" r="2.5" :fill="b.c" :style="{ animationDelay: `${i * 0.12}s` }" shape-rendering="auto" />
    <!-- Lámpara colgante -->
    <rect x="159" y="10" width="2" height="20" fill="#3a3a44" />
    <polygon points="150,30 170,30 166,38 154,38" fill="#c9a14a" shape-rendering="auto" />
    <polygon points="154,38 166,38 200,136 120,136" fill="#ffe9a8" opacity="0.06" class="ill-lamp" shape-rendering="auto" />

    <!-- Suelo, alfombra y papeles -->
    <rect y="136" width="320" height="4" fill="#15181f" />
    <rect y="140" width="320" height="40" fill="#3a3a46" />
    <rect v-for="y in PLANKS" :key="'p' + y" x="0" :y="y" width="320" height="1" fill="#30303a" />
    <rect x="110" y="146" width="80" height="18" fill="#6a2a3a" />
    <rect x="114" y="149" width="72" height="12" fill="none" stroke="#c9a14a" stroke-width="1" />
    <circle v-for="(pp, i) in PAPERS" :key="'pp' + i" :cx="pp.x" :cy="pp.y" r="3" fill="#e8e2c8" shape-rendering="auto" />

    <!-- Papelera de reciclaje con el gato encima (o el gato durmiendo) -->
    <g :class="['obj', 'obj-hop', { 'obj--on': active === 'cat' }]">
      <polygon points="30,86 90,86 84,140 36,140" fill="#7a808c" shape-rendering="auto" />
      <polygon points="30,86 40,86 44,140 36,140" fill="#8f96a2" shape-rendering="auto" />
      <rect v-for="x in [48, 58, 68, 78]" :key="'r' + x" :x="x" y="92" width="3" height="44" fill="#656b76" />
      <rect x="26" y="80" width="68" height="8" fill="#8f96a2" />
      <rect x="26" y="80" width="68" height="2" fill="#b0b8c4" />
      <path d="M52 112 l8 -12 l8 12 z" stroke="#2fe06a" stroke-width="2" fill="none" shape-rendering="auto" />

      <g v-if="check({ notItems: ['p2'] })" shape-rendering="auto">
        <ellipse cx="60" cy="62" rx="16" ry="14" fill="#e08a3a" />
        <path d="M52 56 q8 -4 16 0 M50 64 q10 -4 20 0" stroke="#c06a24" stroke-width="2" fill="none" />
        <path d="M74 66 q14 -2 10 -18" stroke="#e08a3a" stroke-width="5" fill="none" class="ill-tail" />
        <circle cx="60" cy="42" r="11" fill="#e08a3a" />
        <g class="ill-ears">
          <polygon points="50,36 52,24 58,33" fill="#e08a3a" />
          <polygon points="70,36 68,24 62,33" fill="#e08a3a" />
          <polygon points="52,33 53,27 56,32" fill="#ffb0a0" />
          <polygon points="68,33 67,27 64,32" fill="#ffb0a0" />
        </g>
        <g class="ill-blink-eyes">
          <rect x="54" y="39" width="3" height="4" fill="#1c2130" />
          <rect x="63" y="39" width="3" height="4" fill="#1c2130" />
          <rect x="55" y="39" width="1" height="1" fill="#ffffff" />
          <rect x="64" y="39" width="1" height="1" fill="#ffffff" />
        </g>
        <polygon points="58,46 62,46 60,48" fill="#c0283a" />
        <path d="M46 46 h-8 M46 48 h-7 M74 46 h8 M74 48 h7" stroke="#f4f4f4" stroke-width="1" />
        <!-- La pieza «2», asomando entre las patas -->
        <rect x="51" y="68" width="18" height="12" fill="#ffe680" class="ill-glow" />
        <text x="60" y="78" class="ill-piece ill-piece--small" text-anchor="middle" style="font-size: 11px">2</text>
        <ellipse cx="50" cy="74" rx="4" ry="3" fill="#e08a3a" />
        <ellipse cx="70" cy="74" rx="4" ry="3" fill="#e08a3a" />
      </g>
    </g>
    <g v-if="!check({ notItems: ['p2'] })" :class="['obj', 'obj-hop', { 'obj--on': active === 'catSleep' }]" shape-rendering="auto">
      <ellipse cx="150" cy="152" rx="20" ry="9" fill="#e08a3a" />
      <path d="M140 150 q10 -4 20 0" stroke="#c06a24" stroke-width="2" fill="none" />
      <circle cx="132" cy="148" r="8" fill="#e08a3a" />
      <polygon points="126,144 128,136 132,142" fill="#e08a3a" />
      <polygon points="138,144 136,136 132,142" fill="#e08a3a" />
      <path d="M129 148 h3 M134 148 h3" stroke="#1c2130" stroke-width="1.5" />
      <path d="M170 154 q8 4 4 -6" stroke="#e08a3a" stroke-width="4" fill="none" />
      <text x="160" y="136" class="ill-tag ill-zzz">z z</text>
    </g>

    <!-- Ordenador de archivos borrados -->
    <g :class="['obj', 'obj-bounce', { 'obj--on': active === 'files' }]">
      <rect x="200" y="110" width="104" height="6" fill="#6b4a32" />
      <rect x="200" y="110" width="104" height="2" fill="#8a6244" />
      <rect x="206" y="116" width="4" height="20" fill="#4a3220" />
      <rect x="294" y="116" width="4" height="20" fill="#4a3220" />
      <rect x="216" y="56" width="76" height="52" fill="#d8cfb4" />
      <rect x="216" y="56" width="76" height="2" fill="#f0e8d0" />
      <rect x="221" y="61" width="66" height="40" fill="#0c1c5a" />
      <rect v-for="y in [64, 70, 76, 82, 88, 94]" :key="'sl' + y" x="221" :y="y" width="66" height="1" fill="#16287a" />
      <text x="254" y="74" class="ill-screen ill-screen--blue" text-anchor="middle">ARCHIVOS</text>
      <text x="254" y="83" class="ill-screen ill-screen--blue" text-anchor="middle">BORRADOS</text>
      <g v-if="check({ vars: { restored: '1' } })">
        <rect x="244" y="86" width="20" height="12" fill="#ff4b55" class="ill-alarm" />
        <text x="254" y="95" class="ill-tag ill-tag--light" text-anchor="middle">NO</text>
      </g>
      <text v-else x="254" y="95" class="ill-screen ill-screen--blue ill-blink" text-anchor="middle">_</text>
      <rect x="244" y="108" width="20" height="3" fill="#a89d80" />
      <rect x="228" y="104" width="40" height="5" fill="#c9bea0" />
    </g>

    <ExitSign :on="active === 'exit'" />
  </svg>
</template>
