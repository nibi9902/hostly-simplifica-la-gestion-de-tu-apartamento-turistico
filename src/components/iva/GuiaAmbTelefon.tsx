/**
 * «T'ajudem a fer-ho, pas a pas» — la guia del 036 i del 303 és per a la gent que ja és dins de
 * Hostly (decisió del Biel, 07-12-2026): qui la vol des de la web deixa les seves dades i el truquem.
 * S'obre una finestra amb la guia al fons, desenfocada (el desenfocat va dins de la imatge: el
 * fitxer que es publica no es pot llegir), i el formulari al davant.
 *
 * Les quatre dades són les mateixes de /empezar (telèfon, nom, correu i quants pisos), amb les
 * mateixes etiquetes i errors: és el que necessita el CRM per poder trucar. El contacte es desa
 * com els altres del web (`web_leads`, origen `guia`) i arriba al Biel al moment.
 */
import { useState, type FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, Minus, Plus, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LangLink } from "@/i18n/LangLink";
import { useLang } from "@/i18n/useLang";
import { cn } from "@/lib/utils";
import { track } from "@/lib/analytics";
import { correuValid, dadesRecordades, desaLead, recordaDades, telefonPerBD } from "@/lib/leads";
import guia036 from "@/assets/iva/guia-036.jpg";
import guia303 from "@/assets/iva/guia-303.jpg";

export type QuinaGuia = "036" | "303" | "tot";

const FONS: Record<QuinaGuia, string> = { "036": guia036, "303": guia303, tot: guia036 };
const PISOS_MIN = 1;
const PISOS_MAX = 999;

const camp =
  "w-full h-12 px-4 rounded-2xl border bg-white text-base text-foreground placeholder:text-slate-400 " +
  "transition-[border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-4 " +
  "focus-visible:ring-primary/15 focus-visible:border-primary";
const botoPisos =
  "shrink-0 w-12 h-12 rounded-2xl border border-slate-200 bg-white text-foreground inline-flex items-center justify-center " +
  "transition-colors duration-200 hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-none focus-visible:ring-4 " +
  "focus-visible:ring-primary/15 focus-visible:border-primary disabled:opacity-40 disabled:pointer-events-none";
const etiqueta = "block text-sm font-semibold text-foreground mb-1.5";

type Errors = { telefon?: string; nom?: string; correu?: string; general?: string };

