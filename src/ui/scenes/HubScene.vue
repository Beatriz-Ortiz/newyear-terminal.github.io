<!-- Directorio raíz: un pasillo con cuatro puertas y la terminal NAVIDAD-OS -->
<script setup lang="ts">
import type { Condition } from "../../runner/TerminalStoryRunner";
import { GARLAND, PLANKS } from "./SceneBits";
defineProps<{ check: (c?: Condition) => boolean; active?: string }>();

const DOORS = [
  { id: "salon", x: 16, label: "SALÓN", color: "#8a5230", dark: "#6e3f22", ribbon: "#c0283a" },
  { id: "cocina", x: 76, label: "COCINA", color: "#7a5a2e", dark: "#5e4420", ribbon: "#2f6fe0" },
  { id: "papelera", x: 200, label: "PAPELERA", color: "#5e4a3a", dark: "#47382b", ribbon: "#ffcf40" },
];
</script>

<template>
  <svg viewBox="0 0 320 180" class="ill" shape-rendering="crispEdges" role="img"
    aria-label="Directorio raíz: puertas del salón, la cocina, la papelera y la Navidad, y la terminal NAVIDAD-OS">
    <!-- Pared con paneles, techo y guirnalda -->
    <rect width="320" height="140" fill="#1d2840" />
    <rect v-for="i in 16" :key="'w' + i" :x="(i - 1) * 20" y="12" width="1" height="124" fill="#243250" />
    <rect y="100" width="320" height="2" fill="#2a3a5c" />
    <rect width="320" height="12" fill="#141c2f" />
    <!-- Lámparas de techo con su cono de luz -->
    <g v-for="lx in [104, 216]" :key="'lamp' + lx">
      <polygon :points="`${lx - 6},14 ${lx + 6},14 ${lx + 26},100 ${lx - 26},100`" fill="#ffe9a8" opacity="0.06" class="ill-lamp" shape-rendering="auto" />
      <rect :x="lx - 6" y="12" width="12" height="4" fill="#c9a14a" />
    </g>
    <path d="M0 12 Q 40 24 80 12 T 160 12 T 240 12 T 320 12" stroke="#1f5a32" stroke-width="3" fill="none" shape-rendering="auto" />
    <circle v-for="(b, i) in GARLAND" :key="'g' + i" class="ill-chase" :cx="b.x" :cy="b.y" r="2.5" :fill="b.c" :style="{ animationDelay: `${i * 0.12}s` }" shape-rendering="auto" />

    <!-- Suelo con alfombra de pasillo -->
    <rect y="136" width="320" height="4" fill="#2b1d14" />
    <rect y="140" width="320" height="40" fill="#4a3426" />
    <rect v-for="y in PLANKS" :key="'p' + y" x="0" :y="y" width="320" height="1" fill="#3b291e" />
    <polygon points="110,140 210,140 240,180 80,180" fill="#7a2030" shape-rendering="auto" />
    <polygon points="116,142 204,142 230,178 90,178" fill="none" stroke="#ffcf40" stroke-width="1" opacity="0.6" shape-rendering="auto" />

    <!-- Puertas de madera -->
    <g v-for="d in DOORS" :key="d.label" :class="['obj', 'obj-nudge', { 'obj--on': active === d.id }]">
      <rect :x="d.x - 4" y="40" width="52" height="96" fill="#2b1a10" />
      <rect :x="d.x" y="44" width="44" height="92" :fill="d.color" />
      <rect v-for="gx in [8, 20, 31]" :key="'grain' + gx" :x="d.x + gx" y="46" width="1" height="88" :fill="d.dark" opacity="0.5" />
      <rect :x="d.x + 5" y="50" width="34" height="34" :fill="d.dark" opacity="0.6" />
      <rect :x="d.x + 5" y="50" width="34" height="2" fill="#ffffff" opacity="0.12" />
      <rect :x="d.x + 5" y="90" width="34" height="40" :fill="d.dark" opacity="0.6" />
      <rect :x="d.x + 5" y="90" width="34" height="2" fill="#ffffff" opacity="0.12" />
      <circle :cx="d.x + 37" cy="94" r="2.5" fill="#ffcf40" shape-rendering="auto" />
      <circle :cx="d.x + 36" cy="93" r="0.8" fill="#fff6d8" shape-rendering="auto" />
      <!-- Corona con lazo -->
      <circle :cx="d.x + 22" cy="66" r="8" fill="none" stroke="#1f8a3a" stroke-width="4" shape-rendering="auto" />
      <circle v-for="(a, k) in [0, 1.6, 3.2, 4.8]" :key="'berry' + k" :cx="d.x + 22 + Math.cos(a) * 8" :cy="66 + Math.sin(a) * 8" r="1.3" fill="#ff4b55" shape-rendering="auto" />
      <polygon :points="`${d.x + 22},74 ${d.x + 16},80 ${d.x + 20},74 ${d.x + 24},74 ${d.x + 28},80`" :fill="d.ribbon" shape-rendering="auto" />
      <!-- Cartel -->
      <rect :x="d.x - 2" y="26" width="48" height="12" fill="#c9a14a" />
      <rect :x="d.x - 1" y="27" width="46" height="10" fill="#e0bc66" />
      <text :x="d.x + 22" y="35" class="ill-label" text-anchor="middle">{{ d.label }}</text>
      <!-- Luz bajo la puerta -->
      <rect :x="d.x + 2" y="135" width="40" height="2" fill="#ffe9a8" opacity="0.35" class="ill-lamp" />
    </g>

    <!-- Puerta de /NAVIDAD: metálica, con cadenas y candado -->
    <g :class="['obj', 'obj-rattle', { 'obj--on': active === 'door' }]">
      <rect x="256" y="40" width="52" height="96" fill="#20242c" />
      <rect x="260" y="44" width="44" height="92" fill="#5b6472" />
      <rect x="260" y="44" width="4" height="92" fill="#6f7888" />
      <rect v-for="y in [56, 76, 96, 116]" :key="'r' + y" x="260" :y="y" width="44" height="2" fill="#4a5260" />
      <circle v-for="(rv, k) in [[264, 48], [300, 48], [264, 132], [300, 132]]" :key="'rv' + k" :cx="rv[0]" :cy="rv[1]" r="1.2" fill="#9aa2ae" shape-rendering="auto" />
      <path d="M262 52 L302 128 M302 52 L262 128" stroke="#9aa2ae" stroke-width="3" stroke-dasharray="4 2" shape-rendering="auto" />
      <rect x="273" y="86" width="18" height="16" fill="#ffcf40" />
      <rect x="273" y="86" width="18" height="3" fill="#fff0a0" />
      <path d="M276 86 v-6 a6 6 0 0 1 12 0 v6" stroke="#c9a14a" stroke-width="3" fill="none" shape-rendering="auto" />
      <rect x="281" y="91" width="2" height="6" fill="#5a4410" />
      <rect x="258" y="26" width="48" height="12" fill="#ff4b55" class="ill-alarm" />
      <text x="282" y="35" class="ill-label ill-label--light" text-anchor="middle">NAVIDAD</text>
    </g>

    <!-- Terminal NAVIDAD-OS sobre una mesa -->
    <g :class="['obj', 'obj-bounce', { 'obj--on': active === 'terminal' }]">
      <ellipse cx="160" cy="96" rx="34" ry="22" fill="#3dff7f" opacity="0.07" class="ill-lamp" shape-rendering="auto" />
      <rect x="128" y="114" width="64" height="6" fill="#6b4a32" />
      <rect x="128" y="114" width="64" height="2" fill="#8a6244" />
      <rect x="132" y="120" width="4" height="16" fill="#4a3220" />
      <rect x="184" y="120" width="4" height="16" fill="#4a3220" />
      <rect x="140" y="78" width="40" height="34" fill="#d8cfb4" />
      <rect x="140" y="78" width="40" height="2" fill="#f0e8d0" />
      <rect x="144" y="82" width="32" height="24" fill="#05200f" />
      <text x="146" y="92" class="ill-screen">NAVIDAD</text>
      <text x="146" y="101" class="ill-screen ill-blink">C:\&gt;_</text>
      <rect x="174" y="108" width="3" height="2" fill="#4dff8a" class="ill-blink" />
      <rect x="152" y="112" width="16" height="3" fill="#a89d80" />
      <rect x="146" y="116" width="28" height="4" fill="#c9bea0" />
      <!-- Taza humeante -->
      <rect x="184" y="108" width="7" height="6" fill="#f4f4f4" />
      <path d="M186 106 q2 -3 0 -6 M189 106 q2 -3 0 -6" stroke="#ffffff" stroke-width="1" fill="none" opacity="0.6" class="ill-steam" shape-rendering="auto" />
    </g>
  </svg>
</template>
