<!-- Cartel de salida de las salas (abajo a la izquierda): zona 4,146 → 58×30 -->
<script setup lang="ts">
defineProps<{ on?: boolean }>();
</script>

<template>
  <g :class="['obj', 'obj-nudge-left', { 'obj--on': on }]">
    <rect x="14" y="160" width="4" height="16" fill="#3b2414" />
    <rect x="6" y="148" width="52" height="16" fill="#7a5230" />
    <rect x="6" y="148" width="52" height="3" fill="#9a6a40" />
    <rect x="6" y="162" width="52" height="2" fill="#5a3a20" />
    <text x="32" y="160" class="ill-label ill-label--light" text-anchor="middle">◄ VOLVER</text>
  </g>
</template>
