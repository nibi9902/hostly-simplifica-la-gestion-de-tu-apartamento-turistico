/** «Què has de fer i quan», dibuixat: els tres moments (un cop, a cada estada, cada tres mesos). */
import { CalendarCheck, FileText, Landmark } from "lucide-react";
import { useTranslation } from "react-i18next";

type Pas = { quan: string; que: string; com: string };

const ICONES = [Landmark, FileText, CalendarCheck];

export default function AnyDelPis() {
  const { t } = useTranslation("iva");
  const passos = t("any.passos", { returnObjects: true }) as Pas[];

  return (
    <figure className="my-10">
      <ol className="grid gap-3 sm:grid-cols-3">
        {passos.map((p, i) => {
          const Icona = ICONES[i];
          return (
            <li key={p.que} className="relative flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-5 sm:block">
              <div className="flex items-center justify-between sm:mb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f1f5f9] text-foreground">
                  <Icona className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="hidden text-3xl font-bold tracking-tight text-slate-200 sm:block" aria-hidden="true">{i + 1}</span>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{p.quan}</p>
                <p className="mt-1 text-lg font-bold tracking-tight text-foreground leading-snug">{p.que}</p>
                <p className="mt-0.5 text-sm text-slate-500">{p.com}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
