/**
 * /iva-pisos-turisticos-ad — la porta de la pàgina de l'IVA per als anuncis (el Biel, 09-12-2026).
 * La pàgina és la mateixa, però es veu borrosa al darrere d'un formulari curt: nom, quants pisos i
 * telèfon. La idea és que el truquem per ajudar-lo (el Biel: «llegir la guia és de mentre que el
 * truquem»): en enviar-lo, «Fet. Et trucarem…» i el botó per llegir la guia, que la desbloqueja; aquell
 * navegador ja no ho torna a demanar.
 *
 * El contacte es desa com els altres del web (`web_leads`, origen `guia`, `answers.pagina` =
 * `iva-pisos-turisticos-ad`) i arriba al Biel al moment; a Meta compta com a `Lead`.
 */
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LangLink } from "@/i18n/LangLink";
import { useLang } from "@/i18n/useLang";
import { cn } from "@/lib/utils";
import { track } from "@/lib/analytics";
import { dadesRecordades, desaLead, recordaDades, telefonPerBD } from "@/lib/leads";

const CLAU_OBERTA = "hostly_iva_anunci_oberta";
const PISOS_MIN = 1;
const PISOS_MAX = 999;

export function portaOberta(): boolean {
  try {
    return localStorage.getItem(CLAU_OBERTA) === "1";
  } catch {
    return false;
  }
}

const camp =
  "w-full h-12 px-4 rounded-2xl border bg-white text-base text-foreground placeholder:text-slate-400 " +
  "transition-[border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-4 " +
  "focus-visible:ring-primary/15 focus-visible:border-primary";
const botoPisos =
  "shrink-0 w-12 h-12 rounded-2xl border border-slate-200 bg-white text-foreground inline-flex items-center justify-center " +
  "transition-colors duration-200 hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-none focus-visible:ring-4 " +
  "focus-visible:ring-primary/15 focus-visible:border-primary disabled:opacity-40 disabled:pointer-events-none";
const etiqueta = "block text-sm font-semibold text-foreground mb-1.5";

type Errors = { telefon?: string; nom?: string; general?: string };

