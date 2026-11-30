<!-- src/ui/components/SceneView.vue -->
<!--
  Escena de aventura gráfica: una ilustración con objetos pulsables.
  - Pulsar un objeto abre sus acciones (Mirar, Coger…).
  - Con un objeto del inventario seleccionado, pulsar un objeto de la escena
    intenta usarlo ahí («Usar TIJERAS con REGALO»).
  Emite «act» con el estado de la historia que hay que abrir.
-->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Component } from "vue";
import {
  SCENE_H,
  SCENE_W,
  type Condition,
  type Hotspot,
  type SceneDef,
} from "../../runner/TerminalStoryRunner";
import { sfx } from "../../audio/sfx";
import HubScene from "../scenes/HubScene.vue";
import SalonScene from "../scenes/SalonScene.vue";
import CocinaScene from "../scenes/CocinaScene.vue";
import PapeleraScene from "../scenes/PapeleraScene.vue";

// Ilustraciones disponibles (el nombre es el «image» de la escena)
const ILLUSTRATIONS: Record<string, Component> = {
  HUB: HubScene,
  SALON: SalonScene,
  COCINA: CocinaScene,
  PAPELERA: PapeleraScene,
};

const props = defineProps<{
  scene: SceneDef;
  check: (c?: Condition) => boolean;
  selectedItem: string; // "" si no hay ninguno
  itemLabel: (id: string) => string;
}>();
const emit = defineEmits<{
  (e: "act", to: string, vars?: Record<string, string>): void;
  (e: "cancel-item"): void;
}>();

// Respuestas cuando se intenta usar algo donde no tiene sentido
const USE_FAILS = [
  "No creo que eso funcione.",
  "Lo intentas. El universo dice que no.",
  "Buena idea. En otro juego.",
  "Eso no encaja ahí. Ni a martillazos.",
  "Lo pruebas con convicción. Sin resultado. Pero con convicción.",
];

const illustration = computed(() => ILLUSTRATIONS[props.scene.image]);
const hotspots = computed(() => props.scene.hotspots.filter((h) => props.check(h.when)));

// Posición de una zona en porcentajes del lienzo
const pct = (h: { x: number; y: number; w: number; h: number }) => ({
  left: `${(h.x / SCENE_W) * 100}%`,
  top: `${(h.y / SCENE_H) * 100}%`,
  width: `${(h.w / SCENE_W) * 100}%`,
  height: `${(h.h / SCENE_H) * 100}%`,
});

// ---------------- Objeto activo (la ilustración reacciona) ----------------
const hoverId = ref("");
const active = computed(() => open.value?.id ?? hoverId.value);
function onEnter(h: Hotspot) {
  hoverId.value = h.id;
  sfx.tick();
}
function onLeave(h: Hotspot) {
  if (hoverId.value === h.id) hoverId.value = "";
}

// ---------------- Onda al pulsar ----------------
const stageRef = ref<HTMLElement | null>(null);
const ripples = ref<Array<{ id: number; x: number; y: number }>>([]);
let rippleId = 0;
function ripple(e: MouseEvent) {
  const r = stageRef.value?.getBoundingClientRect();
  if (!r) return;
  const id = ++rippleId;
  ripples.value.push({ id, x: e.clientX - r.left, y: e.clientY - r.top });
  setTimeout(() => (ripples.value = ripples.value.filter((x) => x.id !== id)), 600);
}

// ---------------- Objeto del inventario siguiendo al cursor ----------------
const pointer = ref<{ x: number; y: number } | null>(null);
function onMove(e: PointerEvent) {
  if (!props.selectedItem) return;
  const r = stageRef.value?.getBoundingClientRect();
  if (r) pointer.value = { x: e.clientX - r.left, y: e.clientY - r.top };
}
const itemIcon = computed(() => props.itemLabel(props.selectedItem).split(" ")[0] ?? "");

// ---------------- Menú de acciones ----------------
const open = ref<Hotspot | null>(null);
const menuRef = ref<HTMLElement | null>(null);
const actions = computed(() =>
  open.value ? open.value.actions.filter((a) => props.check(a.when)) : []
);

function onHotspot(h: Hotspot, e?: MouseEvent) {
  if (e) ripple(e);
  if (props.selectedItem) {
    useItemOn(h);
    return;
  }
  sfx.tick();
  open.value = open.value?.id === h.id ? null : h;
  if (open.value)
    void nextTick(() => menuRef.value?.querySelector<HTMLButtonElement>("button")?.focus());
}

