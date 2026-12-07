/**
 * «Així ho fa Hostly» — una pantalla de mòbil que es mou sola, com les de les funcionalitats:
 *   1. es puja la factura de la llum amb una foto i Hostly la llegeix;
 *   2. Hostly calcula el que es desgrava segons les nits que el pis ha estat llogat;
 *   3. el trimestre, amb el que toca pagar.
 * Les frases són les de l'app (`packages/core/src/i18n/catalegs/despeses.ts` del monorepo) i els
 * números, els de l'exemple de la pàgina: 21,00 € d'IVA × 20 nits ÷ 31 = 13,55 €.
 */
import { useRef } from "react";
import { Camera, Check, FileText } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { usePlaybackFrame, spring } from "@/hooks/usePlaybackFrame";
import { cn } from "@/lib/utils";

const FPS = 30;
const ESCENA = [0, 105, 235] as const; // on comença cada escena
const TOTAL = 360;

const c = {
  fons: "#F9FAFB", targeta: "#FFFFFF", text: "#111827", gris: "#6B7280", fluix: "#9CA3AF",
  linia: "#E5E7EB", blau: "#2563EB", blauFluix: "#EFF6FF", verd: "#16A34A", verdFluix: "#ECFDF5",
} as const;

const entra = (frame: number, des: number) => spring(frame - des, FPS, { damping: 20, stiffness: 180 });
/** 0 abans de `a`, 1 després de `b`. */
const tram = (frame: number, a: number, b: number) => Math.max(0, Math.min(1, (frame - a) / (b - a)));

type Textos = Record<string, string>;

function Capcal({ titol, sota }: { titol: string; sota?: string }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 17, fontWeight: 700, color: c.text, letterSpacing: -0.3 }}>{titol}</div>
      {sota && <div style={{ fontSize: 11.5, color: c.fluix, marginTop: 2 }}>{sota}</div>}
    </div>
  );
}

/** 1 · Pujar la factura: la foto, i Hostly la llegeix */
function Pujar({ f, tx }: { f: number; tx: Textos }) {
  const boto = entra(f, 4);
  const full = entra(f, 26);
  const llegint = tram(f, 44, 96);
  return (
    <div>
      <Capcal titol={tx.pujar_titol} sota={tx.pujar_sota} />
      <div style={{ opacity: boto, transform: `translateY(${(1 - boto) * 6}px)`, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, height: 44, borderRadius: 999, background: c.text, color: "#fff", fontSize: 13.5, fontWeight: 600 }}>
        <Camera size={15} /> {tx.pujar_boto}
      </div>
      {/* la factura fotografiada */}
      <div style={{ opacity: full, transform: `translateY(${(1 - full) * 14}px) rotate(${(1 - full) * -3}deg)`, marginTop: 14, background: c.targeta, border: `1px solid ${c.linia}`, borderRadius: 14, padding: 14, position: "relative", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: c.blauFluix, color: c.blau, display: "grid", placeItems: "center" }}><FileText size={17} /></div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: c.text }}>{tx.factura_nom}</div>
            <div style={{ fontSize: 11, color: c.fluix }}>{tx.factura_mes}</div>
          </div>
        </div>
        {[78, 60, 70, 44].map((w, i) => (
          <div key={i} style={{ height: 7, width: `${w}%`, borderRadius: 4, background: c.linia, marginTop: i === 0 ? 14 : 8 }} />
        ))}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, fontSize: 12.5, fontWeight: 700, color: c.text }}>
          <span>{tx.factura_total}</span><span>121,00 €</span>
        </div>
        {/* la línia que la llegeix */}
        {llegint > 0 && llegint < 1 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: `${llegint * 100}%`, height: 2, background: c.blau, boxShadow: `0 0 14px 3px ${c.blau}55` }} />
        )}
      </div>
      <div style={{ opacity: tram(f, 40, 50), marginTop: 12, textAlign: "center", fontSize: 12, fontWeight: 600, color: c.blau }}>{tx.llegint}</div>
    </div>
  );
}

