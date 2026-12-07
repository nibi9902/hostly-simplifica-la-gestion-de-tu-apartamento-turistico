/**
 * «T'afecta el 10 %?» — quatre preguntes, una a la vista, i la resposta.
 * L'ordre és el de la llei (art. 20.U.23è e' de la Llei de l'IVA, RDL 29/2026): primer el
 * territori, després els serveis d'hotel (porten IVA sempre), la residència habitual i les nits.
 */
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

type Pregunta = "on" | "hotel" | "visc" | "nits";
type Resultat = "si" | "si_hotel" | "mixt" | "no_llargues" | "no_visc" | "no_territori" | "foral";

/** Per a cada pregunta, on porta cada opció (per ordre): una altra pregunta o un resultat. */
const CAMI: Record<Pregunta, Array<Pregunta | Resultat>> = {
  on: ["hotel", "no_territori", "foral"],
  hotel: ["visc", "si_hotel"],
  visc: ["nits", "no_visc"],
  nits: ["si", "no_llargues", "mixt"],
};
const ORDRE: Pregunta[] = ["on", "hotel", "visc", "nits"];
const esPregunta = (x: string): x is Pregunta => (ORDRE as string[]).includes(x);

/** A quin apartat de la pàgina porta l'enllaç de cada resultat. */
const ENLLAC: Partial<Record<Resultat, string>> = {
  si: "#que-has-de-fer-i-quan",
  si_hotel: "#casos-especials",
  mixt: "#casos-especials",
};

const COLOR: Record<Resultat, { fons: string; marca: string }> = {
  si: { fons: "bg-[#eff6ff] border-primary/25", marca: "bg-primary text-white" },
  si_hotel: { fons: "bg-[#eff6ff] border-primary/25", marca: "bg-primary text-white" },
  mixt: { fons: "bg-amber-50 border-amber-200", marca: "bg-amber-500 text-white" },
  foral: { fons: "bg-amber-50 border-amber-200", marca: "bg-amber-500 text-white" },
  no_llargues: { fons: "bg-[#f0fdf4] border-[#bbf7d0]", marca: "bg-[#16a34a] text-white" },
  no_visc: { fons: "bg-[#f0fdf4] border-[#bbf7d0]", marca: "bg-[#16a34a] text-white" },
  no_territori: { fons: "bg-[#f0fdf4] border-[#bbf7d0]", marca: "bg-[#16a34a] text-white" },
};

export default function Afecta() {
  const { t } = useTranslation("iva");
  // El camí fet: les preguntes contestades i, si s'ha arribat al final, el resultat
  const [cami, setCami] = useState<Pregunta[]>(["on"]);
  const [resultat, setResultat] = useState<Resultat | null>(null);
  const [triades, setTriades] = useState<Partial<Record<Pregunta, number>>>({});

  const actual = cami[cami.length - 1];

  function tria(i: number) {
    const desti = CAMI[actual][i];
    setTriades((x) => ({ ...x, [actual]: i }));
    if (esPregunta(desti)) setCami((c) => [...c, desti]);
    else setResultat(desti);
  }

  function enrere() {
    if (resultat) setResultat(null);
    else setCami((c) => (c.length > 1 ? c.slice(0, -1) : c));
  }

  function torna() {
    setCami(["on"]);
    setResultat(null);
    setTriades({});
  }

  const opcions = t(`afecta.preguntes.${actual}.opcions`, { returnObjects: true }) as string[];
  const ajuda = t(`afecta.preguntes.${actual}.ajuda`, { defaultValue: "" });

  return (
    <figure className="my-10 rounded-3xl border border-slate-200 bg-[#f8fafc] p-5 sm:p-8" aria-label={t("afecta.titol")}>
      <div className="flex items-center justify-between gap-4 mb-6">
        <p className="text-sm font-bold text-foreground">{t("afecta.titol")}</p>
        {/* El camí: un punt per pregunta; les fetes, plenes */}
        <ol className="flex items-center gap-1.5" aria-hidden="true">
          {ORDRE.map((p, i) => {
            const feta = resultat ? cami.includes(p) : cami.indexOf(p) > -1 && cami.indexOf(p) < cami.length - 1;
            const ara = !resultat && p === actual;
            return (
              <li
                key={p}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  ara ? "w-6 bg-primary" : feta ? "w-2 bg-primary" : "w-2 bg-slate-300",
                  i > 0 && "ml-0",
                )}
              />
            );
          })}
        </ol>
      </div>

      {resultat ? (
        <div role="status" className={cn("rounded-2xl border p-5 sm:p-7", COLOR[resultat].fons)}>
          <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.12em]", COLOR[resultat].marca)}>
            <Check className="w-3.5 h-3.5" strokeWidth={3} aria-hidden="true" />
            {t(`afecta.resultats.${resultat}.marca`)}
          </span>
          <p className="mt-4 text-xl sm:text-2xl font-bold tracking-tight text-foreground leading-snug">
            {t(`afecta.resultats.${resultat}.titol`)}
          </p>
          <p className="mt-2 text-base text-slate-600 leading-relaxed max-w-[60ch]">
            {t(`afecta.resultats.${resultat}.text`)}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            {ENLLAC[resultat] && (
              <a
                href={ENLLAC[resultat]}
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline underline-offset-4"
              >
                {t(`afecta.resultats.${resultat}.enllac`)} <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={torna}
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-foreground transition-colors min-h-11"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" /> {t("afecta.torna")}
            </button>
          </div>
        </div>
      ) : (
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 mb-2">
            {t("afecta.pas", { n: cami.length, total: ORDRE.length })}
          </p>
          <p className="text-xl sm:text-2xl font-bold tracking-tight text-foreground leading-snug">
            {t(`afecta.preguntes.${actual}.text`)}
          </p>
          {ajuda && <p className="mt-2 text-sm text-slate-500 leading-relaxed max-w-[60ch]">{ajuda}</p>}
          <div className="mt-5 flex flex-col gap-2.5 sm:max-w-md" role="radiogroup" aria-label={t(`afecta.preguntes.${actual}.text`)}>
            {opcions.map((o, i) => (
              <button
                key={o}
                type="button"
                role="radio"
                aria-checked={triades[actual] === i}
                onClick={() => tria(i)}
                className="w-full min-h-14 px-5 py-3 rounded-2xl border border-slate-200 bg-white text-left text-base font-medium text-foreground flex items-center justify-between gap-3 transition-all duration-200 hover:border-primary/40 hover:bg-[#eff6ff] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20"
              >
                {o}
                <ArrowRight className="w-4 h-4 shrink-0 text-slate-400" aria-hidden="true" />
              </button>
            ))}
          </div>
          {cami.length > 1 && (
            <button
              type="button"
              onClick={enrere}
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-foreground transition-colors min-h-11"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" /> {t("afecta.enrere")}
            </button>
          )}
        </div>
      )}
    </figure>
  );
}
