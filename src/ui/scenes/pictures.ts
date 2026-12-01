// src/ui/scenes/pictures.ts
// Ilustraciones de la conversación ("picture" en machine.json).

/** Cuánto tiempo se deja cada ilustración en pantalla antes de seguir (ms) */
export const PICTURE_MS: Record<string, number> = {
  note: 2600,
  folder: 1500,
  tree: 2600,
  "bug-attack": 2400,
  "bug-split": 2200,
  "bug-debug": 2400,
  "gift-open": 2600,
  mitt: 1600,
  scissors: 1600,
  cookie: 1600,
  "oven-open": 2400,
  flames: 2000,
  "cat-angry": 2000,
  "cat-happy": 2600,
  skull: 2000,
  lock: 1800,
  "lock-open": 2400,
  navidad: 2600,
  ghost: 2600,
};

export const PICTURE_NAMES = Object.keys(PICTURE_MS);

/** "folder:/SALON" → { name: "folder", arg: "/SALON" } */
export function parsePicture(spec: string) {
  const i = spec.indexOf(":");
  return i < 0 ? { name: spec, arg: "" } : { name: spec.slice(0, i), arg: spec.slice(i + 1) };
}