function useItemOn(h: Hotspot) {
  const item = props.selectedItem;
  const use = (h.uses ?? []).find((u) => u.item === item && props.check(u.when));
  emit("cancel-item");
  sfx.enter();
  if (use) {
    emit("act", use.to);
    return;
  }
  emit("act", "USE_FAIL", {
    usedItem: props.itemLabel(item),
    usedTarget: h.label,
    useFail: USE_FAILS[Math.floor(Math.random() * USE_FAILS.length)]!,
  });
}

function doAction(to: string) {
  sfx.enter();
  open.value = null;
  emit("act", to);
}

// El menú se abre bajo el objeto (o encima si está abajo del todo) y
// alineado hacia dentro para no salirse de la ilustración
const menuStyle = computed(() => {
  const h = open.value;
  if (!h) return {};
  const style: Record<string, string> = {};
  if (h.y + h.h > SCENE_H * 0.7) style.bottom = `${((SCENE_H - h.y) / SCENE_H) * 100}%`;
  else style.top = `${((h.y + h.h) / SCENE_H) * 100}%`;
  if (h.x + h.w / 2 > SCENE_W / 2) style.right = `${((SCENE_W - h.x - h.w) / SCENE_W) * 100}%`;
  else style.left = `${(h.x / SCENE_W) * 100}%`;
  return style;
});

function onKeydown(e: KeyboardEvent) {
  if (e.key !== "Escape") return;
  if (open.value) open.value = null;
  else if (props.selectedItem) emit("cancel-item");
}
function onDocClick(e: MouseEvent) {
  const t = e.target as HTMLElement | null;
  if (open.value && !t?.closest(".scene__menu, .hotspot")) open.value = null;
}
watch(
  () => props.scene,
  () => (open.value = null)
);
onMounted(() => {
  window.addEventListener("keydown", onKeydown);
  document.addEventListener("click", onDocClick);
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
  document.removeEventListener("click", onDocClick);
});
</script>

<template>
  <div :class="['scene', { 'scene--using': selectedItem }]" @click.stop>
    <div class="scene__bar">
      <span class="scene__title">[ {{ scene.title }} ]</span>
      <span v-if="selectedItem" class="scene__using" role="status">
        Usar {{ itemLabel(selectedItem) }} con… <small>(Esc para cancelar)</small>
      </span>
    </div>

    <div
      ref="stageRef"
      class="scene__stage"
      @pointermove="onMove"
      @pointerleave="pointer = null"
    >
      <component :is="illustration" :check="check" :active="active" />

      <button
        v-for="h in hotspots"
        :key="h.id"
        :class="['hotspot', { 'hotspot--open': open?.id === h.id }]"
        :style="pct(h)"
        :aria-label="selectedItem ? `Usar ${itemLabel(selectedItem)} con ${h.label}` : h.label"
        :aria-expanded="open?.id === h.id"
        @mouseenter="onEnter(h)"
        @mouseleave="onLeave(h)"
        @focus="onEnter(h)"
        @blur="onLeave(h)"
        @click.stop="onHotspot(h, $event)"
      >
        <span class="hotspot__label">{{ h.label }}</span>
      </button>

      <!-- Onda al pulsar -->
      <span
        v-for="r in ripples"
        :key="r.id"
        class="scene__ripple"
        :style="{ left: r.x + 'px', top: r.y + 'px' }"
        aria-hidden="true"
      ></span>

      <!-- El objeto elegido del inventario sigue al cursor -->
      <span
        v-if="selectedItem && pointer"
        class="scene__carry"
        :style="{ left: pointer.x + 'px', top: pointer.y + 'px' }"
        aria-hidden="true"
        >{{ itemIcon }}</span
      >

      <!-- Acciones del objeto pulsado -->
      <div v-if="open" ref="menuRef" class="scene__menu" :style="menuStyle" role="menu">
        <div class="scene__menuTitle">{{ open.label }}</div>
        <button
          v-for="a in actions"
          :key="a.label"
          class="scene__action"
          role="menuitem"
          @click.stop="doAction(a.to)"
        >
          {{ a.label }}
        </button>
        <button class="scene__action scene__action--close" role="menuitem" @click.stop="open = null">
          ✕ Nada
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.scene {
  position: relative;
  min-height: 0;
  container-type: size; /* el escenario se ajusta a este hueco */
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: hidden;
  padding: 2px 0 6px;
}
.scene__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 16px;
}
.scene__title {
  padding: 0 6px;
  font-size: 18px;
  line-height: 22px;
  background: var(--phosphor);
  color: var(--glass);
  text-shadow: none;
}
.scene__using {
  color: var(--amber);
  text-shadow: 0 0 8px rgba(255, 180, 58, 0.5);
  animation: using-blink 1s steps(1, end) infinite;
}
.scene__using small {
  opacity: 0.7;
  font-size: 0.85em;
}
@keyframes using-blink {
  50% {
    opacity: 0.6;
  }
}

