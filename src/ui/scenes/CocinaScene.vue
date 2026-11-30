<!-- /COCINA: bandeja de galletas, cajón y horno con la pieza «7» -->
<script setup lang="ts">
import type { Condition } from "../../runner/TerminalStoryRunner";
import { GARLAND } from "./SceneBits";
import ExitSign from "./ExitSign.vue";
defineProps<{ check: (c?: Condition) => boolean }>();

// Galletas con forma de disquete
const COOKIES = [
  [28, 82], [40, 80], [52, 82], [64, 80],
  [34, 74], [48, 72], [60, 74],
].map(([x, y]) => ({ x: x!, y: y! }));
</script>

<template>
  <svg viewBox="0 0 320 180" class="ill" shape-rendering="crispEdges" role="img"
    aria-label="Cocina: bandeja de galletas, un cajón y un horno encendido con algo brillando dentro">
    <!-- Azulejos -->
    <rect width="320" height="140" fill="#cfe0dc" />
    <rect v-for="i in 20" :key="'v' + i" :x="(i - 1) * 16" y="0" width="1" height="140" fill="#9fb6b3" />
    <rect v-for="i in 9" :key="'h' + i" x="0" :y="(i - 1) * 16" width="320" height="1" fill="#9fb6b3" />
    <rect width="320" height="10" fill="#8aa29e" />
    <path d="M0 10 Q 40 22 80 10 T 160 10 T 240 10 T 320 10" stroke="#1f5a32" stroke-width="3" fill="none" shape-rendering="auto" />
    <circle v-for="(b, i) in GARLAND" :key="'g' + i" class="ill-light" :cx="b.x" :cy="b.y - 2" r="2.5" :fill="b.c" :style="{ animationDelay: b.d }" shape-rendering="auto" />

    <!-- Suelo a cuadros -->
    <rect y="140" width="320" height="40" fill="#e8e2d0" />
    <rect v-for="i in 20" :key="'f' + i" :x="(i - 1) * 16 + ((i % 2) * 0)" y="140" width="8" height="40" fill="#bdb6a2" />

    <!-- Encimera y muebles -->
    <rect x="0" y="92" width="200" height="8" fill="#6b4a32" />
    <rect x="0" y="100" width="200" height="40" fill="#8a5a3a" />
    <rect x="8" y="106" width="60" height="30" fill="#7a4e32" />
    <rect x="164" y="106" width="32" height="30" fill="#7a4e32" />
    <!-- Cajón -->
    <rect x="96" y="104" width="64" height="20" fill="#a8704a" />
    <rect x="96" y="104" width="64" height="3" fill="#c08a5c" />
    <rect x="120" y="112" width="16" height="4" fill="#d8cfb4" />
    <rect x="96" y="126" width="64" height="12" fill="#7a4e32" />

    <!-- Bandeja de galletas -->
    <rect x="20" y="88" width="56" height="4" fill="#c9ccd4" />
    <g v-for="(c, i) in COOKIES" :key="'c' + i">
      <rect :x="c.x" :y="c.y" width="10" height="7" fill="#b57a3a" />
      <rect :x="c.x + 2" :y="c.y" width="6" height="2" fill="#e0c08a" />
      <rect :x="c.x + 3" :y="c.y + 4" width="4" height="3" fill="#7a4a1e" />
    </g>

    <!-- Horno -->
    <g>
      <rect x="214" y="54" width="88" height="86" fill="#d0d0d6" />
      <rect x="214" y="54" width="88" height="14" fill="#3a3a44" />
      <circle v-for="(k, i) in [228, 244, 260, 276]" :key="'k' + i" :cx="k" cy="61" r="3" fill="#c9ccd4" shape-rendering="auto" />
      <rect x="290" y="58" width="8" height="6" fill="#ff4b55" class="ill-light" />
      <rect x="226" y="74" width="64" height="3" fill="#8a8a94" />
      <rect x="226" y="82" width="64" height="42" fill="#2a1208" />
      <rect x="228" y="84" width="60" height="38" class="ill-oven" fill="#ff8a2a" />
      <!-- La pieza «7», brillando dentro -->
      <g v-if="check({ notItems: ['p7'] })">
        <rect x="250" y="96" width="16" height="18" fill="#ffe680" class="ill-glow" />
        <text x="258" y="111" class="ill-piece" text-anchor="middle">7</text>
      </g>
      <rect x="226" y="128" width="64" height="8" fill="#b8b8c0" />
      <text x="258" y="80" class="ill-tag" text-anchor="middle" fill="#3a3a44" style="fill: #3a3a44">250 ºC</text>
    </g>

    <ExitSign />
  </svg>
</template>
