<!-- Directorio raíz: un pasillo con cuatro puertas y la terminal NAVIDAD-OS -->
<script setup lang="ts">
import type { Condition } from "../../runner/TerminalStoryRunner";
import { GARLAND, PLANKS } from "./SceneBits";
defineProps<{ check: (c?: Condition) => boolean }>();

const DOORS = [
  { x: 16, label: "SALÓN", color: "#8a5230" },
  { x: 76, label: "COCINA", color: "#7a5a2e" },
  { x: 200, label: "PAPELERA", color: "#5e4a3a" },
];
</script>

<template>
  <svg viewBox="0 0 320 180" class="ill" shape-rendering="crispEdges" role="img"
    aria-label="Directorio raíz: puertas del salón, la cocina, la papelera y 2027, y la terminal NAVIDAD-OS">
    <!-- Pared, techo y guirnalda -->
    <rect width="320" height="140" fill="#1d2840" />
    <rect v-for="i in 16" :key="'w' + i" :x="(i - 1) * 20" y="12" width="1" height="124" fill="#243250" />
    <rect width="320" height="12" fill="#141c2f" />
    <path d="M0 12 Q 40 24 80 12 T 160 12 T 240 12 T 320 12" stroke="#1f5a32" stroke-width="3" fill="none" shape-rendering="auto" />
    <circle v-for="(b, i) in GARLAND" :key="'g' + i" class="ill-light" :cx="b.x" :cy="b.y" r="2.5" :fill="b.c" :style="{ animationDelay: b.d }" shape-rendering="auto" />

    <!-- Suelo -->
    <rect y="136" width="320" height="4" fill="#2b1d14" />
    <rect y="140" width="320" height="40" fill="#4a3426" />
    <rect v-for="y in PLANKS" :key="'p' + y" x="0" :y="y" width="320" height="1" fill="#3b291e" />

    <!-- Puertas de madera -->
    <g v-for="d in DOORS" :key="d.label">
      <rect :x="d.x - 4" y="40" width="52" height="96" fill="#2b1a10" />
      <rect :x="d.x" y="44" width="44" height="92" :fill="d.color" />
      <rect :x="d.x + 5" y="50" width="34" height="34" fill="#00000022" />
      <rect :x="d.x + 5" y="90" width="34" height="40" fill="#00000022" />
      <circle :cx="d.x + 37" cy="94" r="2.5" fill="#ffcf40" shape-rendering="auto" />
      <!-- Corona de Navidad -->
      <circle :cx="d.x + 22" cy="66" r="8" fill="none" stroke="#1f8a3a" stroke-width="4" shape-rendering="auto" />
      <rect :x="d.x + 19" y="72" width="6" height="4" fill="#c0283a" />
      <!-- Cartel -->
      <rect :x="d.x - 2" y="26" width="48" height="12" fill="#c9a14a" />
      <rect :x="d.x - 1" y="27" width="46" height="10" fill="#e0bc66" />
      <text :x="d.x + 22" y="35" class="ill-label" text-anchor="middle">{{ d.label }}</text>
    </g>

    <!-- Puerta de /2027: metálica, con cadenas y candado -->
    <g>
      <rect x="256" y="40" width="52" height="96" fill="#20242c" />
      <rect x="260" y="44" width="44" height="92" fill="#5b6472" />
      <rect v-for="y in [56, 76, 96, 116]" :key="'r' + y" x="260" :y="y" width="44" height="2" fill="#4a5260" />
      <path d="M262 52 L302 128 M302 52 L262 128" stroke="#9aa2ae" stroke-width="3" shape-rendering="auto" />
      <rect x="273" y="86" width="18" height="16" fill="#ffcf40" />
      <path d="M276 86 v-6 a6 6 0 0 1 12 0 v6" stroke="#ffcf40" stroke-width="3" fill="none" shape-rendering="auto" />
      <rect x="281" y="91" width="2" height="6" fill="#5a4410" />
      <rect x="258" y="26" width="48" height="12" fill="#ff4b55" />
      <text x="282" y="35" class="ill-label ill-label--light" text-anchor="middle">2027</text>
    </g>

    <!-- Terminal NAVIDAD-OS sobre una mesa -->
    <g>
      <rect x="128" y="114" width="64" height="6" fill="#6b4a32" />
      <rect x="132" y="120" width="4" height="16" fill="#4a3220" />
      <rect x="184" y="120" width="4" height="16" fill="#4a3220" />
      <rect x="140" y="78" width="40" height="34" fill="#d8cfb4" />
      <rect x="144" y="82" width="32" height="24" fill="#05200f" />
      <text x="146" y="92" class="ill-screen">NAVIDAD</text>
      <text x="146" y="101" class="ill-screen ill-blink">C:\&gt;_</text>
      <rect x="152" y="112" width="16" height="3" fill="#a89d80" />
      <rect x="146" y="116" width="28" height="4" fill="#c9bea0" />
    </g>
  </svg>
</template>
