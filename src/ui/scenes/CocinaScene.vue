<!-- /COCINA: bandeja de galletas, cajón y horno con el espíritu navideño -->
<script setup lang="ts">
import type { Condition } from "../../runner/TerminalStoryRunner";
import { GARLAND } from "./SceneBits";
import ExitSign from "./ExitSign.vue";
defineProps<{ check: (c?: Condition) => boolean; active?: string }>();

// Galletas con forma de disquete
const COOKIES = [
  [28, 82], [40, 80], [52, 82], [64, 80],
  [34, 74], [48, 72], [60, 74],
].map(([x, y]) => ({ x: x!, y: y! }));
</script>

<template>
  <svg viewBox="0 0 320 180" class="ill" shape-rendering="crispEdges" role="img"
    aria-label="Cocina: bandeja de galletas, un cajón y un horno encendido con algo brillando dentro">
    <!-- Azulejos con cenefa -->
    <rect width="320" height="140" fill="#cfe0dc" />
    <rect v-for="i in 20" :key="'v' + i" :x="(i - 1) * 16" y="0" width="1" height="140" fill="#9fb6b3" />
    <rect v-for="i in 9" :key="'h' + i" x="0" :y="(i - 1) * 16" width="320" height="1" fill="#9fb6b3" />
    <rect y="48" width="320" height="6" fill="#c0283a" />
    <rect v-for="i in 20" :key="'cz' + i" :x="(i - 1) * 16 + 6" y="49" width="4" height="4" fill="#2f8a4a" />
    <rect width="320" height="10" fill="#8aa29e" />
    <path d="M0 10 Q 40 22 80 10 T 160 10 T 240 10 T 320 10" stroke="#1f5a32" stroke-width="3" fill="none" shape-rendering="auto" />
    <circle v-for="(b, i) in GARLAND" :key="'g' + i" class="ill-chase" :cx="b.x" :cy="b.y - 2" r="2.5" :fill="b.c" :style="{ animationDelay: `${i * 0.12}s` }" shape-rendering="auto" />

    <!-- Reloj de pared -->
    <g shape-rendering="auto">
      <circle cx="160" cy="30" r="11" fill="#f4f4f4" stroke="#3a3a44" stroke-width="2" />
      <line x1="160" y1="30" x2="160" y2="23" stroke="#3a3a44" stroke-width="1.5" class="ill-clock-m" />
      <line x1="160" y1="30" x2="165" y2="30" stroke="#c0283a" stroke-width="1.5" class="ill-clock-h" />
      <circle cx="160" cy="30" r="1.2" fill="#3a3a44" />
    </g>

    <!-- Suelo a cuadros y brillo del horno -->
    <rect y="140" width="320" height="40" fill="#e8e2d0" />
    <rect v-for="i in 20" :key="'f' + i" :x="(i - 1) * 16" y="140" width="8" height="40" fill="#bdb6a2" />
    <ellipse cx="258" cy="148" rx="46" ry="8" fill="#ff8a2a" opacity="0.18" class="ill-fireglow" shape-rendering="auto" />

    <!-- Encimera y muebles -->
    <rect x="0" y="92" width="200" height="8" fill="#6b4a32" />
    <rect x="0" y="92" width="200" height="2" fill="#8a6244" />
    <rect x="0" y="100" width="200" height="40" fill="#8a5a3a" />
    <rect x="8" y="106" width="60" height="30" fill="#7a4e32" />
    <rect x="34" y="118" width="8" height="2" fill="#d8cfb4" />
    <rect x="164" y="106" width="32" height="30" fill="#7a4e32" />
    <rect x="176" y="118" width="8" height="2" fill="#d8cfb4" />

    <!-- Cajón -->
    <g :class="['obj', 'obj-slide', { 'obj--on': active === 'drawer' }]">
      <rect x="96" y="104" width="64" height="20" fill="#a8704a" />
      <rect x="96" y="104" width="64" height="3" fill="#c08a5c" />
      <rect x="96" y="122" width="64" height="2" fill="#7a4e32" />
      <rect x="118" y="111" width="20" height="5" fill="#d8cfb4" />
      <rect x="118" y="111" width="20" height="1" fill="#ffffff" />
    </g>
    <rect x="96" y="126" width="64" height="12" fill="#7a4e32" />

    <!-- Bandeja de galletas -->
    <g :class="['obj', 'obj-hop', { 'obj--on': active === 'tray' }]">
      <rect x="18" y="88" width="60" height="4" fill="#c9ccd4" />
      <rect x="18" y="88" width="60" height="1" fill="#ffffff" />
      <g v-for="(c, i) in COOKIES" :key="'c' + i">
        <rect :x="c.x" :y="c.y" width="10" height="7" fill="#b57a3a" />
        <rect :x="c.x + 2" :y="c.y" width="6" height="2" fill="#7a4a1e" />
        <rect :x="c.x + 3" :y="c.y + 3" width="4" height="3" fill="#e0c08a" />
        <rect :x="c.x + 1" :y="c.y + 5" width="1" height="1" fill="#5a3010" />
      </g>
      <path d="M36 70 q2 -4 0 -8 M52 68 q2 -4 0 -8" stroke="#ffffff" stroke-width="1" fill="none" opacity="0.5" class="ill-steam" shape-rendering="auto" />
    </g>

    <!-- Horno -->
    <g :class="['obj', 'obj-rattle', { 'obj--on': active === 'oven' || active === 'ovenEmpty' }]">
      <rect x="214" y="54" width="88" height="86" fill="#d0d0d6" />
      <rect x="214" y="54" width="4" height="86" fill="#e8e8ee" />
      <rect x="298" y="54" width="4" height="86" fill="#a8a8b0" />
      <rect x="214" y="54" width="88" height="14" fill="#3a3a44" />
      <circle v-for="(k, i) in [228, 244, 260, 276]" :key="'k' + i" :cx="k" cy="61" r="3" fill="#c9ccd4" shape-rendering="auto" />
      <rect v-for="(k, i) in [228, 244, 260, 276]" :key="'kk' + i" :x="k - 0.5" y="58" width="1" height="3" fill="#3a3a44" />
      <rect x="290" y="58" width="8" height="6" fill="#ff4b55" class="ill-light" />
      <rect x="226" y="74" width="64" height="4" fill="#8a8a94" />
      <rect x="226" y="74" width="64" height="1" fill="#c9ccd4" />
      <rect x="226" y="82" width="64" height="42" fill="#2a1208" />
      <rect x="228" y="84" width="60" height="38" class="ill-oven" fill="#ff8a2a" />
      <rect x="232" y="116" width="52" height="2" fill="#5a2a10" />
      <rect x="228" y="84" width="14" height="38" fill="#ffffff" opacity="0.08" />
      <!-- El espíritu navideño, brillando dentro -->
      <g v-if="check({ notItems: ['p7'] })">
        <rect x="250" y="96" width="16" height="18" fill="#ffe680" class="ill-glow" />
        <text x="258" y="109" class="ill-piece ill-piece--emoji" text-anchor="middle">✨</text>
      </g>
      <g v-else>
        <rect x="246" y="108" width="6" height="5" fill="#2a1208" />
        <rect x="256" y="109" width="6" height="4" fill="#2a1208" />
      </g>
      <rect x="226" y="128" width="64" height="8" fill="#b8b8c0" />
      <text x="258" y="80" class="ill-tag" text-anchor="middle" style="fill: #3a3a44">250 ºC</text>
      <!-- Vapor -->
      <path d="M232 52 q3 -5 0 -10 q-3 -5 0 -10 M284 52 q3 -5 0 -10 q-3 -5 0 -10" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.5" class="ill-steam" shape-rendering="auto" />
    </g>

    <ExitSign :on="active === 'exit'" />
  </svg>
</template>