export default function GuiaAmbTelefon({ guia, onTanca }: { guia: QuinaGuia | null; onTanca: () => void }) {
  const { t } = useTranslation("iva");
  const { t: tEmbut } = useTranslation("embut");
  const { lang } = useLang();

  const [recordades] = useState(dadesRecordades);
  const [telefon, setTelefon] = useState(() => {
    const p = recordades.phone;
    return p ? (p.startsWith("34") ? p.slice(2) : `+${p}`) : "";
  });
  const [nom, setNom] = useState(recordades.name ?? "");
  const [correu, setCorreu] = useState(recordades.email ?? "");
  const [pisos, setPisos] = useState(String(recordades.pisos ?? PISOS_MIN));
  const nPisos = Math.min(PISOS_MAX, Math.max(PISOS_MIN, parseInt(pisos, 10) || PISOS_MIN));
  const posaPisos = (n: number) => setPisos(String(Math.min(PISOS_MAX, Math.max(PISOS_MIN, n))));

  const [errors, setErrors] = useState<Errors>({});
  const [desant, setDesant] = useState(false);
  const [fet, setFet] = useState(false);

  // Mentre es tanca, la finestra encara es veu: es recorda l'última guia perquè el text no salti
  const [ultima, setUltima] = useState<QuinaGuia>("036");
  if (guia && guia !== ultima) setUltima(guia);
  const quina = guia ?? ultima;

  async function envia(e: FormEvent) {
    e.preventDefault();
    const tel = await telefonPerBD(telefon);
    const nous: Errors = {};
    if (!tel) nous.telefon = tEmbut("empezar.error.telefono");
    if (nom.trim().length < 2) nous.nom = tEmbut("empezar.error.nombre");
    if (!correuValid(correu)) nous.correu = tEmbut("empezar.error.correo");
    setErrors(nous);
    if (Object.keys(nous).length) return;

    setDesant(true);
    const r = await desaLead(
      {
        phone: tel!, name: nom.trim(), email: correu.trim(), source: "guia",
        answers: { pisos: nPisos, pagina: "iva-pisos-turisticos", guia: quina },
      },
      lang,
    );
    setDesant(false);
    if (!r.ok) {
      setErrors(r.motiu === "telefon" ? { telefon: tEmbut("empezar.error.telefono") } : { general: tEmbut("empezar.error.guardar") });
      return;
    }
    recordaDades({ phone: tel!, name: nom.trim(), email: correu.trim(), pisos: nPisos });
    track("llamame_enviado", { location: `iva-guia-${quina}` });
    setFet(true);
  }

  return (
    <Dialog.Root open={guia !== null} onOpenChange={(o) => { if (!o) onTanca(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-[#0f172a]/55 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-[81] flex h-[min(92dvh,780px)] w-[min(94vw,1040px)] -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-3xl bg-white shadow-2xl focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
        >
          {/* La guia, al fons i desenfocada */}
          <img src={FONS[quina]} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover object-top" />
          <div className="absolute inset-0 bg-white/55" aria-hidden="true" />

          <Dialog.Close
            className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm ring-1 ring-slate-200 transition-colors hover:text-foreground sm:right-4 sm:top-4"
            aria-label={t("guia.tanca")}
          >
            <X className="h-5 w-5" />
          </Dialog.Close>

          {/* El formulari, al davant (si no hi cap, llisca dins seu) */}
          <div className="relative mx-3 max-h-[calc(100%-1.5rem)] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.35)] ring-1 ring-slate-200 sm:mx-4 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">{t("guia.sobre")}</p>
            <Dialog.Title className="mt-2 pr-8 text-2xl font-bold leading-tight tracking-tight text-foreground">
              {t(`guia.titol_${quina}`)}
            </Dialog.Title>

            {fet ? (
              <p role="status" className="mt-5 flex items-start gap-3 text-base font-medium leading-relaxed text-foreground">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                </span>
                {t("guia.fet")}
              </p>
            ) : (
              <>
                <Dialog.Description className="mt-2 text-base leading-relaxed text-slate-600">
                  {t("guia.text")}
                </Dialog.Description>
                <form onSubmit={envia} noValidate className="mt-5 flex flex-col gap-3.5">
                  <div>
                    <label htmlFor="iva-tel" className={etiqueta}>{tEmbut("empezar.datos.telefono")}</label>
                    <input
                      id="iva-tel" type="tel" inputMode="tel" autoComplete="tel"
                      value={telefon}
                      onChange={(e) => { setTelefon(e.target.value); setErrors((x) => ({ ...x, telefon: undefined })); }}
                      placeholder={tEmbut("empezar.datos.telefono_placeholder")}
                      aria-invalid={!!errors.telefon}
                      aria-describedby={errors.telefon ? "iva-tel-error" : undefined}
                      className={cn(camp, errors.telefon ? "border-rose-300" : "border-slate-200")}
                    />
                    {errors.telefon && <p id="iva-tel-error" className="mt-1.5 text-sm text-rose-600">{errors.telefon}</p>}
                  </div>

                  <div>
                    <label htmlFor="iva-nom" className={etiqueta}>{tEmbut("empezar.datos.nombre")}</label>
                    <input
                      id="iva-nom" type="text" autoComplete="name"
                      value={nom}
                      onChange={(e) => { setNom(e.target.value); setErrors((x) => ({ ...x, nom: undefined })); }}
                      placeholder={tEmbut("empezar.datos.nombre_placeholder")}
                      aria-invalid={!!errors.nom}
                      aria-describedby={errors.nom ? "iva-nom-error" : undefined}
                      className={cn(camp, errors.nom ? "border-rose-300" : "border-slate-200")}
                    />
                    {errors.nom && <p id="iva-nom-error" className="mt-1.5 text-sm text-rose-600">{errors.nom}</p>}
                  </div>

                  <div>
                    <label htmlFor="iva-correu" className={etiqueta}>{tEmbut("empezar.datos.correo")}</label>
                    <input
                      id="iva-correu" type="email" inputMode="email" autoComplete="email"
                      value={correu}
                      onChange={(e) => { setCorreu(e.target.value); setErrors((x) => ({ ...x, correu: undefined })); }}
                      placeholder={tEmbut("empezar.datos.correo_placeholder")}
                      aria-invalid={!!errors.correu}
                      aria-describedby={errors.correu ? "iva-correu-error" : undefined}
                      className={cn(camp, errors.correu ? "border-rose-300" : "border-slate-200")}
                    />
                    {errors.correu && <p id="iva-correu-error" className="mt-1.5 text-sm text-rose-600">{errors.correu}</p>}
                  </div>

                  <div>
                    <label htmlFor="iva-pisos" className={etiqueta}>{tEmbut("empezar.datos.pisos")}</label>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => posaPisos(nPisos - 1)} disabled={nPisos <= PISOS_MIN}
                        aria-label={tEmbut("empezar.datos.pisos_menos")} aria-controls="iva-pisos" className={botoPisos}>
                        <Minus className="w-5 h-5" />
                      </button>
                      <input
                        id="iva-pisos" type="text" inputMode="numeric" pattern="[0-9]*"
                        value={pisos}
                        onChange={(e) => setPisos(e.target.value.replace(/\D/g, "").slice(0, 3))}
                        onBlur={() => posaPisos(nPisos)}
                        className={cn(camp, "min-w-0 flex-1 border-slate-200 text-center text-lg font-semibold tabular-nums")}
                      />
                      <button type="button" onClick={() => posaPisos(nPisos + 1)} disabled={nPisos >= PISOS_MAX}
                        aria-label={tEmbut("empezar.datos.pisos_mas")} aria-controls="iva-pisos" className={botoPisos}>
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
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
                      : t("guia.boto")}
                  </button>
                  <p className="text-xs leading-relaxed text-slate-500">
                    {tEmbut("empezar.datos.privacidad_antes")}{" "}
                    <LangLink to="/privacidad" className="underline underline-offset-2">{tEmbut("empezar.datos.privacidad_link")}</LangLink>.
                  </p>
                </form>
              </>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
