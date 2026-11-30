import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// GitHub Pages sirve este repositorio como "project page" en
// https://beatriz-ortiz.github.io/newyear-terminal.github.io/
// así que los assets deben resolverse bajo ese subdirectorio.
// https://vite.dev/config/shared-options.html#base
export default defineConfig({
  plugins: [vue()],
  base: "/newyear-terminal.github.io/",
});
