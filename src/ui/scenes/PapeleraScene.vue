<!-- /PAPELERA: el gato sobre la papelera y el ordenador de archivos borrados -->
<script setup lang="ts">
import type { Condition } from "../../runner/TerminalStoryRunner";
import { GARLAND, PLANKS } from "./SceneBits";
import ExitSign from "./ExitSign.vue";
defineProps<{ check: (c?: Condition) => boolean }>();

// Papeles pegados en la pared (posición y giro)
const NOTES = [
  { x: 120, y: 30, r: -6 },
  { x: 150, y: 44, r: 8 },
  { x: 100, y: 58, r: 4 },
  { x: 176, y: 26, r: -10 },
];
</script>

<template>
  <svg viewBox="0 0 320 180" class="ill" shape-rendering="crispEdges" role="img"
    aria-label="Papelera: una papelera de reciclaje con un gato encima y un ordenador de archivos borrados">
    <!-- Pared oscura con papeles pegados -->
    <rect width="320" height="140" fill="#262c3a" />
    <rect v-for="(n, i) in NOTES" :key="'n' + i" :x="n.x" :y="n.y" width="18" height="14" fill="#e8e2c8" :transform="`rotate(${n.r} ${n.x + 9} ${n.y + 7})`" shape-rendering="auto" />
    <rect width="320" height="10" fill="#1c2130" />
    <path d="M0 10 Q 40 22 80 10 T 160 10 T 240 10 T 320 10" stroke="#1f5a32" stroke-width="3" fill="none" shape-rendering="auto" />
    <circle v-for="(b, i) in GARLAND" :key="'g' + i" class="ill-light" :cx="b.x" :cy="b.y - 2" r="2.5" :fill="b.c" :style="{ animationDelay: b.d }" shape-rendering="auto" />

    <!-- Suelo -->
    <rect y="136" width="320" height="4" fill="#15181f" />
    <rect y="140" width="320" height="40" fill="#3a3a46" />
    <rect v-for="y in PLANKS" :key="'p' + y" x="0" :y="y" width="320" height="1" fill="#30303a" />
    <rect x="110" y="146" width="80" height="18" fill="#6a2a3a" />

    <!-- Papelera de reciclaje -->
    <polygon points="30,86 90,86 84,140 36,140" fill="#7a808c" shape-rendering="auto" />
    <rect v-for="x in [44, 54, 64, 74]" :key="'r' + x" :x="x" y="92" width="3" height="44" fill="#656b76" />
    <rect x="26" y="80" width="68" height="8" fill="#8f96a2" />
    <path d="M52 112 l8 -12 l8 12 z" stroke="#2fe06a" stroke-width="2" fill="none" shape-rendering="auto" />

    <!-- Gato sentado encima de la pieza «2» -->
    <g v-if="check({ notItems: ['p2'] })" shape-rendering="auto">
      <ellipse cx="60" cy="62" rx="16" ry="14" fill="#e08a3a" />
      <path d="M74 66 q14 -2 10 -18" stroke="#e08a3a" stroke-width="5" fill="none" class="ill-tail" />
      <circle cx="60" cy="42" r="11" fill="#e08a3a" />
      <polygon points="50,36 52,24 58,33" fill="#e08a3a" />
      <polygon points="70,36 68,24 62,33" fill="#e08a3a" />
      <rect x="54" y="40" width="3" height="3" fill="#1c2130" />
      <rect x="63" y="40" width="3" height="3" fill="#1c2130" />
      <polygon points="58,46 62,46 60,48" fill="#c0283a" />
      <path d="M46 46 h-8 M46 48 h-7 M74 46 h8 M74 48 h7" stroke="#f4f4f4" stroke-width="1" />
      <!-- La pieza «2», asomando entre las patas -->
      <rect x="51" y="68" width="18" height="12" fill="#ffe680" class="ill-glow" />
      <text x="60" y="78" class="ill-piece ill-piece--small" text-anchor="middle" style="font-size: 11px">2</text>
      <ellipse cx="50" cy="74" rx="4" ry="3" fill="#e08a3a" />
      <ellipse cx="70" cy="74" rx="4" ry="3" fill="#e08a3a" />
    </g>
    <!-- …o durmiendo en la alfombra -->
    <g v-else shape-rendering="auto">
      <ellipse cx="150" cy="152" rx="20" ry="9" fill="#e08a3a" />
      <circle cx="132" cy="148" r="8" fill="#e08a3a" />
      <polygon points="126,144 128,136 132,142" fill="#e08a3a" />
      <polygon points="138,144 136,136 132,142" fill="#e08a3a" />
      <path d="M129 148 h3 M134 148 h3" stroke="#1c2130" stroke-width="1.5" />
      <text x="160" y="136" class="ill-tag ill-zzz">z z</text>
    </g>

    <!-- Ordenador de archivos borrados -->
    <g>
      <rect x="200" y="110" width="104" height="6" fill="#6b4a32" />
      <rect x="206" y="116" width="4" height="20" fill="#4a3220" />
      <rect x="294" y="116" width="4" height="20" fill="#4a3220" />
      <rect x="216" y="56" width="76" height="52" fill="#d8cfb4" />
      <rect x="221" y="61" width="66" height="40" fill="#0c1c5a" />
      <text x="254" y="74" class="ill-screen ill-screen--blue" text-anchor="middle">ARCHIVOS</text>
      <text x="254" y="83" class="ill-screen ill-screen--blue" text-anchor="middle">BORRADOS</text>
      <g v-if="check({ vars: { restored: '1' } })">
        <rect x="244" y="86" width="20" height="12" fill="#ff4b55" />
        <text x="254" y="95" class="ill-tag ill-tag--light" text-anchor="middle">NO</text>
      </g>
      <text v-else x="254" y="95" class="ill-screen ill-screen--blue ill-blink" text-anchor="middle">_</text>
      <rect x="244" y="108" width="20" height="3" fill="#a89d80" />
    </g>

    <ExitSign />
  </svg>
</template>