export default function PortaAnunci({ onObre }: { onObre: () => void }) {
  const { t } = useTranslation("iva");
  const { t: tEmbut } = useTranslation("embut");
  const { lang } = useLang();

  const [recordades] = useState(dadesRecordades);
  const [nom, setNom] = useState(recordades.name ?? "");
  const [pisos, setPisos] = useState(String(recordades.pisos ?? PISOS_MIN));
  const [telefon, setTelefon] = useState(() => {
    const p = recordades.phone;
    return p ? (p.startsWith("34") ? p.slice(2) : `+${p}`) : "";
  });
  const nPisos = Math.min(PISOS_MAX, Math.max(PISOS_MIN, parseInt(pisos, 10) || PISOS_MIN));
  const posaPisos = (n: number) => setPisos(String(Math.min(PISOS_MAX, Math.max(PISOS_MIN, n))));

  const [errors, setErrors] = useState<Errors>({});
  const [desant, setDesant] = useState(false);
  const [fet, setFet] = useState(false);

  // Mentre la porta és tancada, la pàgina del darrere no es mou
  useEffect(() => {
    const abans = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = abans; };
  }, []);

  async function envia(e: FormEvent) {
    e.preventDefault();
    const tel = await telefonPerBD(telefon);
    const nous: Errors = {};
    if (nom.trim().length < 2) nous.nom = tEmbut("empezar.error.nombre");
    if (!tel) nous.telefon = tEmbut("empezar.error.telefono");
    setErrors(nous);
    if (Object.keys(nous).length) return;

    setDesant(true);
    const r = await desaLead(
      {
        phone: tel!, name: nom.trim(), source: "guia",
        answers: { pisos: nPisos, pagina: "iva-pisos-turisticos-ad" },
      },
      lang,
    );
    setDesant(false);
    if (!r.ok) {
      setErrors(r.motiu === "telefon" ? { telefon: tEmbut("empezar.error.telefono") } : { general: tEmbut("empezar.error.guardar") });
      return;
    }
    recordaDades({ phone: tel!, name: nom.trim(), pisos: nPisos });
    track("llamame_enviado", { location: "iva-anunci" });
    try { localStorage.setItem(CLAU_OBERTA, "1"); } catch { /* sense emmagatzematge: s'obre igualment */ }
    setFet(true);
  }

  // z-[55]: per sobre de la capçalera i per sota de l'avís de galetes (z-[60]), que s'ha de poder acceptar
  // perquè l'anunci compti el contacte
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="porta-titol"
      aria-describedby="porta-text"
      className="fixed inset-0 z-[55] flex items-center justify-center overflow-y-auto bg-white/30 p-3 backdrop-blur-[7px] sm:p-4"
    >
      <div className="my-auto w-full max-w-md rounded-3xl bg-white p-6 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.35)] ring-1 ring-slate-200 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">{t("porta.sobre")}</p>
        <h2 id="porta-titol" className="mt-2 text-2xl font-bold leading-tight tracking-tight text-foreground">
          {t("porta.titol")}
        </h2>
        {fet ? (
          <>
            <p id="porta-text" role="status" className="mt-5 flex items-start gap-3 text-base font-medium leading-relaxed text-foreground">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white">
                <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
              </span>
              {t("porta.fet")}
            </p>
            <button
              type="button"
              onClick={onObre}
              autoFocus
              className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 text-base font-semibold text-white transition-colors hover:bg-foreground/85"
            >
              {t("porta.llegir")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        ) : (
        <>
        <p id="porta-text" className="mt-2 text-base leading-relaxed text-slate-600">{t("porta.text")}</p>

        <form onSubmit={envia} noValidate className="mt-5 flex flex-col gap-3.5">
          <div>
            <label htmlFor="porta-nom" className={etiqueta}>{tEmbut("empezar.datos.nombre")}</label>
            <input
              id="porta-nom" type="text" autoComplete="name"
              value={nom}
              onChange={(e) => { setNom(e.target.value); setErrors((x) => ({ ...x, nom: undefined })); }}
              placeholder={tEmbut("empezar.datos.nombre_placeholder")}
              aria-invalid={!!errors.nom}
              aria-describedby={errors.nom ? "porta-nom-error" : undefined}
              className={cn(camp, errors.nom ? "border-rose-300" : "border-slate-200")}
            />
            {errors.nom && <p id="porta-nom-error" className="mt-1.5 text-sm text-rose-600">{errors.nom}</p>}
          </div>

          <div>
            <label htmlFor="porta-pisos" className={etiqueta}>{tEmbut("empezar.datos.pisos")}</label>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => posaPisos(nPisos - 1)} disabled={nPisos <= PISOS_MIN}
                aria-label={tEmbut("empezar.datos.pisos_menos")} aria-controls="porta-pisos" className={botoPisos}>
                <Minus className="w-5 h-5" />
              </button>
              <input
                id="porta-pisos" type="text" inputMode="numeric" pattern="[0-9]*"
                value={pisos}
                onChange={(e) => setPisos(e.target.value.replace(/\D/g, "").slice(0, 3))}
                onBlur={() => posaPisos(nPisos)}
                className={cn(camp, "min-w-0 flex-1 border-slate-200 text-center text-lg font-semibold tabular-nums")}
              />
              <button type="button" onClick={() => posaPisos(nPisos + 1)} disabled={nPisos >= PISOS_MAX}
                aria-label={tEmbut("empezar.datos.pisos_mas")} aria-controls="porta-pisos" className={botoPisos}>
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="porta-tel" className={etiqueta}>{tEmbut("empezar.datos.telefono")}</label>
            <input
              id="porta-tel" type="tel" inputMode="tel" autoComplete="tel"
              value={telefon}
              onChange={(e) => { setTelefon(e.target.value); setErrors((x) => ({ ...x, telefon: undefined })); }}
              placeholder={tEmbut("empezar.datos.telefono_placeholder")}
              aria-invalid={!!errors.telefon}
              aria-describedby={errors.telefon ? "porta-tel-error" : undefined}
              className={cn(camp, errors.telefon ? "border-rose-300" : "border-slate-200")}
            />
            {errors.telefon && <p id="porta-tel-error" className="mt-1.5 text-sm text-rose-600">{errors.telefon}</p>}
          </div>

          {errors.general && (
            <p role="alert" className="text-sm text-rose-700 bg-rose-50 rounded-2xl px-4 py-3">{errors.general}</p>
          )}

          <button
            type="submit"
            disabled={desant}
            className="mt-1 inline-flex h-12 w-full items-center justify-center rounded-full bg-primary px-6 text-base font-semibold text-white transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            {desant
              ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
              : t("porta.boto")}
          </button>
          <p className="text-xs leading-relaxed text-slate-500">
            {tEmbut("empezar.datos.privacidad_antes")}{" "}
            <LangLink to="/privacidad" className="underline underline-offset-2">{tEmbut("empezar.datos.privacidad_link")}</LangLink>.
          </p>
        </form>
        </>
        )}
      </div>
    </div>
  );
}
