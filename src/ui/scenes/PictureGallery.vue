<!-- Galería de desarrollo: todas las ilustraciones de la conversación juntas -->
<script setup lang="ts">
import StoryPicture from "./StoryPicture.vue";
import { PICTURE_NAMES } from "./pictures";

const ARGS: Record<string, string> = { stamp: "APROBADO", diploma: "DIPLOMACIA DE MESA" };
</script>

<template>
  <div class="gallery">
    <figure v-for="n in PICTURE_NAMES" :key="n">
      <StoryPicture :name="n" :arg="ARGS[n] ?? ''" />
      <figcaption>{{ n }}</figcaption>
    </figure>
  </div>
</template>

<style scoped>
.gallery {
  position: fixed;
  inset: 0;
  overflow: auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
  padding: 16px;
  background: #050912;
  color: #3dff7f;
  font-family: "VT323", monospace;
}
figure {
  margin: 0;
}
figcaption {
  font-size: 18px;
}
</style>
