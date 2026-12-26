<!-- src/ui/scenes/MemePicture.vue -->
<!--
  Memes originales en pixel art, animados en bucle como un GIF: dibujo con
  una frase arriba y otra abajo. Lienzo de 160 × 96 (deja libres las franjas
  y < 17 e y > 80 para el texto). «arg» solo lo usan el sello y el diploma.
-->
<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ name: string; arg?: string }>();

// [frase de arriba, frase de abajo]
const CAPTIONS: Record<string, [string, string]> = {
  fine: ["Todo bajo control", "(no mires detrás)"],
  phone: ["Su llamada es muy importante", "(no)"],
  snail: ["Tu trámite", "A toda velocidad"],
  cunado: ["Eso te lo hacía yo", "Por la mitad"],
  abuela: ["Come algo", "Que te vas a quedar en nada"],
  dance: ["Cuando suena la del año pasado", "Y te la sabes"],
  sweater: ["¡Me encanta!", "(ayuda)"],
  window: ["Vuelvo en 5 minutos", "O no"],
  courier: ["Hemos pasado", "No había nadie"],
  cat: ["Esta bola", "Sobraba"],
  clock: ["Eran los cuartos", "Y tú ya sin uvas"],
  deal: ["ITV: aprobada", "Con estilo"],
  santa: ["Solo un momento", "Desde el 24"],
};
const caption = computed(() => CAPTIONS[props.name]);
// Ancho fijo según las letras: aunque cambie la fuente, la frase nunca se sale
const capWidth = (s: string) => Math.min(152, s.length * 5.2);

const FLAMES = [4, 20, 36, 108, 124, 140].map((x, i) => ({
  p: `${x},80 ${x + 3},${48 + (i % 3) * 6} ${x + 7},60 ${x + 10},${38 + (i % 2) * 8} ${x + 13},62 ${x + 17},${50 + (i % 2) * 5} ${x + 18},80`,
  c: ["#ff4b55", "#ff8a2a", "#ffcf40"][i % 3],
  d: `${i * 0.11}s`,
}));
const NOTES = [
  { x: 26, y: 62, d: "0s", t: "♪" }, { x: 122, y: 58, d: "0.5s", t: "♫" },
  { x: 38, y: 40, d: "0.9s", t: "♫" }, { x: 134, y: 38, d: "1.3s", t: "♪" },
];
const CROQUETAS = Array.from({ length: 9 }, (_, i) => ({
  x: 98 + (i % 3) * 13 + (Math.floor(i / 3) % 2) * 3,
  y: 64 - Math.floor(i / 3) * 7,
  d: `${0.2 + i * 0.28}s`,
}));
const DISCO = ["#ff4b55", "#4cc3ff", "#ffcf40", "#2fe06a", "#c86bff"].map((c, i) => ({
  c, p: `80,18 ${i * 34 - 6},80 ${i * 34 + 22},80`, d: `${i * 0.2}s`,
}));
const SWEATER_LIGHTS = [[62, 66], [70, 72], [80, 74], [90, 72], [98, 66]].map(([x, y], i) => ({
  x: x!, y: y!, c: ["#ff4b55", "#ffcf40", "#2fe06a"][i % 3], d: `${i * 0.15}s`,
}));
</script>

