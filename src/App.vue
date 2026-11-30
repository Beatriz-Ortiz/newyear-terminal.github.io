<script setup lang="ts">
import { defineAsyncComponent } from "vue";
import TerminalView from "./ui/components/TerminalView.vue";

// Solo en desarrollo: «?ilustraciones» en la URL muestra todas las
// ilustraciones juntas para revisarlas (no existe en la versión publicada)
const showGallery =
  import.meta.env.DEV && new URLSearchParams(location.search).has("ilustraciones");
const PictureGallery = import.meta.env.DEV
  ? defineAsyncComponent(() => import("./ui/scenes/PictureGallery.vue"))
  : null;
</script>

<template>
  <component :is="PictureGallery" v-if="showGallery && PictureGallery" />
  <TerminalView v-else />
</template>