/** 2 · Desada: el que es desgrava, segons les nits ocupades */
function Desada({ f, tx }: { f: number; tx: Textos }) {
  const cap = entra(f, 4);
  const nits = entra(f, 22);
  const compte = entra(f, 78);
  const plenes = Math.round(tram(f, 28, 70) * 20);
  return (
    <div>
      <div style={{ opacity: cap, transform: `scale(${0.92 + cap * 0.08})`, display: "flex", alignItems: "center", gap: 9, marginBottom: 14 }}>
        <div style={{ width: 26, height: 26, borderRadius: 999, background: c.verd, color: "#fff", display: "grid", placeItems: "center" }}><Check size={15} strokeWidth={3} /></div>
        <div style={{ fontSize: 17, fontWeight: 700, color: c.text, letterSpacing: -0.3 }}>{tx.desada}</div>
      </div>

      <div style={{ opacity: nits, transform: `translateY(${(1 - nits) * 8}px)`, background: c.targeta, border: `1px solid ${c.linia}`, borderRadius: 14, padding: 14 }}>
        <div style={{ fontSize: 12, color: c.gris, lineHeight: 1.45 }}>{tx.nits}</div>
        {/* les 31 nits del mes: 20 d'ocupades */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(11, 1fr)", gap: 4, marginTop: 11 }}>
          {Array.from({ length: 31 }, (_, i) => (
            <div key={i} style={{ aspectRatio: "1", borderRadius: 4, background: i < plenes ? c.blau : c.linia, transition: "background .15s" }} />
          ))}
        </div>
        <div style={{ marginTop: 11, fontSize: 11.5, color: c.fluix, fontVariantNumeric: "tabular-nums" }}>21,00 € × 20 ÷ 31 = 13,55 €</div>
      </div>

      <div style={{ opacity: compte, transform: `translateY(${(1 - compte) * 8}px)`, marginTop: 10, background: c.verdFluix, borderRadius: 14, padding: "13px 14px" }}>
        <div style={{ fontSize: 11.5, color: c.verd, fontWeight: 600 }}>{tx.desgraves}</div>
        <div style={{ fontSize: 26, fontWeight: 800, color: c.text, letterSpacing: -0.8, marginTop: 1, fontVariantNumeric: "tabular-nums" }}>
          13,55 € <span style={{ fontSize: 13, fontWeight: 600, color: c.gris, letterSpacing: 0 }}>{tx.d_iva}</span>
        </div>
      </div>
    </div>
  );
}

/** 3 · El trimestre: el que toca pagar */
function Trimestre({ f, tx }: { f: number; tx: Textos }) {
  const gran = entra(f, 6);
  const files = [
    { nom: tx.fila_cobrat, v: "300,00 €" },
    { nom: tx.fila_desgraves, v: "− 76,55 €" },
  ];
  const boto = entra(f, 78);
  return (
    <div>
      <Capcal titol={tx.trimestre_titol} sota={tx.trimestre_sota} />
      <div style={{ opacity: gran, transform: `translateY(${(1 - gran) * 8}px) scale(${0.97 + gran * 0.03})`, background: c.text, color: "#fff", borderRadius: 14, padding: "14px 16px" }}>
        <div style={{ fontSize: 11.5, opacity: 0.7 }}>{tx.toca_pagar}</div>
        <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: -1, lineHeight: 1.15, fontVariantNumeric: "tabular-nums" }}>223,45 €</div>
      </div>
      <div style={{ marginTop: 10, background: c.targeta, border: `1px solid ${c.linia}`, borderRadius: 14, padding: "4px 14px" }}>
        {files.map((r, i) => {
          const p = entra(f, 30 + i * 14);
          return (
            <div key={r.nom} style={{ opacity: p, transform: `translateY(${(1 - p) * 5}px)`, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "11px 0", borderTop: i ? `1px solid ${c.linia}` : "none", fontSize: 12.5 }}>
              <span style={{ color: c.gris }}>{r.nom}</span>
              <span style={{ fontWeight: 700, color: c.text, fontVariantNumeric: "tabular-nums" }}>{r.v}</span>
            </div>
          );
        })}
      </div>
      <div style={{ opacity: boto, transform: `translateY(${(1 - boto) * 6}px)`, marginTop: 12, display: "flex", alignItems: "center", justifyContent: "center", height: 42, borderRadius: 999, background: c.blau, color: "#fff", fontSize: 13, fontWeight: 600 }}>
        {tx.informe}
      </div>
    </div>
  );
}

export default function AixiHoFaHostly() {
  const { t } = useTranslation("iva");
  const reduir = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const viu = usePlaybackFrame(TOTAL, FPS, !reduir, ref, true);
  // Sense moviment: l'última escena, quieta
  const frame = reduir ? TOTAL - 1 : viu;

  const escena = frame >= ESCENA[2] ? 2 : frame >= ESCENA[1] ? 1 : 0;
  const f = frame - ESCENA[escena];
  const fi = (escena === 2 ? TOTAL : ESCENA[escena + 1]) - ESCENA[escena];
  // Cada escena entra i se'n va amb una fosa curta (menys l'última quan no hi ha moviment)
  const opacitat = reduir ? 1 : Math.min(tram(f, 0, 8), 1 - tram(f, fi - 8, fi));

  const tx = t("hostly.pantalla", { returnObjects: true }) as Textos;
  const passos = t("hostly.passos", { returnObjects: true }) as string[];

  return (
    <figure ref={ref} className="my-10 overflow-hidden rounded-3xl bg-foreground text-white">
      <div className="grid items-center gap-8 p-6 sm:p-9 md:grid-cols-[1fr_auto] md:gap-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-white/60">{t("hostly.sobre")}</p>
          <p className="mt-2 text-2xl font-bold leading-snug tracking-tight sm:text-3xl">{t("hostly.titol")}</p>
          <ol className="mt-6 space-y-3">
            {passos.map((p, i) => (
              <li key={p} className={cn("flex items-start gap-3 text-base leading-relaxed transition-colors duration-300", i === escena ? "text-white" : "text-white/45")}>
                <span className={cn("mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors duration-300", i === escena ? "bg-white text-foreground" : "bg-white/15 text-white/70")}>
                  {i + 1}
                </span>
                {p}
              </li>
            ))}
          </ol>
        </div>

        {/* el mòbil */}
        <div className="mx-auto w-[264px] shrink-0 rounded-[34px] bg-[#0b0f17] p-2 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] ring-1 ring-white/10" aria-hidden="true">
          <div style={{ background: c.fons, borderRadius: 27, height: 372, padding: "24px 15px 16px", fontFamily: "Inter, -apple-system, sans-serif", overflow: "hidden" }}>
            <div style={{ opacity: opacitat }}>
              {escena === 0 && <Pujar f={f} tx={tx} />}
              {escena === 1 && <Desada f={f} tx={tx} />}
              {escena === 2 && <Trimestre f={f} tx={tx} />}
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