<template>
  <g>
    <!-- Monitor sonriente entre llamas -->
    <g v-if="name === 'fine'">
      <rect y="17" width="160" height="63" fill="#3a1410" />
      <polygon v-for="(f, i) in FLAMES" :key="i" :points="f.p" :fill="f.c" class="m-flame" :style="{ animationDelay: f.d }" />
      <rect x="56" y="34" width="48" height="36" fill="#e8dcc0" /><rect x="61" y="39" width="38" height="24" fill="#0b2a16" />
      <rect x="70" y="45" width="4" height="5" fill="#3dff7f" /><rect x="86" y="45" width="4" height="5" fill="#3dff7f" />
      <path d="M70 54 h3 v3 h14 v-3 h3" stroke="#3dff7f" stroke-width="2" fill="none" />
      <rect x="70" y="70" width="20" height="4" fill="#c9bfa0" /><rect x="50" y="74" width="60" height="6" fill="#6b3f1d" />
      <polygon points="60,34 92,34 104,20" fill="#c8202f" /><rect x="57" y="31" width="38" height="5" fill="#fff" /><rect x="101" y="17" width="6" height="6" fill="#fff" />
    </g>

    <!-- Teléfono bailón -->
    <g v-else-if="name === 'phone'">
      <rect y="17" width="160" height="63" fill="#1a2c4a" />
      <text v-for="(n, i) in NOTES" :key="i" :x="n.x" :y="n.y" class="m-t m-note" fill="#ffcf40" :style="{ animationDelay: n.d }">{{ n.t }}</text>
      <g class="m-wiggle">
        <path d="M54 74 V58 L64 46 H96 L106 58 V74 Z" fill="#c8202f" /><circle cx="80" cy="60" r="11" fill="#f4ead0" shape-rendering="auto" />
        <rect x="75" y="56" width="3" height="5" fill="#1c2130" /><rect x="83" y="56" width="3" height="5" fill="#1c2130" /><rect x="76" y="64" width="9" height="2" fill="#1c2130" />
        <g class="m-hop"><rect x="50" y="32" width="60" height="8" fill="#e8303f" /><rect x="46" y="32" width="16" height="14" fill="#e8303f" /><rect x="98" y="32" width="16" height="14" fill="#e8303f" /></g>
        <rect x="60" y="74" width="8" height="6" fill="#7a1018" /><rect x="92" y="74" width="8" height="6" fill="#7a1018" />
      </g>
    </g>

    <!-- Caracol administrativo -->
    <g v-else-if="name === 'snail'">
      <rect y="17" width="160" height="63" fill="#16324a" /><rect y="70" width="160" height="10" fill="#e8f4ff" />
      <rect x="20" y="22" width="120" height="9" fill="#0b1220" stroke="#3dff7f" /><rect x="22" y="24" width="115" height="5" fill="#3dff7f" class="m-blink" />
      <g class="m-snail">
        <path d="M44 70 V64 H82 V50 H92 V70 Z" fill="#e8c07a" /><rect x="82" y="42" width="2" height="9" fill="#e8c07a" /><rect x="89" y="42" width="2" height="9" fill="#e8c07a" />
        <rect x="81" y="40" width="4" height="4" fill="#fff" /><rect x="88" y="40" width="4" height="4" fill="#fff" /><rect x="83" y="41" width="2" height="2" fill="#000" /><rect x="90" y="41" width="2" height="2" fill="#000" />
        <circle cx="62" cy="54" r="14" fill="#a8562a" shape-rendering="auto" /><circle cx="62" cy="54" r="9" fill="#c97a42" shape-rendering="auto" /><circle cx="62" cy="54" r="4" fill="#a8562a" shape-rendering="auto" />
        <polygon points="52,42 72,42 78,32" fill="#c8202f" /><rect x="50" y="40" width="24" height="4" fill="#fff" />
      </g>
    </g>

    <!-- Cuñado con el dedo en alto -->
    <g v-else-if="name === 'cunado'">
      <rect y="17" width="160" height="63" fill="#4a2030" />
      <rect x="50" y="62" width="60" height="18" fill="#2f6fe0" /><rect x="74" y="62" width="12" height="18" fill="#f4f4f4" />
      <g class="m-nod">
        <rect x="62" y="34" width="36" height="30" fill="#e8b48a" /><rect x="58" y="44" width="4" height="9" fill="#e8b48a" /><rect x="98" y="44" width="4" height="9" fill="#e8b48a" />
        <rect x="68" y="42" width="8" height="2" fill="#3a2016" /><rect x="84" y="40" width="8" height="2" fill="#3a2016" class="m-brow" />
        <rect x="70" y="46" width="4" height="4" fill="#1c2130" /><rect x="86" y="46" width="4" height="4" fill="#1c2130" />
        <path d="M66 54 h28 v5 h-6 v-2 h-16 v2 h-6 Z" fill="#3a2016" /><rect x="76" y="59" width="8" height="2" fill="#8a2a2a" />
        <polygon points="62,34 94,34 108,22" fill="#c8202f" /><rect x="59" y="31" width="42" height="5" fill="#fff" /><rect x="105" y="19" width="6" height="6" fill="#fff" />
      </g>
      <g class="m-finger"><rect x="116" y="56" width="16" height="16" fill="#e8b48a" /><rect x="120" y="38" width="6" height="20" fill="#e8b48a" /><rect x="114" y="70" width="18" height="10" fill="#2f6fe0" /></g>
    </g>

    <!-- Abuela y la torre de croquetas -->
    <g v-else-if="name === 'abuela'">
      <rect y="17" width="160" height="63" fill="#5a4a2a" /><rect y="72" width="160" height="8" fill="#c8202f" />
      <rect x="22" y="56" width="44" height="18" fill="#6a4a8a" /><rect x="28" y="34" width="32" height="24" fill="#f0c8a0" />
      <rect x="26" y="26" width="36" height="10" fill="#d8d8e0" /><rect x="36" y="19" width="16" height="9" fill="#d8d8e0" /><rect x="24" y="32" width="5" height="14" fill="#d8d8e0" /><rect x="59" y="32" width="5" height="14" fill="#d8d8e0" />
      <rect x="31" y="41" width="10" height="8" fill="none" stroke="#1c2130" /><rect x="46" y="41" width="10" height="8" fill="none" stroke="#1c2130" /><rect x="41" y="44" width="5" height="1" fill="#1c2130" />
      <rect x="35" y="44" width="3" height="3" fill="#1c2130" /><rect x="50" y="44" width="3" height="3" fill="#1c2130" /><path d="M36 52 v2 h15 v-2" stroke="#a83a3a" stroke-width="2" fill="none" />
      <g class="m-serve"><rect x="60" y="58" width="24" height="6" fill="#6a4a8a" /><rect x="82" y="57" width="8" height="8" fill="#f0c8a0" /></g>
      <rect x="90" y="70" width="52" height="4" fill="#fff" />
      <rect v-for="(c, i) in CROQUETAS" :key="i" :x="c.x" :y="c.y" width="11" height="6" rx="3" fill="#d08a3a" stroke="#8a5218" stroke-width="0.8" class="m-drop" :style="{ animationDelay: c.d }" shape-rendering="auto" />
    </g>

    <!-- Turrón en la discoteca -->
    <g v-else-if="name === 'dance'">
      <rect y="17" width="160" height="63" fill="#1c1030" />
      <polygon v-for="(l, i) in DISCO" :key="i" :points="l.p" :fill="l.c" class="m-disco" :style="{ animationDelay: l.d }" />
      <circle cx="80" cy="22" r="6" fill="#d8e4f0" shape-rendering="auto" />
      <g class="m-dance">
        <rect x="62" y="34" width="36" height="32" fill="#e8c890" /><rect x="66" y="37" width="6" height="4" fill="#b57a3a" /><rect x="86" y="58" width="7" height="4" fill="#b57a3a" /><rect x="88" y="37" width="5" height="4" fill="#b57a3a" /><rect x="65" y="59" width="5" height="4" fill="#b57a3a" />
        <rect x="68" y="44" width="10" height="5" fill="#1c2130" /><rect x="82" y="44" width="10" height="5" fill="#1c2130" /><rect x="78" y="45" width="4" height="1" fill="#1c2130" />
        <path d="M73 54 v3 h14 v-3" stroke="#7a3a10" stroke-width="2" fill="none" />
        <path d="M62 46 L48 34 M98 46 L112 56" stroke="#e8c890" stroke-width="4" /><path d="M70 66 L64 78 M90 66 L96 78" stroke="#e8c890" stroke-width="4" />
      </g>
    </g>

    <!-- El jersey del reno -->
    <g v-else-if="name === 'sweater'">
      <rect y="17" width="160" height="63" fill="#24483a" />
      <rect x="64" y="20" width="32" height="32" fill="#e8b48a" /><rect x="62" y="17" width="36" height="8" fill="#5a3418" />
      <rect x="70" y="31" width="6" height="6" fill="#fff" /><rect x="72" y="33" width="3" height="3" fill="#1c2130" />
      <g class="m-twitch"><rect x="84" y="31" width="6" height="6" fill="#fff" /><rect x="86" y="33" width="3" height="3" fill="#1c2130" /></g>
      <rect x="69" y="41" width="22" height="7" fill="#fff" stroke="#8a2a2a" /><path d="M74 41 v7 M80 41 v7 M86 41 v7" stroke="#b8b8c0" stroke-width="0.8" />
      <rect x="93" y="25" width="3" height="5" fill="#7ad0ff" class="m-sweat" />
      <path d="M44 80 V58 L62 51 H98 L116 58 V80 Z" fill="#c8202f" />
      <rect x="72" y="60" width="16" height="13" fill="#8a5218" /><path d="M72 60 l-5 -6 M88 60 l5 -6 M69 57 h-5 M91 57 h5" stroke="#5a3410" stroke-width="2" />
      <rect x="75" y="63" width="2" height="3" fill="#fff" /><rect x="83" y="63" width="2" height="3" fill="#fff" /><rect x="78" y="67" width="4" height="4" fill="#ff4b55" class="m-blink" />
      <circle v-for="(l, i) in SWEATER_LIGHTS" :key="i" :cx="l.x" :cy="l.y" r="2" :fill="l.c" class="m-blink" :style="{ animationDelay: l.d }" shape-rendering="auto" />
    </g>

    <!-- Ventanilla cerrada -->
    <g v-else-if="name === 'window'">
      <rect y="17" width="160" height="63" fill="#8a8470" /><rect x="34" y="20" width="92" height="50" fill="#4a4638" /><rect x="38" y="24" width="84" height="46" fill="#c8dce0" />
      <rect x="38" y="24" width="84" height="24" fill="#9a9480" /><path d="M38 28 h84 M38 33 h84 M38 38 h84 M38 43 h84" stroke="#7a7460" />
      <g class="m-swing"><path d="M66 30 L80 22 L94 30" stroke="#1c2130" fill="none" /><rect x="54" y="30" width="52" height="16" fill="#c8202f" stroke="#fff" /><text x="80" y="42" class="m-t" fill="#fff" text-anchor="middle">CERRADO</text></g>
      <rect x="28" y="70" width="104" height="10" fill="#6b3f1d" />
      <rect x="108" y="59" width="12" height="11" fill="#fff" /><path d="M120 62 h4 v5 h-4" stroke="#fff" stroke-width="2" fill="none" /><path d="M111 57 q3 -3 0 -6 M116 57 q3 -3 0 -6" stroke="#fff" fill="none" class="m-steam" shape-rendering="auto" />
      <rect x="46" y="66" width="24" height="4" fill="#fff" /><rect x="48" y="63" width="22" height="3" fill="#e8dcc0" /><rect x="45" y="60" width="24" height="3" fill="#fff" />
    </g>

    <!-- Furgoneta fugaz -->
    <g v-else-if="name === 'courier'">
      <rect y="17" width="160" height="63" fill="#2a4a6a" /><rect y="68" width="160" height="12" fill="#3a3a42" /><path d="M0 74 h160" stroke="#e8e8e8" stroke-dasharray="10 8" />
      <rect x="98" y="38" width="44" height="30" fill="#e8c890" /><polygon points="92,40 120,20 148,40" fill="#c8202f" /><rect x="112" y="48" width="14" height="20" fill="#6b3f1d" /><rect x="129" y="46" width="9" height="9" fill="#ffe680" />
      <g><rect x="130" y="48" width="7" height="7" fill="#e8b48a" /><rect x="131" y="50" width="1" height="2" fill="#000" /><rect x="135" y="50" width="1" height="2" fill="#000" /><rect x="132" y="53" width="3" height="2" fill="#7a2020" /></g>
      <rect x="82" y="52" width="10" height="7" fill="#fff" class="m-paper" />
      <g class="m-van"><rect x="0" y="46" width="40" height="24" fill="#ffcf40" /><path d="M40 52 h10 l8 10 v8 h-18 Z" fill="#ffcf40" /><path d="M42 54 h7 l5 7 h-12 Z" fill="#b8e0ff" /><text x="20" y="61" class="m-t m-t--s" fill="#7a2020" text-anchor="middle">¡YA VOY!</text><circle cx="12" cy="71" r="5" fill="#111" shape-rendering="auto" /><circle cx="46" cy="71" r="5" fill="#111" shape-rendering="auto" /><path d="M-6 50 h-16 M-6 58 h-24 M-6 66 h-14" stroke="#fff" stroke-width="2" /></g>
    </g>

    <!-- Gato y bola -->
    <g v-else-if="name === 'cat'">
      <rect y="17" width="160" height="63" fill="#3a2a4a" /><rect x="0" y="62" width="104" height="6" fill="#8a5a30" /><rect x="10" y="68" width="8" height="12" fill="#6b4020" /><rect x="86" y="68" width="8" height="12" fill="#6b4020" />
      <path d="M26 62 q-14 -4 -8 -20" stroke="#e08a3a" stroke-width="5" fill="none" class="m-tail" shape-rendering="auto" />
      <rect x="28" y="40" width="34" height="22" fill="#e08a3a" /><rect x="38" y="24" width="28" height="22" fill="#e08a3a" /><polygon points="38,26 38,17 47,24" fill="#e08a3a" /><polygon points="66,26 66,17 57,24" fill="#e08a3a" />
      <rect x="43" y="32" width="6" height="4" fill="#d8ff6a" /><rect x="55" y="32" width="6" height="4" fill="#d8ff6a" /><rect x="45" y="32" width="2" height="4" fill="#000" /><rect x="57" y="32" width="2" height="4" fill="#000" /><rect x="42" y="30" width="20" height="2" fill="#b56a22" /><rect x="51" y="38" width="3" height="2" fill="#c0283a" />
      <rect x="58" y="54" width="22" height="6" fill="#f0a050" class="m-paw" />
      <g class="m-ball"><circle cx="90" cy="55" r="7" fill="#ff4b55" shape-rendering="auto" /><rect x="88" y="45" width="4" height="4" fill="#ffcf40" /><rect x="86" y="51" width="3" height="3" fill="#ffc0c4" /></g>
      <text x="128" y="74" class="m-t m-crash" fill="#fff" text-anchor="middle">¡CRAS!</text>
    </g>

    <!-- Reno con gafas -->
    <g v-else-if="name === 'deal'">
      <rect y="17" width="160" height="63" fill="#1f5a4a" />
      <path d="M62 36 L50 20 M56 28 h-10 M98 36 L110 20 M104 28 h10" stroke="#c9a26a" stroke-width="4" />
      <rect x="46" y="38" width="14" height="8" fill="#7a4a20" /><rect x="100" y="38" width="14" height="8" fill="#7a4a20" />
      <rect x="60" y="32" width="40" height="34" fill="#9a6230" /><rect x="66" y="56" width="28" height="20" fill="#c08a50" />
      <rect x="67" y="43" width="7" height="6" fill="#fff" /><rect x="86" y="43" width="7" height="6" fill="#fff" /><rect x="70" y="45" width="3" height="3" fill="#000" /><rect x="87" y="45" width="3" height="3" fill="#000" />
      <circle cx="80" cy="60" r="6" fill="#ff2a3a" class="m-nose" shape-rendering="auto" /><rect x="74" y="70" width="14" height="2" fill="#5a3010" />
      <g class="m-glasses"><path d="M58 40 h44 v4 h-3 v5 h-3 v3 h-10 v-3 h-3 v-5 h-6 v5 h-3 v3 h-10 v-3 h-3 v-5 h-3 Z" fill="#000" /><path d="M66 43 h3 v3 h3 v3 h-3 v-3 h-3 Z M86 43 h3 v3 h3 v3 h-3 v-3 h-3 Z" fill="#fff" /></g>
    </g>

    <!-- Reloj de las campanadas y una uva con prisa (los cuartos) -->
    <g v-else-if="name === 'clock'">
      <rect y="17" width="160" height="63" fill="#141a3c" />
      <text v-for="(n, i) in NOTES" :key="i" :x="n.x" :y="n.y" class="m-t m-note" fill="#ffcf40" :style="{ animationDelay: n.d }">✦</text>
      <rect x="30" y="30" width="52" height="50" fill="#c9a878" /><polygon points="26,30 56,17 86,30" fill="#8a4a3a" /><path d="M30 76 h52" stroke="#a5845a" stroke-width="3" />
      <g shape-rendering="auto"><circle cx="56" cy="52" r="19" fill="#5a3a20" /><circle cx="56" cy="52" r="16" fill="#fff8e0" />
        <path d="M56 38 v3 M56 63 v3 M42 52 h3 M67 52 h3" stroke="#1c2130" stroke-width="2" />
        <path d="M56 52 V44" stroke="#1c2130" stroke-width="3" /><path d="M56 52 V39" stroke="#c0283a" stroke-width="1.6" class="m-hand" /><circle cx="56" cy="52" r="2" fill="#1c2130" /></g>
      <g class="m-wiggle"><ellipse cx="118" cy="58" rx="17" ry="18" fill="#9ad04a" shape-rendering="auto" /><rect x="116" y="33" width="4" height="8" fill="#6b3f1d" />
        <rect x="107" y="50" width="8" height="8" fill="#fff" /><rect x="121" y="50" width="8" height="8" fill="#fff" /><rect x="107" y="53" width="4" height="4" fill="#1c2130" /><rect x="121" y="53" width="4" height="4" fill="#1c2130" />
        <ellipse cx="118" cy="66" rx="5" ry="4" fill="#3a5a10" shape-rendering="auto" /></g>
      <rect x="136" y="42" width="3" height="5" fill="#7ad0ff" class="m-sweat" />
    </g>

    <!-- Papá Noel atascado -->
    <g v-else-if="name === 'santa'">
      <rect y="17" width="160" height="63" fill="#101c3a" /><rect x="24" y="24" width="2" height="2" fill="#fff" /><rect x="130" y="30" width="2" height="2" fill="#fff" /><rect x="40" y="46" width="2" height="2" fill="#fff" /><rect x="118" y="50" width="2" height="2" fill="#fff" />
      <g class="m-legs-a"><rect x="64" y="28" width="13" height="28" fill="#c8202f" /><rect x="63" y="26" width="15" height="5" fill="#fff" /><path d="M63 26 v-7 h-8 v-4 h20 v11 Z" fill="#1c1c1c" /></g>
      <g class="m-legs-b"><rect x="84" y="28" width="13" height="28" fill="#c8202f" /><rect x="83" y="26" width="15" height="5" fill="#fff" /><path d="M98 26 v-7 h8 v-4 h-20 v11 Z" fill="#1c1c1c" /></g>
      <rect x="60" y="48" width="42" height="10" fill="#c8202f" /><rect x="52" y="54" width="56" height="7" fill="#8a4a3a" /><rect x="56" y="61" width="48" height="19" fill="#a85a48" />
      <path d="M56 67 h48 M56 73 h48 M68 61 v6 M88 61 v6 M78 67 v6 M96 67 v6 M68 73 v7 M88 73 v7" stroke="#7a3a2e" /><path d="M0 80 L56 70 V80 Z M160 80 L104 70 V80 Z" fill="#e8f4ff" />
    </g>

    <!-- Sello de caucho -->
    <g v-else-if="name === 'stamp'">
      <rect width="160" height="96" fill="#4a3420" />
      <rect x="22" y="8" width="116" height="80" fill="#f4eedc" /><path d="M32 20 h60 M32 27 h92 M32 34 h84 M32 74 h40 M32 81 h28" stroke="#b8b09a" stroke-width="2" />
      <g class="m-mark"><g transform="rotate(-8 80 55)"><rect x="34" y="42" width="92" height="25" fill="none" stroke="#d02030" stroke-width="3" /><text x="80" y="61" class="m-t m-t--l" fill="#d02030" text-anchor="middle">{{ arg }}</text></g></g>
      <g class="m-stamp"><rect x="72" y="4" width="16" height="22" fill="#a85a28" /><rect x="66" y="-4" width="28" height="12" fill="#c87a40" /><rect x="48" y="26" width="64" height="12" fill="#7a3a18" /><rect x="50" y="38" width="60" height="5" fill="#d02030" /></g>
    </g>

    <!-- Diploma -->
    <g v-else-if="name === 'diploma'">
      <rect width="160" height="96" fill="#102818" />
      <rect x="8" y="6" width="144" height="84" fill="#c9a14a" /><rect x="12" y="10" width="136" height="76" fill="#f8f0d8" /><rect x="15" y="13" width="130" height="70" fill="none" stroke="#c9a14a" />
      <text x="80" y="26" class="m-t" fill="#7a5a10" text-anchor="middle">DIPLOMA FALSO</text><text x="80" y="37" class="m-t m-t--s" fill="#5a4a30" text-anchor="middle">Se nombra doctor o doctora en</text>
      <text x="80" y="52" class="m-t m-t--l m-pop" fill="#c0283a" text-anchor="middle">{{ arg }}</text>
      <path d="M28 72 q5 -9 9 0 t9 0 t9 -3 t8 3" stroke="#1c2a5a" fill="none" shape-rendering="auto" /><path d="M26 75 h42" stroke="#5a4a30" /><text x="47" y="81" class="m-t m-t--s" fill="#5a4a30" text-anchor="middle">NOCHEVIEJA-OS</text>
      <g class="m-seal"><polygon points="112,68 108,84 116,79 122,84 120,68" fill="#c0283a" /><circle cx="116" cy="66" r="10" fill="#e8303f" shape-rendering="auto" /><circle cx="116" cy="66" r="7" fill="#ffcf40" shape-rendering="auto" /><text x="116" y="70" class="m-t" fill="#7a3a00" text-anchor="middle">10</text></g>
    </g>

    <!-- Frases del meme -->
    <template v-if="caption">
      <rect width="160" height="17" fill="#000" /><rect y="80" width="160" height="16" fill="#000" />
      <text x="80" y="12" class="m-t m-cap" text-anchor="middle" :textLength="capWidth(caption[0])" lengthAdjust="spacingAndGlyphs">{{ caption[0].toUpperCase() }}</text>
      <text x="80" y="91" class="m-t m-cap m-cap--b" text-anchor="middle" :textLength="capWidth(caption[1])" lengthAdjust="spacingAndGlyphs">{{ caption[1].toUpperCase() }}</text>
    </template>
  </g>
