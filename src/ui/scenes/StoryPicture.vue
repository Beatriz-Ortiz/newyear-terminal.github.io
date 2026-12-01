<!-- src/ui/scenes/StoryPicture.vue -->
<!--
  Ilustraciones en pixel art (animadas con CSS) que aparecen en la
  conversación: el bug, el regalo, el horno, el gato, el candado, etc.
  Lienzo de 160 × 96. «name» elige el dibujo y «arg» es un dato opcional
  (p. ej. el nombre de la carpeta).
-->
<script setup lang="ts">
defineProps<{ name: string; arg?: string }>();

const TREE_BALLS = [
  [80, 30, "#ff4b55"], [72, 40, "#ffcf40"], [88, 40, "#4cc3ff"], [66, 52, "#ff4b55"],
  [80, 50, "#ffcf40"], [94, 54, "#ff4b55"], [60, 66, "#4cc3ff"], [74, 64, "#ff4b55"],
  [88, 68, "#ffcf40"], [100, 66, "#4cc3ff"],
].map(([x, y, c], i) => ({ x: x as number, y: y as number, c: c as string, d: `${(i * 0.37) % 1.5}s` }));
// Confeti del regalo: sale del centro hacia fuera
const CONFETTI = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2;
  const r = 30 + ((i * 7) % 14);
  return {
    dx: `${Math.round(Math.cos(a) * r)}px`,
    dy: `${Math.round(Math.sin(a) * r * 0.8 - 10)}px`,
    c: ["#ffcf40", "#ff4b55", "#4cc3ff", "#2fe06a"][i % 4],
    d: `${1.5 + (i % 4) * 0.05}s`,
  };
});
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
// Destellos del candado: estrellas de 8 puntas ya calculadas
const STARS = [
  [48, 28], [112, 30], [44, 72], [116, 70],
].map(([x, y]) => {
  const cx = x!, cy = y!;
  return [
    [cx, cy - 5], [cx + 1.5, cy - 1.5], [cx + 5, cy], [cx + 1.5, cy + 1.5],
    [cx, cy + 5], [cx - 1.5, cy + 1.5], [cx - 5, cy], [cx - 1.5, cy - 1.5],
  ].map((q) => q.join(",")).join(" ");
});
// Migas de la galleta
const CRUMBS = [
  { x: 54, dx: "-6px", d: "0.5s" },
  { x: 57, dx: "4px", d: "0.8s" },
  { x: 55, dx: "-2px", d: "1.1s" },
];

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

    <!-- ======================= Nota de rescate de Noviembre ======================= -->
    <g v-if="name === 'note'">
      <g transform="rotate(-3 80 48)" class="pic-flutter">
        <rect x="22" y="10" width="116" height="76" fill="#f1ead2" />
        <rect x="70" y="6" width="20" height="8" fill="#c9c2a0" opacity="0.8" />
        <rect x="30" y="20" width="44" height="10" fill="#ff4b55" />
        <text x="32" y="28" class="pic-t" fill="#fff">SI QUIERES</text>
        <rect x="78" y="19" width="50" height="12" fill="#1f2b45" />
        <text x="80" y="29" class="pic-t pic-t--big" fill="#ffcf40">NAVIDAD,</text>
        <rect x="30" y="36" width="34" height="10" fill="#2fe06a" />
        <text x="32" y="44" class="pic-t" fill="#0b1220">BUSCA</text>
        <rect x="68" y="35" width="16" height="12" fill="#ffcf40" />
        <text x="71" y="45" class="pic-t pic-t--big" fill="#0b1220">3</text>
        <rect x="88" y="36" width="40" height="10" fill="#4cc3ff" />
        <text x="90" y="44" class="pic-t" fill="#0b1220">PIEZAS</text>
        <text x="30" y="62" class="pic-t" fill="#3a2a1a">No me iba a ir sin</text>
        <text x="30" y="71" class="pic-t" fill="#3a2a1a">un poco de drama.</text>
        <text x="74" y="82" class="pic-t pic-t--big" fill="#c0283a">— NOVIEMBRE</text>
      </g>
    </g>

    <!-- ======================= Carpeta que se abre ======================= -->
    <g v-else-if="name === 'folder'">
      <rect x="40" y="22" width="34" height="10" fill="#c99a32" />
      <rect x="40" y="28" width="80" height="54" fill="#c99a32" />
      <rect x="48" y="24" width="64" height="40" fill="#f4f4f4" class="pic-paper" />
      <rect x="52" y="30" width="40" height="2" fill="#9aa2ae" class="pic-paper" />
      <rect x="52" y="36" width="50" height="2" fill="#9aa2ae" class="pic-paper" />
      <g class="pic-flap">
        <rect x="40" y="34" width="80" height="48" fill="#e8b84a" />
        <text x="80" y="62" class="pic-t pic-t--big" fill="#5a3a10" text-anchor="middle">{{ arg }}</text>
      </g>
    </g>

    <!-- ======================= Árbol de Navidad ======================= -->
    <g v-else-if="name === 'tree'" shape-rendering="auto">
      <circle v-for="(s, i) in SPARKS" :key="'s' + i" class="pic-snow" :cx="s.x" :cy="s.y" r="1" fill="#fff" :style="{ animationDelay: s.d }" />
      <polygon v-if="arg !== 'sin-estrella'" points="80,8 83,15 90,15 84,19 87,26 80,22 73,26 76,19 70,15 77,15" fill="#ffcf40" class="pic-glow" />
      <polygon v-else points="80,8 83,15 90,15 84,19 87,26 80,22 73,26 76,19 70,15 77,15" fill="none" stroke="#ffcf40" stroke-width="1" stroke-dasharray="2 2" class="pic-blink" />
      <polygon points="80,22 64,44 96,44" fill="#1f8a3a" />
      <polygon points="80,34 56,62 104,62" fill="#1a7a33" />
      <polygon points="80,48 48,80 112,80" fill="#16692c" />
      <circle v-for="(b, i) in TREE_BALLS" :key="'b' + i" class="pic-twinkle" :cx="b.x" :cy="b.y" r="2.6" :fill="b.c" :style="{ animationDelay: b.d }" />
      <rect x="75" y="80" width="10" height="8" fill="#6b3f1d" />
      <rect x="36" y="78" width="16" height="12" fill="#c0283a" /><rect x="42" y="78" width="4" height="12" fill="#ffcf40" />
      <rect x="110" y="80" width="14" height="10" fill="#2f6fe0" /><rect x="115" y="80" width="4" height="10" fill="#f4f4f4" />
    </g>

    <!-- ======================= Bug que ataca ======================= -->
    <g v-else-if="name === 'bug-attack'">
      <rect x="0" y="80" width="160" height="16" fill="#1a2436" />
      <g class="pic-bug-attack">
        <g class="pic-bug">
          <ellipse cx="0" cy="0" rx="12" ry="9" fill="#2fe06a" shape-rendering="auto" />
          <rect x="-1" y="-9" width="2" height="18" fill="#0b6a2a" />
          <circle cx="-14" cy="-2" r="5" fill="#2fe06a" shape-rendering="auto" />
          <rect x="-17" y="-4" width="2" height="2" fill="#ff4b55" /><rect x="-13" y="-4" width="2" height="2" fill="#ff4b55" />
          <path class="pic-legs" d="M-6 8 l-4 6 M0 9 l0 6 M6 8 l4 6 M-6 -8 l-4 -6 M6 -8 l4 -6" stroke="#0b6a2a" stroke-width="2" shape-rendering="auto" />
          <path d="M-17 -6 l-4 -6 M-11 -6 l2 -6" stroke="#0b6a2a" stroke-width="2" shape-rendering="auto" />
          <ellipse cx="4" cy="-3" rx="5" ry="2" fill="#7affb0" opacity="0.6" shape-rendering="auto" />
        </g>
      </g>
      <text x="80" y="22" class="pic-t pic-t--huge pic-nam" fill="#ff4b55" text-anchor="middle">¡¡ÑAM!!</text>
    </g>

    <!-- ======================= Bug aplastado: se divide en tres ======================= -->
    <g v-else-if="name === 'bug-split'">
      <rect x="0" y="80" width="160" height="16" fill="#1a2436" />
      <ellipse cx="80" cy="78" rx="16" ry="3" fill="#0b6a2a" class="pic-squash" shape-rendering="auto" />
      <text x="80" y="40" class="pic-t pic-t--huge pic-plaf" fill="#ffcf40" text-anchor="middle">¡PLAF!</text>
      <g v-for="(dir, i) in ['l', 'c', 'r']" :key="dir" :class="['pic-mini', `pic-mini--${dir}`]" :style="{ animationDelay: `${0.6 + i * 0.1}s` }">
        <ellipse cx="80" cy="72" rx="6" ry="4.5" fill="#2fe06a" shape-rendering="auto" />
        <circle cx="73" cy="71" r="2.5" fill="#2fe06a" shape-rendering="auto" />
        <rect x="72" y="70" width="1" height="1" fill="#ff4b55" />
      </g>
    </g>

    <!-- ======================= Bug depurado: breakpoint ======================= -->
    <g v-else-if="name === 'bug-debug'">
      <rect x="0" y="80" width="160" height="16" fill="#1a2436" />
      <rect x="38" y="44" width="3" height="36" fill="#9aa2ae" />
      <polygon points="30,20 48,20 56,28 56,40 48,48 30,48 22,40 22,28" fill="#ff4b55" shape-rendering="auto" />
      <text x="39" y="37" class="pic-t" fill="#fff" text-anchor="middle">STOP</text>
      <g transform="translate(96 70)">
        <ellipse cx="0" cy="0" rx="12" ry="9" fill="#2fe06a" shape-rendering="auto" />
        <circle cx="-14" cy="-2" r="5" fill="#2fe06a" shape-rendering="auto" />
        <rect x="-18" y="-3" width="4" height="1" fill="#0b6a2a" /><rect x="-13" y="-3" width="4" height="1" fill="#0b6a2a" />
      </g>
      <text x="110" y="50" class="pic-t pic-zzz" fill="#b8d4ff">z</text>
      <text x="118" y="42" class="pic-t pic-zzz" fill="#b8d4ff" style="animation-delay: .4s">Z</text>
      <text x="126" y="32" class="pic-t pic-t--big pic-zzz" fill="#b8d4ff" style="animation-delay: .8s">Z</text>
      <text x="40" y="92" class="pic-t" fill="#ffcf40" text-anchor="middle">BREAKPOINT</text>
    </g>

    <!-- ======================= Regalo: tijeras, tapa y la estrella ======================= -->
    <g v-else-if="name === 'gift-open'">
      <rect x="56" y="52" width="48" height="34" fill="#c0283a" />
      <rect x="76" y="52" width="8" height="34" fill="#ffcf40" />
      <g class="pic-lid">
        <rect x="52" y="42" width="56" height="12" fill="#d93848" />
        <rect x="76" y="42" width="8" height="12" fill="#ffcf40" />
        <polygon points="80,42 66,32 70,42" fill="#ffcf40" shape-rendering="auto" />
        <polygon points="80,42 94,32 90,42" fill="#ffcf40" shape-rendering="auto" />
      </g>
      <g class="pic-scissors">
        <path d="M0 0 L22 -4 M0 0 L22 4" stroke="#c9ccd4" stroke-width="3" shape-rendering="auto" />
        <circle cx="-4" cy="-4" r="4" fill="none" stroke="#ff4b55" stroke-width="2" shape-rendering="auto" />
        <circle cx="-4" cy="4" r="4" fill="none" stroke="#ff4b55" stroke-width="2" shape-rendering="auto" />
      </g>
      <rect
        v-for="(c, i) in CONFETTI"
        :key="'cf' + i"
        x="78"
        y="50"
        width="3"
        height="3"
        :fill="c.c"
        class="pic-confetti"
        :style="{ '--dx': c.dx, '--dy': c.dy, animationDelay: c.d }"
      />
      <g class="pic-piece-up">
        <rect x="68" y="48" width="24" height="16" fill="#ffe680" class="pic-glow" />
        <text x="80" y="61" class="pic-emoji" text-anchor="middle">⭐</text>
      </g>
    </g>

    <!-- ======================= Objetos ======================= -->
    <g v-else-if="name === 'mitt'">
      <path d="M58 82 V40 Q58 22 76 22 Q94 22 94 40 V52 Q104 44 110 52 Q112 60 100 68 L94 74 V82 Z" fill="#c8202f" shape-rendering="auto" />
      <rect v-for="(c, i) in [[64,30],[80,30],[72,46],[64,62],[80,62]]" :key="i" :x="c[0]" :y="c[1]" width="8" height="8" fill="#f4f4f4" />
      <rect x="56" y="80" width="40" height="8" fill="#f4f4f4" />
      <text x="130" y="50" class="pic-t pic-t--big" fill="#ffcf40" text-anchor="middle">MANOPLA</text>
    </g>
    <g v-else-if="name === 'scissors'" shape-rendering="auto">
      <g transform="rotate(-20 80 48)">
        <path d="M70 48 L130 36 L132 40 Z" fill="#c9ccd4" />
        <path d="M70 48 L130 60 L132 56 Z" fill="#aab0bb" />
        <circle cx="58" cy="38" r="9" fill="none" stroke="#ff4b55" stroke-width="5" />
        <circle cx="58" cy="58" r="9" fill="none" stroke="#ff4b55" stroke-width="5" />
        <circle cx="70" cy="48" r="2" fill="#3a3a44" />
      </g>
      <text x="80" y="90" class="pic-t pic-t--big" fill="#ffcf40" text-anchor="middle">TIJERAS</text>
    </g>
    <g v-else-if="name === 'cookie'">
      <rect x="52" y="14" width="56" height="56" fill="#b57a3a" />
      <rect x="66" y="14" width="28" height="18" fill="#7a4a1e" />
      <rect x="82" y="18" width="6" height="10" fill="#b57a3a" />
      <rect x="60" y="42" width="40" height="22" fill="#e0c08a" />
      <rect v-for="(c, i) in [[64,46],[78,52],[92,46],[70,58]]" :key="i" :x="c[0]" :y="c[1]" width="4" height="3" fill="#5a3010" />
      <text x="80" y="88" class="pic-t pic-t--big" fill="#ffcf40" text-anchor="middle">GALLETA 1,44 MB</text>
    </g>

    <!-- ======================= Horno: puerta que se abre ======================= -->
    <g v-else-if="name === 'oven-open'">
      <rect x="40" y="10" width="80" height="76" fill="#d0d0d6" />
      <rect x="40" y="10" width="80" height="12" fill="#3a3a44" />
      <rect x="50" y="28" width="60" height="44" fill="#2a1208" />
      <rect x="52" y="30" width="56" height="40" fill="#ff8a2a" class="pic-oven" />
      <g class="pic-door">
        <rect x="46" y="26" width="68" height="50" fill="#b8b8c0" />
        <rect x="52" y="32" width="56" height="34" fill="#5a2a10" opacity="0.8" />
      </g>
      <path d="M60 26 q4 -6 0 -12 q-4 -6 0 -12 M80 24 q4 -6 0 -12 M100 26 q4 -6 0 -12 q-4 -6 0 -12" stroke="#ffffff" stroke-width="2.5" fill="none" class="pic-steam" shape-rendering="auto" />
      <g class="pic-piece-out">
        <rect x="72" y="44" width="16" height="18" fill="#ffe680" class="pic-glow" />
        <text x="80" y="59" class="pic-emoji" text-anchor="middle">✨</text>
        <rect x="88" y="46" width="20" height="14" fill="#c8202f" />
        <rect x="92" y="50" width="4" height="4" fill="#f4f4f4" /><rect x="100" y="50" width="4" height="4" fill="#f4f4f4" />
      </g>
    </g>

    <!-- ======================= Llamas: sin manopla ======================= -->
    <g v-else-if="name === 'flames'">
      <rect x="40" y="10" width="80" height="76" fill="#d0d0d6" />
      <rect x="50" y="28" width="60" height="44" fill="#2a1208" />
      <g class="pic-flames" shape-rendering="auto">
        <polygon points="54,72 62,40 70,60 78,26 86,58 94,36 106,72" fill="#ff4b55" />
        <polygon points="60,72 68,50 76,64 82,40 90,62 100,72" fill="#ff8a2a" />
        <polygon points="68,72 76,56 82,66 88,54 94,72" fill="#ffcf40" />
      </g>
      <text x="80" y="94" class="pic-t pic-t--big pic-blink" fill="#ff4b55" text-anchor="middle">¡¡250 ºC!!</text>
    </g>

    <!-- ======================= Gato enfadado ======================= -->
    <g v-else-if="name === 'cat-angry'" class="pic-shake" shape-rendering="auto">
      <path d="M44 80 Q44 46 80 42 Q116 46 116 80 Z" fill="#e08a3a" />
      <path d="M116 70 q16 -10 6 -34" stroke="#e08a3a" stroke-width="6" fill="none" />
      <circle cx="80" cy="40" r="16" fill="#e08a3a" />
      <polygon points="66,30 60,14 74,26" fill="#e08a3a" />
      <polygon points="94,30 100,14 86,26" fill="#e08a3a" />
      <polygon points="70,36 78,40 70,42" fill="#ff4b55" /><polygon points="90,36 82,40 90,42" fill="#ff4b55" />
      <path d="M72 50 l4 -3 l4 3 l4 -3 l4 3" stroke="#fff" stroke-width="2" fill="none" />
      <path d="M46 70 l-8 10 M50 72 l-6 12 M54 74 l-4 12 M106 74 l4 12 M110 72 l6 12 M114 70 l8 10" stroke="#f4f4f4" stroke-width="2" />
      <text x="132" y="22" class="pic-t pic-t--big" fill="#ff4b55" text-anchor="middle">FSSSH!</text>
    </g>

    <!-- ======================= Gato contento con la galleta ======================= -->
    <g v-else-if="name === 'cat-happy'" shape-rendering="auto">
      <rect x="20" y="70" width="40" height="18" fill="#7a808c" />
      <g class="pic-piece-show">
        <rect x="30" y="58" width="20" height="14" fill="#ffe680" class="pic-glow" />
        <text x="40" y="70" class="pic-emoji" text-anchor="middle">🔔</text>
      </g>
      <g class="pic-cat-move">
        <ellipse cx="40" cy="58" rx="16" ry="13" fill="#e08a3a" />
        <circle cx="40" cy="38" r="11" fill="#e08a3a" />
        <polygon points="31,32 33,20 38,29" fill="#e08a3a" /><polygon points="49,32 47,20 42,29" fill="#e08a3a" />
        <path d="M34 37 q2 -3 4 0 M42 37 q2 -3 4 0" stroke="#1c2130" stroke-width="1.5" fill="none" />
        <rect x="50" y="42" width="8" height="8" fill="#b57a3a" class="pic-eat" />
        <rect
          v-for="(cr, i) in CRUMBS"
          :key="'cr' + i"
          :x="cr.x"
          y="50"
          width="2"
          height="2"
          fill="#b57a3a"
          class="pic-crumb"
          :style="{ '--dx': cr.dx, animationDelay: cr.d }"
        />
      </g>
      <text x="96" y="26" class="pic-t pic-t--big pic-nam" fill="#ffcf40" text-anchor="middle">¡ÑAM!</text>
    </g>

    <!-- ======================= Calavera: NO ABRIR ======================= -->
    <g v-else-if="name === 'skull'" class="pic-flicker" shape-rendering="auto">
      <path d="M58 52 Q58 16 80 16 Q102 16 102 52 L96 60 V70 H64 V60 Z" fill="#f4f4f4" />
      <ellipse cx="71" cy="42" rx="7" ry="8" fill="#0b1220" />
      <ellipse cx="89" cy="42" rx="7" ry="8" fill="#0b1220" />
      <polygon points="80,50 76,58 84,58" fill="#0b1220" />
      <path d="M68 64 v6 M74 64 v6 M80 64 v6 M86 64 v6 M92 64 v6" stroke="#0b1220" stroke-width="2" />
      <path d="M40 78 L120 92 M120 78 L40 92" stroke="#f4f4f4" stroke-width="5" />
      <text x="80" y="12" class="pic-t pic-t--big" fill="#ff4b55" text-anchor="middle">NO ABRIR</text>
    </g>

    <!-- ======================= Candado cerrado ======================= -->
    <g v-else-if="name === 'lock'">
      <path d="M62 44 V30 a18 18 0 0 1 36 0 V44" stroke="#c9a14a" stroke-width="7" fill="none" shape-rendering="auto" />
      <rect x="52" y="42" width="56" height="40" fill="#ffcf40" />
      <rect x="77" y="54" width="6" height="14" fill="#7a5a10" />
      <rect x="56" y="84" width="48" height="10" fill="#ff4b55" />
      <text x="80" y="92" class="pic-t" fill="#fff" text-anchor="middle">NAVIDAD</text>
      <text x="80" y="12" class="pic-t pic-blink" fill="#ff4b55" text-anchor="middle">ACCESO DENEGADO</text>
    </g>

    <!-- ======================= Candado que se abre ======================= -->
    <g v-else-if="name === 'lock-open'">
      <rect x="20" y="10" width="120" height="80" fill="#2a1a10" />
      <rect x="24" y="14" width="112" height="76" fill="#fff6d8" class="pic-light" />
      <g class="pic-doorslide">
        <rect x="24" y="14" width="112" height="76" fill="#5b6472" />
        <g class="pic-unlock">
          <path d="M66 44 V30 a14 14 0 0 1 28 0 V44" stroke="#c9a14a" stroke-width="6" fill="none" shape-rendering="auto" class="pic-shackle" />
          <rect x="58" y="42" width="44" height="32" fill="#ffcf40" />
          <rect x="77" y="52" width="6" height="12" fill="#7a5a10" />
        </g>
      </g>
      <!-- Marco por encima para que la puerta no asome al deslizarse -->
      <rect x="0" y="0" width="24" height="96" fill="#0b1220" />
      <rect x="20" y="10" width="4" height="80" fill="#2a1a10" />
      <g v-for="(st, i) in STARS" :key="'st' + i" class="pic-star-pop" :style="{ animationDelay: `${1.7 + i * 0.12}s` }">
        <polygon :points="st" fill="#ffcf40" shape-rendering="auto" />
      </g>
      <text x="80" y="54" class="pic-t pic-t--big pic-granted" fill="#16692c" text-anchor="middle">ACCESO CONCEDIDO</text>
    </g>

    <!-- ======================= «NAVIDAD» con fuegos artificiales ======================= -->
    <g v-else-if="name === 'navidad'">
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
      <text x="80" y="62" class="pic-t pic-year" text-anchor="middle">NAVIDAD</text>
    </g>

    <!-- ======================= El fantasma de Noviembre ======================= -->
    <g v-else-if="name === 'ghost'" class="pic-ghost" shape-rendering="auto">
      <path d="M52 84 V44 Q52 14 80 14 Q108 14 108 44 V84 L100 76 L92 84 L84 76 L76 84 L68 76 L60 84 Z" fill="#d8d2f0" />
      <ellipse cx="70" cy="44" rx="5" ry="7" fill="#1c2130" />
      <ellipse cx="90" cy="44" rx="5" ry="7" fill="#1c2130" />
      <ellipse cx="80" cy="62" rx="8" ry="5" fill="#1c2130" />
      <rect x="64" y="22" width="32" height="10" fill="#7a5ac8" />
      <text x="80" y="30" class="pic-t" fill="#fff" text-anchor="middle">NOV</text>
    </g>
  </svg>
