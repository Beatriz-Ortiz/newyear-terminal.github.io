// src/ui/scenes/SceneBits.ts
// Piezas comunes de las ilustraciones de escena (lienzo de 320 × 180).

/** Bombillas de la guirnalda del techo */
export const GARLAND = Array.from({ length: 20 }, (_, i) => ({
  x: 8 + i * 16,
  y: 14 + (i % 2) * 4,
  c: ["#ff4b55", "#2fe06a", "#ffcf40", "#4cc3ff"][i % 4]!,
  d: `${((i * 0.37) % 1.6).toFixed(2)}s`,
}));

/** Tablas del suelo de madera */
export const PLANKS = Array.from({ length: 6 }, (_, i) => 140 + i * 7);
