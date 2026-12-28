/**
 * Quan es pot trucar a qui ho demana («Llamadme ahora»), en hora de Madrid sigui on sigui el visitant.
 * Ja no es tria dia ni hora (el Biel, 28-12-2026): qui deixa les dades rep la trucada de l'equip.
 */

const ZONA = "Europe/Madrid";

/** «+02:00» o «+01:00»: el desfasament de Madrid aquell dia (al migdia). */
function desfasMadrid(ymd: string): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: ZONA, timeZoneName: "longOffset" })
      .formatToParts(new Date(`${ymd}T12:00:00Z`));
    const tz = parts.find((p) => p.type === "timeZoneName")?.value ?? "";
    const m = tz.match(/GMT([+-]\d{2}):?(\d{2})?/);
    if (m) return `${m[1]}:${m[2] ?? "00"}`;
  } catch { /* navegador antic */ }
  return "+01:00";
}

/** «Llamadme ahora» només de 9 a 21, hora de Madrid; fora d'aquestes hores no hi ha ningú per trucar. */
const OBRE = 9;
const TANCA = 21;

/** L'instant exacte (ISO amb zona) d'una hora de Madrid. */
function isoDemo(ymd: string, hora: string): string {
  return `${ymd}T${hora}:00${desfasMadrid(ymd)}`;
}

/** `2026-10-15`: la data de Madrid d'un instant. */
function ymdMadrid(d: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(d);
  const v = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${v("year")}-${v("month")}-${v("day")}`;
}

/** L'hora de Madrid (0–23) d'un instant. */
function horaMadrid(d: Date): number {
  return Number(new Intl.DateTimeFormat("en-GB", { timeZone: ZONA, hour: "2-digit", hourCycle: "h23" }).format(d));
}

/**
 * Fora d'hores, el botó diu «Llamadme mañana» (el Biel, 14-10) i la trucada es desa per a les 9 del matí
 * següent: aquest instant, o `null` si ara sí que es pot trucar.
 */
export function trucadaDema(ara: Date = new Date()): string | null {
  const h = horaMadrid(ara);
  if (h >= OBRE && h < TANCA) return null;
  const dia = h >= TANCA ? new Date(ara.getTime() + 24 * 60 * 60 * 1000) : ara;
  return isoDemo(ymdMadrid(dia), "09:00");
}
