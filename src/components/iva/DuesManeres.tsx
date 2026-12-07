/**
 * «Els preus», dibuixat: el mateix pis de 100 € la nit, deixant el preu igual o pujant-lo un 10 %.
 */
import { useTranslation } from "react-i18next";
import { eurosIva } from "@/lib/iva";

function Manera({ titol, preu, nota, bona = false }: { titol: string; preu: number; nota: string; bona?: boolean }) {
  const { t } = useTranslation("iva");
  const tu = Math.round((preu / 1.1) * 100) / 100;
  const iva = Math.round((preu - tu) * 100) / 100;
  // Les barres comparteixen escala (110 € = tota l'amplada) perquè es vegi la diferència
  const ample = (n: number) => `${((n / 110) * 100).toFixed(2)}%`;

  return (
    <div className={`rounded-3xl border p-5 sm:p-6 ${bona ? "border-primary/30 bg-[#eff6ff]" : "border-slate-200 bg-white"}`}>
      <p className="text-base font-bold tracking-tight text-foreground">{titol}</p>

      <div className="mt-5 space-y-3.5">
        <div>
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-slate-500">{t("preus.hoste")}</span>
            <span className="font-semibold text-foreground tabular-nums">{eurosIva(preu)}</span>
          </div>
          <div className="mt-1.5 h-3 rounded-full bg-slate-300" style={{ width: ample(preu) }} aria-hidden="true" />
        </div>
        <div>
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-slate-500">{t("preus.tu")}</span>
            <span className="text-lg font-bold text-foreground tabular-nums">{eurosIva(tu)}</span>
          </div>
          <div className="mt-1.5 flex h-3" style={{ width: ample(preu) }} aria-hidden="true">
            <span className="h-full rounded-l-full bg-foreground" style={{ width: `${((tu / preu) * 100).toFixed(2)}%` }} />
            <span className="h-full flex-1 rounded-r-full bg-primary" />
          </div>
          <p className="mt-1.5 text-right text-xs text-primary font-medium tabular-nums">
            {t("preus.iva")}: {eurosIva(iva)}
          </p>
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-600 leading-relaxed">{nota}</p>
    </div>
  );
}

export default function DuesManeres() {
  const { t } = useTranslation("iva");
  return (
    <figure className="my-10" aria-label={t("preus.titol")}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Manera titol={t("preus.igual")} preu={100} nota={t("preus.igual_nota")} />
        <Manera titol={t("preus.puja")} preu={110} nota={t("preus.puja_nota")} bona />
      </div>
    </figure>
  );
}