</template>

<style scoped>
.pic {
  display: block;
  width: min(100%, 440px);
  height: auto;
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
.pic-t--huge {
  font-size: 18px;
}

/* ---- Animaciones (se reproducen una vez, salvo los parpadeos) ---- */
.pic-twinkle,
.pic-blink {
  animation: pic-twinkle 1.4s ease-in-out infinite;
}
.pic-glow {
  animation: pic-twinkle 1s ease-in-out infinite;
  filter: drop-shadow(0 0 3px #ffe680);
}
.pic-snow {
  animation: pic-snow 3s linear infinite;
}
.pic-flap {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: pic-flap 0.9s ease-out forwards;
}
.pic-paper {
  animation: pic-paper 0.9s ease-out forwards;
}
.pic-bug-attack {
  animation: pic-bug-walk 1.4s ease-in forwards;
}
.pic-bug {
  animation: pic-bug-jump 2s ease-in-out forwards;
}
.pic-nam {
  opacity: 0;
  animation: pic-appear 0.3s 1.3s forwards;
}
.pic-squash {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: pic-squash 0.4s ease-out;
}
.pic-plaf {
  animation: pic-appear 0.2s, pic-fade 0.4s 0.5s forwards;
}
.pic-mini {
  opacity: 0;
  animation-duration: 1.2s;
  animation-fill-mode: forwards;
  animation-timing-function: ease-in;
}
.pic-mini--l {
  animation-name: pic-run-l;
}
.pic-mini--c {
  animation-name: pic-run-c;
}
.pic-mini--r {
  animation-name: pic-run-r;
}
.pic-zzz {
  animation: pic-zzz 1.6s ease-in-out infinite;
}
.pic-lid {
  transform-box: fill-box;
  transform-origin: 0% 100%;
  animation: pic-lid 0.8s 0.9s ease-out forwards;
}
.pic-scissors {
  animation: pic-cut 0.9s ease-in-out forwards;
}
.pic-piece-up {
  opacity: 0;
  animation: pic-rise 0.8s 1.4s ease-out forwards;
}
.pic-oven {
  animation: pic-oven 1s ease-in-out infinite alternate;
}
.pic-door {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: pic-door 0.7s ease-in forwards;
}
.pic-piece-out {
  opacity: 0;
  animation: pic-out 1s 0.8s ease-out forwards;
}
.pic-flames {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: pic-flames 0.25s steps(2, end) infinite alternate, pic-grow 0.6s ease-out;
}
.pic-shake {
  animation: pic-shake 0.4s ease-in-out 3;
}
.pic-cat-move {
  animation: pic-cat-move 0.8s 1.6s ease-in-out forwards;
}
.pic-eat {
  transform-box: fill-box;
  transform-origin: 0% 50%;
  animation: pic-eat 1.2s 0.3s steps(3, end) forwards;
}
.pic-piece-show {
  opacity: 0;
  animation: pic-appear 0.4s 2s forwards;
}
.pic-flicker {
  animation: pic-flicker 0.15s steps(2, end) 6;
  filter: drop-shadow(0 0 6px #ff4b55);
}
.pic-light {
  animation: pic-twinkle 0.6s ease-in-out infinite;
}
.pic-shackle {
  animation: pic-shackle 0.6s 0.3s ease-out forwards;
}
.pic-doorslide {
  animation: pic-slide 0.9s 1.1s ease-in forwards;
}
.pic-granted {
  opacity: 0;
  animation: pic-appear 0.3s 1.8s forwards;
}
.pic-firework {
  transform-box: fill-box;
  transform-origin: 50% 50%;
  animation: pic-firework 1.6s ease-out infinite;
}
.pic-emoji {
  font-size: 12px;
  font-family: "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif;
  font-weight: 400;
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
.pic-legs {
  animation: pic-legs 0.14s steps(1, end) infinite;
}
.pic-confetti {
  opacity: 0;
  animation: pic-burst 1s ease-out forwards;
}
.pic-steam {
  opacity: 0;
  animation: pic-steam 1.6s 0.5s ease-out infinite;
}
.pic-crumb {
  opacity: 0;
  animation: pic-crumb 0.8s ease-in forwards;
}
.pic-star-pop {
  opacity: 0;
  transform-box: fill-box;
  transform-origin: 50% 50%;
  animation: pic-star-pop 0.6s ease-out forwards;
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
@keyframes pic-legs {
  50% {
    transform: translateX(2px);
  }
}
@keyframes pic-burst {
  0% {
    opacity: 1;
    transform: translate(0, 0) rotate(0);
  }
  100% {
    opacity: 0.9;
    transform: translate(var(--dx), var(--dy)) rotate(200deg);
  }
}
@keyframes pic-steam {
  0% {
    opacity: 0;
    transform: translateY(6px);
  }
  30% {
    opacity: 0.6;
  }
  100% {
    opacity: 0;
    transform: translateY(-8px);
  }
}
@keyframes pic-crumb {
  0% {
    opacity: 1;
    transform: translate(0, 0);
  }
  100% {
    opacity: 0;
    transform: translate(var(--dx), 26px);
  }
}
@keyframes pic-star-pop {
  0% {
    opacity: 0;
    transform: scale(0.2) rotate(0);
  }
  60% {
    opacity: 1;
    transform: scale(1.4) rotate(45deg);
  }
  100% {
    opacity: 1;
    transform: scale(1) rotate(90deg);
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
@keyframes pic-twinkle {
  50% {
    opacity: 0.35;
  }
}
@keyframes pic-snow {
  from {
    transform: translateY(-10px);
  }
  to {
    transform: translateY(20px);
  }
}
@keyframes pic-flap {
  to {
    transform: scaleY(0.45) skewX(-12deg);
  }
}
@keyframes pic-paper {
  to {
    transform: translateY(-8px);
  }
}
@keyframes pic-bug-walk {
  from {
    transform: translate(170px, 70px);
  }
  to {
    transform: translate(80px, 70px);
  }
}
@keyframes pic-bug-jump {
  0%,
  65% {
    transform: scale(1);
  }
  80% {
    transform: translateY(-22px) scale(1.7);
  }
  100% {
    transform: translateY(-12px) scale(1.9);
  }
}
@keyframes pic-appear {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes pic-fade {
  to {
    opacity: 0;
  }
}
@keyframes pic-squash {
  from {
    transform: scaleY(4) scaleX(0.6);
  }
}
@keyframes pic-run-l {
  0% {
    opacity: 1;
    transform: translate(0, 0);
  }
  100% {
    opacity: 1;
    transform: translate(-70px, 4px);
  }
}
@keyframes pic-run-c {
  0% {
    opacity: 1;
    transform: translate(0, 0);
  }
  100% {
    opacity: 1;
    transform: translate(4px, 12px) scale(1.3);
  }
}
@keyframes pic-run-r {
  0% {
    opacity: 1;
    transform: translate(0, 0) scaleX(-1);
  }
  100% {
    opacity: 1;
    transform: translate(70px, 4px);
  }
}
@keyframes pic-zzz {
  0%,
  100% {
    transform: translateY(0);
    opacity: 0.5;
  }
  50% {
    transform: translateY(-4px);
    opacity: 1;
  }
}
@keyframes pic-cut {
  from {
    transform: translate(20px, 48px);
  }
  to {
    transform: translate(120px, 48px);
  }
}
@keyframes pic-lid {
  to {
    transform: translate(-14px, -16px) rotate(-28deg);
  }
}
@keyframes pic-rise {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(-30px);
  }
}
@keyframes pic-oven {
  to {
    fill: #ffb04a;
  }
}
@keyframes pic-door {
  to {
    transform: scaleY(0.08);
  }
}
@keyframes pic-out {
  from {
    opacity: 0;
    transform: translate(0, 0);
  }
  to {
    opacity: 1;
    transform: translate(44px, 22px);
  }
}
@keyframes pic-flames {
  to {
    transform: scaleY(0.88) skewX(4deg);
  }
}
@keyframes pic-grow {
  from {
    transform: scaleY(0.1);
  }
}
@keyframes pic-shake {
  25% {
    transform: translateX(-4px);
  }
  75% {
    transform: translateX(4px);
  }
}
@keyframes pic-cat-move {
  to {
    transform: translateX(70px);
  }
}
@keyframes pic-eat {
  to {
    transform: scaleX(0);
  }
}
@keyframes pic-flicker {
  50% {
    opacity: 0.3;
  }
}
@keyframes pic-shackle {
  to {
    transform: translateY(-8px) rotate(-12deg);
  }
}
@keyframes pic-slide {
  to {
    transform: translateX(-120px);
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
