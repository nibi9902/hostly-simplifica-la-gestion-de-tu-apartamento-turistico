/**
 * «La factura», dibuixada: una factura d'exemple amb sis números a sobre i, al costat, què és
 * cadascun. Els imports són els de l'exemple de la pàgina: 500 € d'allotjament + 10 € de taxa.
 */
import { useTranslation } from "react-i18next";
import { eurosIva } from "@/lib/iva";

type Nota = { titol: string; text: string };

function Num({ n }: { n: number }) {
  return (
    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white" aria-hidden="true">
      {n}
    </span>
  );
}

export default function FacturaDibuixada() {
  const { t } = useTranslation("iva");
  const notes = t("factura.notes", { returnObjects: true }) as Nota[];
  const emissor = t("factura.full.emissor", { returnObjects: true }) as string[];
  const hoste = t("factura.full.hoste", { returnObjects: true }) as string[];

  return (
    <figure className="my-10 rounded-3xl border border-slate-200 bg-[#f8fafc] p-5 sm:p-8" aria-label={t("factura.titol")}>
      <p className="text-sm font-bold text-foreground mb-5">{t("factura.titol")}</p>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-8">
        {/* El full */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_-12px_rgba(15,23,42,0.12)]">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{t("factura.full.factura")}</p>
              <p className="mt-0.5 text-xl font-bold tracking-tight text-foreground">{t("factura.full.numero")}</p>
              <p className="text-sm text-slate-500">{t("factura.full.data")}</p>
            </div>
            <Num n={1} />
          </div>

          <div className="grid gap-4 py-4 border-b border-slate-100 sm:grid-cols-2">
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                {t("factura.full.de")} <Num n={2} />
              </p>
              <p className="mt-1.5 text-sm font-semibold text-foreground">{emissor[0]}</p>
              {emissor.slice(1).map((l) => <p key={l} className="text-sm text-slate-500 leading-snug">{l}</p>)}
            </div>
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                {t("factura.full.per_a")} <Num n={3} />
              </p>
              <p className="mt-1.5 text-sm font-semibold text-foreground">{hoste[0]}</p>
              {hoste.slice(1).map((l) => <p key={l} className="text-sm text-slate-500 leading-snug">{l}</p>)}
            </div>
          </div>

          <div className="py-4 border-b border-slate-100 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-sm font-semibold text-foreground">{t("factura.full.concepte")} <Num n={4} /></p>
                <p className="text-sm text-slate-500 leading-snug">{t("factura.full.concepte_detall")}</p>
              </div>
              <p className="text-sm font-semibold text-foreground tabular-nums whitespace-nowrap">{eurosIva(500)}</p>
            </div>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-sm font-semibold text-foreground">{t("factura.full.taxa")} <Num n={5} /></p>
                <p className="text-sm text-slate-500 leading-snug">{t("factura.full.taxa_detall")}</p>
              </div>
              <p className="text-sm font-semibold text-foreground tabular-nums whitespace-nowrap">{eurosIva(10)}</p>
            </div>
          </div>

          <div className="pt-4 space-y-1.5">
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span className="flex items-center gap-2">{t("factura.full.base")} <Num n={6} /></span>
              <span className="tabular-nums">{eurosIva(510)}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-primary font-medium">
              <span>{t("factura.full.iva")}</span>
              <span className="tabular-nums">{eurosIva(51)}</span>
            </div>
            <div className="flex items-center justify-between pt-2 text-lg font-bold tracking-tight text-foreground">
              <span>{t("factura.full.total")}</span>
              <span className="tabular-nums">{eurosIva(561)}</span>
            </div>
          </div>
        </div>

        {/* Què és cada número */}
        <ol className="flex flex-col gap-4 self-center">
          {notes.map((n, i) => (
            <li key={n.titol} className="flex gap-3">
              <Num n={i + 1} />
              <div>
                <p className="text-sm font-bold text-foreground leading-6">{n.titol}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{n.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