</template>

<style scoped>
.m-t { font-family: "VT323", monospace; font-size: 11px; }
.m-t--s { font-size: 8px; }
.m-t--l { font-size: 16px; }
.m-cap { font-size: 13px; fill: #fff; }
.m-cap--b { fill: #ffcf40; animation: m-in 0.2s 0.9s both; }

/* Todo gira o escala sobre sí mismo salvo que se diga otra cosa */
[class^="m-"]:not(.m-t) { transform-box: fill-box; transform-origin: 50% 100%; }
.m-flame { animation: m-flame 0.3s steps(2, end) infinite alternate; }
.m-note { animation: m-note 1.8s ease-out infinite; }
.m-wiggle { animation: m-tilt 0.35s ease-in-out infinite alternate; }
.m-hop { animation: m-hop 0.35s ease-out infinite alternate; }
.m-blink { animation: m-blink 0.8s steps(1, end) infinite; }
.m-snail { animation: m-snail 7s linear infinite; }
.m-nod { animation: m-hop 0.6s ease-in-out infinite alternate; }
.m-brow { animation: m-hop 0.5s steps(2) infinite alternate; }
.m-finger { animation: m-finger 0.3s ease-in-out infinite alternate; }
.m-serve { animation: m-serve 0.28s ease-in-out infinite alternate; }
.m-drop { animation: m-drop 0.25s ease-in both; }
.m-disco { opacity: 0.12; animation: m-disco 1s steps(2) infinite; }
.m-dance { animation: m-dance 0.8s steps(4, end) infinite; }
.m-twitch { animation: m-twitch 0.9s steps(1, end) infinite; }
.m-sweat { animation: m-sweat 1.6s ease-in infinite; }
.m-swing { transform-origin: 50% 0% !important; animation: m-tilt 1.2s ease-in-out infinite alternate; }
.m-steam { animation: m-note 1.8s ease-out infinite; }
.m-van { animation: m-van 2.2s linear infinite; }
.m-paper { animation: m-paper 2.2s ease-out infinite; }
.m-tail { animation: m-tilt 0.9s ease-in-out infinite alternate; }
.m-paw { animation: m-paw 3.2s ease-in infinite; }
.m-ball { animation: m-ball 3.2s ease-in infinite; }
.m-hand { animation: m-hand 2.4s steps(12, end) infinite; }
.m-crash { animation: m-crash 3.2s steps(1, end) infinite; }
.m-nose { animation: m-disco-nose 0.8s ease-in-out infinite alternate; }
.m-glasses { animation: m-glasses 1.6s linear both; }
.m-legs-a { animation: m-kick 0.35s ease-in-out infinite alternate; }
.m-legs-b { animation: m-kick 0.35s ease-in-out infinite alternate-reverse; }
.m-stamp { animation: m-stamp 1.3s ease-in both; }
.m-mark { animation: m-in 0.05s 0.52s both; }
.m-pop { transform-box: fill-box; transform-origin: 50% 50%; animation: m-pop 0.6s 0.4s cubic-bezier(0.2, 1.6, 0.4, 1) both; }
.m-seal { animation: m-pop 0.4s 1s ease-in both; }

@keyframes m-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes m-flame { to { transform: scaleY(0.8) skewX(5deg); } }
@keyframes m-note { from { opacity: 0; transform: translateY(4px); } 30% { opacity: 1; } to { opacity: 0; transform: translateY(-12px); } }
@keyframes m-tilt { from { transform: rotate(-5deg); } to { transform: rotate(5deg); } }
@keyframes m-hop { to { transform: translateY(-3px); } }
@keyframes m-blink { 50% { opacity: 0.3; } }
@keyframes m-snail { from { transform: translateX(-24px); } to { transform: translateX(24px); } }
@keyframes m-finger { from { transform: rotate(-9deg); } to { transform: rotate(9deg); } }
@keyframes m-serve { to { transform: translate(6px, -6px); } }
@keyframes m-drop { from { opacity: 0; transform: translateY(-26px); } to { opacity: 1; transform: none; } }
@keyframes m-disco { 50% { opacity: 0.6; } }
@keyframes m-dance { 0%, 100% { transform: translateX(-9px) rotate(-7deg); } 25% { transform: translateY(-5px); } 50% { transform: translateX(9px) rotate(7deg); } 75% { transform: translateY(-5px); } }
@keyframes m-twitch { 60% { transform: scaleY(0.3); } 70% { transform: none; } 80% { transform: scaleY(0.3); } 90% { transform: none; } }
@keyframes m-sweat { to { transform: translateY(22px); opacity: 0; } }
@keyframes m-van { from { transform: translateX(-75px); } 60%, to { transform: translateX(200px); } }
@keyframes m-paper { 0%, 30% { opacity: 0; transform: translateY(-14px); } 40% { opacity: 1; } 70%, to { opacity: 1; transform: translateY(10px) rotate(12deg); } }
@keyframes m-paw { 0%, 15% { transform: none; } 45%, 60% { transform: translateX(14px); } 80%, to { transform: none; } }
@keyframes m-ball { 0%, 15% { transform: none; } 45% { transform: translateX(16px); } 62%, to { transform: translate(24px, 34px); } }
@keyframes m-hand { to { transform: rotate(360deg); } }
@keyframes m-crash { 0% { opacity: 0; } 60%, to { opacity: 1; } }
@keyframes m-disco-nose { to { fill: #ff8a90; } }
@keyframes m-glasses { from { transform: translateY(-46px); } to { transform: none; } }
@keyframes m-kick { from { transform: rotate(-12deg); } to { transform: rotate(10deg); } }
@keyframes m-stamp { from { transform: translateY(-60px); } 38%, 50% { transform: translateY(22px); } to { transform: translateY(-70px); } }
@keyframes m-pop { from { opacity: 0; transform: scale(2.4); } to { opacity: 1; transform: none; } }

/* Sin animaciones: el sello se aparta para que se lea la marca */
@media (prefers-reduced-motion: reduce) {
  .m-stamp { display: none; }
}
</style>
