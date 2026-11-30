<!-- /SALON: árbol, chimenea con calcetín y el regalo -->
<script setup lang="ts">
import type { Condition } from "../../runner/TerminalStoryRunner";
import { GARLAND, PLANKS } from "./SceneBits";
import ExitSign from "./ExitSign.vue";
defineProps<{ check: (c?: Condition) => boolean }>();

// Bolas del árbol: posición, color y retraso del parpadeo
const BALLS = [
  [56, 50, "#ff4b55"], [48, 62, "#ffcf40"], [64, 60, "#4cc3ff"],
  [42, 80, "#ff4b55"], [58, 76, "#ffcf40"], [72, 86, "#ff4b55"], [50, 88, "#4cc3ff"],
  [34, 104, "#ffcf40"], [50, 110, "#ff4b55"], [66, 102, "#ffcf40"], [80, 112, "#4cc3ff"], [42, 116, "#ff4b55"],
].map(([x, y, c], i) => ({ x: x as number, y: y as number, c: c as string, d: `${((i * 0.41) % 1.7).toFixed(2)}s` }));
</script>

<template>
  <svg viewBox="0 0 320 180" class="ill" shape-rendering="crispEdges" role="img"
    aria-label="Salón: árbol de Navidad, chimenea encendida con un calcetín colgado y un regalo">
    <!-- Papel pintado de rayas y guirnalda -->
    <rect width="320" height="140" fill="#6a1f2b" />
    <rect v-for="i in 16" :key="'s' + i" :x="(i - 1) * 20 + 6" y="0" width="8" height="136" fill="#5a1a24" />
    <rect width="320" height="10" fill="#4a1520" />
    <path d="M0 10 Q 40 22 80 10 T 160 10 T 240 10 T 320 10" stroke="#1f5a32" stroke-width="3" fill="none" shape-rendering="auto" />
    <circle v-for="(b, i) in GARLAND" :key="'g' + i" class="ill-light" :cx="b.x" :cy="b.y - 2" r="2.5" :fill="b.c" :style="{ animationDelay: b.d }" shape-rendering="auto" />

    <!-- Ventana con nieve -->
    <rect x="222" y="26" width="56" height="44" fill="#3a2016" />
    <rect x="226" y="30" width="48" height="36" fill="#0b1630" />
    <circle v-for="(s, i) in [[232,38],[246,48],[262,36],[268,56],[238,58],[254,62]]" :key="'n' + i" class="ill-snow" :cx="s[0]" :cy="s[1]" r="1.2" fill="#ffffff" :style="{ animationDelay: `${i * 0.5}s` }" shape-rendering="auto" />
    <rect x="249" y="30" width="2" height="36" fill="#3a2016" />
    <rect x="226" y="47" width="48" height="2" fill="#3a2016" />

    <!-- Suelo de madera -->
    <rect y="136" width="320" height="4" fill="#2b1d14" />
    <rect y="140" width="320" height="40" fill="#5b3a22" />
    <rect v-for="y in PLANKS" :key="'p' + y" x="0" :y="y" width="320" height="1" fill="#4a2f1b" />

    <!-- Árbol de Navidad -->
    <g shape-rendering="auto">
      <polygon points="56,26 59,33 66,33 60,37 63,44 56,40 49,44 52,37 46,33 53,33" fill="#ffcf40" class="ill-star" />
      <polygon points="56,40 36,70 76,70" fill="#1f8a3a" />
      <polygon points="56,56 28,96 84,96" fill="#1a7a33" />
      <polygon points="56,78 20,122 92,122" fill="#16692c" />
      <path d="M40 66 Q56 74 72 64 M34 92 Q56 100 78 90 M28 116 Q56 124 86 114" stroke="#ffcf40" stroke-width="1.5" fill="none" />
      <circle v-for="(b, i) in BALLS" :key="'b' + i" class="ill-light" :cx="b.x" :cy="b.y" r="3" :fill="b.c" :style="{ animationDelay: b.d }" />
    </g>
    <rect x="50" y="122" width="12" height="8" fill="#6b3f1d" />
    <rect x="42" y="128" width="28" height="12" fill="#c0283a" />
    <rect x="42" y="128" width="28" height="3" fill="#e0475a" />

    <!-- Chimenea de ladrillo con fuego -->
    <g>
      <rect x="118" y="74" width="80" height="66" fill="#8a3b2a" />
      <rect v-for="(r, i) in [80, 88, 96, 104, 112, 120, 128]" :key="'l' + i" x="118" :y="r" width="80" height="1" fill="#6e2d20" />
      <rect v-for="(b, i) in [[130,74],[150,82],[170,74],[186,82],[126,90],[178,98],[140,106],[190,114],[124,122],[166,130]]" :key="'k' + i" :x="b[0]" :y="b[1]" width="1" height="6" fill="#6e2d20" />
      <rect x="112" y="62" width="92" height="12" fill="#4a2c1a" />
      <rect x="112" y="62" width="92" height="3" fill="#6b4228" />
      <rect x="136" y="96" width="44" height="44" fill="#120806" />
      <rect x="142" y="132" width="32" height="5" fill="#5a3418" />
      <g class="ill-fire" shape-rendering="auto">
        <polygon points="144,132 150,110 156,124 160,104 166,124 170,112 174,132" fill="#ff7a1a" />
        <polygon points="150,132 155,118 159,128 163,116 168,132" fill="#ffcf40" />
      </g>
      <!-- Velas sobre la repisa -->
      <rect x="122" y="52" width="4" height="10" fill="#f0e6d0" />
      <polygon points="124,46 126,51 122,51" fill="#ffcf40" class="ill-fire" shape-rendering="auto" />
      <rect x="190" y="52" width="4" height="10" fill="#f0e6d0" />
      <polygon points="192,46 194,51 190,51" fill="#ffcf40" class="ill-fire" shape-rendering="auto" />
    </g>

    <!-- Calcetín colgado (desaparece cuando coges lo de dentro) -->
    <g v-if="check({ notItems: ['manopla'] })">
      <rect x="211" y="66" width="2" height="8" fill="#9aa2ae" />
      <rect x="206" y="72" width="14" height="6" fill="#f4f4f4" />
      <polygon points="207,78 219,78 219,98 226,98 226,106 207,106" fill="#c8202f" />
      <rect x="210" y="84" width="6" height="6" fill="#1f8a3a" />
    </g>
    <rect v-else x="211" y="66" width="2" height="8" fill="#9aa2ae" />

    <!-- Regalo: cerrado con lazo, o abierto y vacío -->
    <g v-if="check({ notItems: ['p20'] })">
      <rect x="244" y="112" width="44" height="28" fill="#c0283a" />
      <rect x="240" y="104" width="52" height="10" fill="#d93848" />
      <rect x="262" y="104" width="8" height="36" fill="#ffcf40" />
      <polygon points="266,104 252,94 256,104" fill="#ffcf40" shape-rendering="auto" />
      <polygon points="266,104 280,94 276,104" fill="#ffcf40" shape-rendering="auto" />
      <text x="248" y="132" class="ill-tag">1/3</text>
    </g>
    <g v-else>
      <rect x="244" y="112" width="44" height="28" fill="#c0283a" />
      <rect x="248" y="112" width="36" height="6" fill="#5a0d16" />
      <polygon points="292,130 316,122 318,132 294,140" fill="#d93848" shape-rendering="auto" />
      <path d="M236 138 q6 -8 12 0 q6 -8 12 0" stroke="#ffcf40" stroke-width="2" fill="none" shape-rendering="auto" />
    </g>

    <ExitSign />
  </svg>
</template>
