/**
 * «Quant representa en diners», dibuixat: un trimestre d'exemple. IVA cobrat − IVA que es desgrava
 * = el que es paga, i a sota d'on surt el que es desgrava (dues factures senceres i la de la llum,
 * per les nits llogades: 21,00 € × 20 ÷ 31 = 13,55 €; és el mateix exemple de «Així ho fa Hostly»).
 */
import { Equal, Minus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { eurosIva } from "@/lib/iva";

type Linia = { nom: string; com: string };
const IMPORTS = [50.4, 12.6, 13.55];

export default function CadaEuro() {
  const { t } = useTranslation("iva");
  const linies = t("euro.linies", { returnObjects: true }) as Linia[];

  return (
    <figure className="my-10 rounded-3xl border border-slate-200 bg-white p-5 sm:p-8">
      <p className="text-sm font-bold text-foreground mb-5">{t("euro.trimestre")}</p>
      <div className="grid items-stretch gap-2.5 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
        <Peca titol={t("euro.cobrat")} nota={t("euro.cobrat_nota")} import_={eurosIva(300)} />
        <Signe><Minus className="w-5 h-5" aria-label="menys" /></Signe>
        <Peca titol={t("euro.despeses")} nota={t("euro.despeses_nota")} import_={eurosIva(76.55)} />
        <Signe><Equal className="w-5 h-5" aria-label="igual a" /></Signe>
        <Peca titol={t("euro.pagar")} nota={t("euro.pagar_nota")} import_={eurosIva(223.45)} fosca />
      </div>

      {/* D'on surten els 76,55 € */}
      <div className="mt-6 border-t border-slate-100 pt-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 mb-2">{t("euro.linies_titol")}</p>
        <ul>
          {linies.map((l, i) => (
            <li key={l.nom} className="flex items-baseline justify-between gap-4 border-b border-slate-100 py-2.5 last:border-0">
              <span className="text-sm text-foreground">
                <span className="font-semibold">{l.nom}</span>
                <span className="text-slate-500"> · {l.com}</span>
              </span>
              <span className="text-sm font-semibold text-foreground tabular-nums whitespace-nowrap">{eurosIva(IMPORTS[i])}</span>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}

function Signe({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center justify-center text-slate-400 py-0.5">{children}</div>;
}

function Peca({ titol, nota, import_, fosca = false }: { titol: string; nota: string; import_: string; fosca?: boolean }) {
  return (
    <div className={fosca ? "rounded-2xl bg-foreground p-4 text-white" : "rounded-2xl bg-[#f8fafc] border border-slate-200 p-4"}>
      <p className={fosca ? "text-sm text-white/70" : "text-sm text-slate-500"}>{titol}</p>
      <p className={`mt-1 text-2xl font-bold tracking-tight tabular-nums ${fosca ? "text-white" : "text-foreground"}`}>{import_}</p>
      <p className={`mt-1.5 text-xs leading-snug ${fosca ? "text-white/60" : "text-slate-500"}`}>{nota}</p>
    </div>
  );
}