/* La ilustración ocupa todo el ancho posible sin salirse de alto (16:9) */
.scene__stage {
  position: relative;
  align-self: center;
  /* Todo el ancho, salvo que el alto (menos la barra del título) no dé */
  width: min(100cqw, calc((100cqh - 40px) * 16 / 9));
  aspect-ratio: 16 / 9;
  border: 2px solid rgba(61, 255, 127, 0.35);
  box-shadow: 0 0 18px rgba(61, 255, 127, 0.15);
  text-shadow: none;
}

/* Objetos pulsables: discretos siempre (para descubrirlos), claros al pasar */
.hotspot {
  all: unset;
  position: absolute;
  box-sizing: border-box;
  border: 1px dotted rgba(255, 220, 120, 0.35);
  cursor: pointer;
  transition: background 120ms ease, border-color 120ms ease;
}
.scene--using .hotspot {
  cursor: crosshair;
  border-color: rgba(255, 220, 120, 0.6);
}
.hotspot:hover,
.hotspot:focus-visible,
.hotspot--open {
  background: rgba(255, 220, 120, 0.12);
  border: 2px dashed var(--amber);
  box-shadow: 0 0 14px rgba(255, 180, 58, 0.35);
}
.hotspot__label {
  position: absolute;
  left: 50%;
  top: 0;
  transform: translate(-50%, -100%);
  padding: 0 6px;
  font-size: 16px;
  line-height: 20px;
  white-space: nowrap;
  background: var(--amber);
  color: var(--glass);
  opacity: 0;
  pointer-events: none;
  transition: opacity 120ms ease;
}
.hotspot:hover .hotspot__label,
.hotspot:focus-visible .hotspot__label,
.hotspot--open .hotspot__label {
  opacity: 1;
}

/* Onda al pulsar */
.scene__ripple {
  position: absolute;
  width: 10px;
  height: 10px;
  margin: -5px 0 0 -5px;
  border: 2px solid var(--amber);
  border-radius: 50%;
  pointer-events: none;
  animation: scene-ripple 0.6s ease-out forwards;
}
@keyframes scene-ripple {
  to {
    transform: scale(5);
    opacity: 0;
  }
}

/* Objeto del inventario que sigue al cursor */
.scene__carry {
  position: absolute;
  z-index: 6;
  transform: translate(10px, 6px);
  font-size: 26px;
  pointer-events: none;
  filter: drop-shadow(0 0 6px rgba(255, 180, 58, 0.8));
  animation: scene-carry 0.8s ease-in-out infinite alternate;
}
@keyframes scene-carry {
  to {
    transform: translate(10px, 2px) rotate(-8deg);
  }
}

/* Menú de acciones */
.scene__menu {
  position: absolute;
  z-index: 5;
  display: flex;
  flex-direction: column;
  min-width: 11em;
  margin: 4px 0;
  padding: 4px 0;
  font-size: 18px;
  line-height: 24px;
  background: rgba(2, 13, 6, 0.97);
  border: 1px solid var(--amber);
  box-shadow: 0 0 18px rgba(255, 180, 58, 0.3);
}
.scene__menuTitle {
  padding: 0 10px 2px;
  margin-bottom: 2px;
  color: var(--amber);
  text-transform: uppercase;
  letter-spacing: 1px;
  font-size: 15px;
  border-bottom: 1px dashed rgba(255, 180, 58, 0.35);
}
.scene__action {
  all: unset;
  padding: 0 10px;
  cursor: pointer;
  color: var(--amber);
  white-space: nowrap;
}
.scene__action:hover,
.scene__action:focus-visible {
  background: var(--amber);
  color: var(--glass);
}
.scene__action--close {
  opacity: 0.7;
}
</style>
