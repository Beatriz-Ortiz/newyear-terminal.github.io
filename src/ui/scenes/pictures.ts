// src/ui/scenes/pictures.ts
// Ilustraciones de la conversación ("picture" en machine.json).

/** Cuánto tiempo se deja cada ilustración en pantalla antes de seguir (ms) */
export const PICTURE_MS: Record<string, number> = {
  note: 4200,
  tree: 2600,
  navidad: 2600,
  ghost: 2600,
  fine: 3200,
  phone: 3200,
  snail: 3200,
  cunado: 3000,
  abuela: 3800,
  dance: 3400,
  sweater: 3200,
  window: 3000,
  courier: 3400,
  cat: 4000,
  deal: 3400,
  santa: 3000,
  stamp: 1900,
  diploma: 4200,
};

export const PICTURE_NAMES = Object.keys(PICTURE_MS);

/** "stamp:APROBADO" → { name: "stamp", arg: "APROBADO" } */
export function parsePicture(spec: string) {
  const i = spec.indexOf(":");
  return i < 0 ? { name: spec, arg: "" } : { name: spec.slice(0, i), arg: spec.slice(i + 1) };
}
