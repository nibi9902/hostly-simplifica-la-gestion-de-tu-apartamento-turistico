/**
 * /empezar — l'única porta del web (redisseny d'octubre 2026).
 *
 * Tres passos, una pregunta per pantalla:
 *   1. Les dades: telèfon primer, nom, correu i quants pisos gestiona (un número amb − i +; el
 *      Biel, 17-10: saber-ho abans del pla, dins d'aquest mateix pas). Es desen abans de continuar:
 *      si marxa al pas 2, el Biel ja té el telèfon (avís a Telegram en menys d'un minut). Els pisos
 *      van a `answers.pisos` i surten a l'avís («pisos = 3»).
 *   2. Què necessita: «Solo el check-in y la policía» (gratis) o «Hostly completo».
 *   3. Gratis → crea el compte a l'app (`/signup?pla=gratuit`, ja existeix des del 7-10).
 *      Complet → «Te llamaremos»: ja tenim el telèfon i li truquem nosaltres, sense triar dia ni hora
 *      (el Biel, 28-12: «que no posi la cita, que directament posi les dades i el trucarem»). Qui vol la
 *      trucada de seguida té «Llamadme ahora».
 * Cada pas té «Atrás».
 *
 * Decisions del Biel (09-10-2026): un sol botó «Empezar» a tota la web; la demo no va
 * de primeres sinó al final del recorregut; el telèfon abans que el correu; la demo
 * no pot prometre «con tus pisos» (caldria connectar-los).
 */
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Minus, Phone, Plus, ShieldCheck, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import SEO from "@/components/SEO";
import { LangLink } from "@/i18n/LangLink";
import { useLang } from "@/i18n/useLang";
import hostlyMarca from "@/assets/hostly-marca.webp";
import { cn } from "@/lib/utils";
import { track } from "@/lib/analytics";
import { correuValid, dadesRecordades, desaLead, recordaDades, telefonPerBD } from "@/lib/leads";
import { trucadaDema } from "@/lib/demo";
import { urlAlta, type EstatEmpezar } from "@/lib/empezar";

type Pas = "datos" | "plan" | "gratis" | "trucarem" | "trucant";
const NUM_PAS: Record<Pas, number> = { datos: 1, plan: 2, gratis: 3, trucarem: 3, trucant: 3 };
const TOTAL_PASSOS = 3;
/** Quants pisos es poden dir (del primer al darrer). */
const PISOS_MIN = 1;
const PISOS_MAX = 999;

const CLAU_DESDE = "hostly_empezar_desde";
const ease = [0.22, 1, 0.36, 1] as const;

const camp =
  "w-full h-14 px-5 rounded-2xl border bg-white text-base text-foreground placeholder:text-slate-400 " +
  "transition-[border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-4 " +
  "focus-visible:ring-primary/15 focus-visible:border-primary";
const botoPrimari =
  "inline-flex items-center justify-center gap-2 h-14 px-8 rounded-full bg-primary text-primary-foreground " +
  "font-semibold text-base transition-all duration-200 hover:-translate-y-0.5 " +
  "hover:shadow-[0_10px_28px_hsl(var(--primary)/0.30)] active:scale-[0.98] focus-visible:outline-none " +
  "focus-visible:ring-4 focus-visible:ring-primary/25 disabled:opacity-60 disabled:pointer-events-none";
/** Els botons − i + del nombre de pisos: de la mateixa alçada que els camps. */
const botoPisos =
  "shrink-0 w-14 h-14 rounded-2xl border border-slate-200 bg-white text-foreground inline-flex items-center justify-center " +
  "transition-colors duration-200 hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-none focus-visible:ring-4 " +
  "focus-visible:ring-primary/15 focus-visible:border-primary disabled:opacity-40 disabled:pointer-events-none";

/** El telèfon, per llegir-lo: «612 34 56 78» si és d'aquí; si no, tal com l'han escrit. */
function telefonVisible(t: string): string {
  const d = t.replace(/\D/g, "");
  const nacional = d.length === 11 && d.startsWith("34") ? d.slice(2) : d.length === 9 ? d : null;
  return nacional ? nacional.replace(/(\d{3})(\d{2})(\d{2})(\d{2})/, "$1 $2 $3 $4") : t.trim();
}

function llegeixDesde(estat: unknown): string | undefined {
  const des = (estat as EstatEmpezar | null)?.desde;
  try {
    if (des) sessionStorage.setItem(CLAU_DESDE, des);
    return des ?? sessionStorage.getItem(CLAU_DESDE) ?? undefined;
  } catch {
    return des;
  }
}

export default function Empezar() {
  const { t } = useTranslation("embut");
  const { lang, localized } = useLang();
  const location = useLocation();
  const navigate = useNavigate();
  const reduir = useReducedMotion();
  const desde = useMemo(() => llegeixDesde(location.state), [location.state]);

  const recordades = useMemo(() => dadesRecordades(), []);
  const [pas, setPas] = useState<Pas>("datos");
  const [telefon, setTelefon] = useState(recordades.phone ? `+${recordades.phone}` : "");
  const [nom, setNom] = useState(recordades.name ?? "");
  const [correu, setCorreu] = useState(recordades.email ?? "");
  const [errors, setErrors] = useState<{ telefon?: string; nom?: string; correu?: string; general?: string }>({});
  // El número es pot escriure o canviar amb − i +; en sortir del camp, es posa entre 1 i 999
  const [pisos, setPisos] = useState(String(recordades.pisos ?? PISOS_MIN));
  const nPisos = Math.min(PISOS_MAX, Math.max(PISOS_MIN, parseInt(pisos, 10) || PISOS_MIN));
  const posaPisos = (n: number) => setPisos(String(Math.min(PISOS_MAX, Math.max(PISOS_MIN, n))));
  const [desant, setDesant] = useState(false);

  // De 21:00 a 9:00 (Madrid), «Llamadme mañana»: es torna a mirar a cada pas
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const dema = useMemo(() => trucadaDema(), [pas]);

  const titolRef = useRef<HTMLHeadingElement>(null);
  const primerNom = nom.trim().split(/\s+/)[0] ?? "";

  // Cada pas nou: el focus al títol (lector de pantalla) i a dalt de tot.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: reduir ? "auto" : "smooth" });
    if (pas !== "datos") titolRef.current?.focus({ preventScroll: true });
  }, [pas, reduir]);

  const anim = reduir
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -10 } };

  async function enviaDades(e: FormEvent) {
    e.preventDefault();
    const tel = await telefonPerBD(telefon);
    const nous: typeof errors = {};
    if (!tel) nous.telefon = t("empezar.error.telefono");
    if (nom.trim().length < 2) nous.nom = t("empezar.error.nombre");
    if (!correuValid(correu)) nous.correu = t("empezar.error.correo");
    setErrors(nous);
    if (Object.keys(nous).length) return;

    setDesant(true);
    const r = await desaLead(
      { phone: tel!, name: nom.trim(), email: correu.trim(), source: "empezar", answers: { pisos: nPisos } },
      lang,
      desde,
    );
    setDesant(false);
    if (!r.ok) {
      setErrors(r.motiu === "telefon" ? { telefon: t("empezar.error.telefono") } : { general: t("empezar.error.guardar") });
      return;
    }
    recordaDades({ phone: tel!, name: nom.trim(), email: correu.trim(), pisos: nPisos });
    track("empezar_datos", { location: desde ?? "directe" });
    setPas("plan");
  }

  async function triaPla(pla: "gratis" | "completo") {
    track("empezar_plan", { variant: pla });
    if (pla === "gratis") {
      // No fa esperar: el pla és secundari i `desaLead` ja reintenta.
      void desaLead({ plan: pla }, lang, desde);
      setErrors({});
      setPas("gratis");
      return;
    }
    // El Complet sí que espera: sense el pla desat no surt l'avís a l'equip, i aquí prometem que li trucarem
    setDesant(true);
    const r = await desaLead({ plan: pla }, lang, desde);
    setDesant(false);
    if (!r.ok) {
      setErrors({ general: t("empezar.error.guardar") });
      return;
    }
    setErrors({});
    setPas("trucarem");
  }

  // «Ara et truquem»: es desa com una trucada per ara mateix (o, fora d'hores, per a les 9 del matí), i la
  // BD avisa per Telegram com una demo
  async function trucaAra() {
    setDesant(true);
    const r = await desaLead(
      { plan: "completo", demo_slot: dema ?? new Date().toISOString(), answers: { trucar: dema ? "demà" : "ara" } },
      lang,
      desde,
    );
    setDesant(false);
    if (!r.ok) {
      setErrors({ general: t("empezar.error.guardar") });
      return;
    }
    setErrors({});
    track("demo_solicitada", { variant: dema ? "dema" : "ara" });
    setPas("trucant");
  }

  /** D'on surten els textos del pas 3 del Complet. */
  const textos = pas === "trucant" ? (dema ? "empezar.trucant_dema" : "empezar.trucant") : "empezar.trucarem";

  // Tots els passos es poden desfer, també després de demanar la trucada (el Biel, 13-10)
  const enrere: Partial<Record<Pas, Pas>> = { plan: "datos", gratis: "plan", trucarem: "plan", trucant: "trucarem" };

  /**
   * «Atrás» al primer pas (el Biel, 16-10-2026: s'havia de fer amb el botó del navegador). Si ve
   * d'una pàgina de la web, hi torna de veritat (a la mateixa altura); si ha entrat directe
   * (un anunci, un enllaç), a la pàgina d'on venia l'última vegada o a la portada.
   */
  function tornaDOnVenia() {
    const ambEstat = Boolean((location.state as EstatEmpezar | null)?.desde);
    if (ambEstat && window.history.length > 1) navigate(-1);
    else navigate(desde ?? localized("/"));
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO title={t("empezar.meta_title")} description={t("empezar.meta_desc")} path="/empezar" noindex />

      {/* Capçal mínim: on ets i com tornar. Res més que distregui. */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-md border-b border-slate-100">
        <div className="contenidor h-16 flex items-center justify-between gap-4">
          {/* el mateix logotip que el capçal de la web */}
          <LangLink to="/" className="flex items-center shrink-0 max-md:min-h-11" aria-label={t("empezar.inicio")}>
            <img src={hostlyMarca} alt="" width={160} height={24} className="h-6 w-auto" />
          </LangLink>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="text-xs font-medium text-muted-foreground tabular-nums whitespace-nowrap">
              {t("empezar.paso", { n: NUM_PAS[pas] })}
            </span>
            <div className="flex gap-1.5" aria-hidden="true">
              {Array.from({ length: TOTAL_PASSOS }, (_, i) => i + 1).map((n) => (
                <span
                  key={n}
                  className={cn(
                    "h-1.5 w-3 sm:w-7 rounded-full transition-colors duration-300",
                    n <= NUM_PAS[pas] ? "bg-primary" : "bg-slate-200",
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* A l'ordinador: el pas a l'esquerra (a la línia del logotip) i, al costat, com va tot plegat */}
      <main className="flex-1 contenidor pt-10 sm:pt-16 pb-20 lg:grid lg:grid-cols-12 lg:gap-16 lg:items-start">
        <div className="w-full max-w-xl lg:col-span-6 xl:col-span-5">
        {(enrere[pas] || pas === "datos") && (
          <button
            type="button"
            onClick={() => { setErrors({}); if (pas === "datos") tornaDOnVenia(); else setPas(enrere[pas]!); }}
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-md:min-h-11 max-md:-mt-3 max-md:mb-3"
          >
            <ArrowLeft className="w-4 h-4" />
            {t("empezar.atras")}
          </button>
        )}

        <AnimatePresence mode="wait">
          {/* ── 1 · Les dades ─────────────────────────────────────────── */}
          {pas === "datos" && (
            <motion.section key="datos" {...anim} transition={{ duration: 0.25, ease }}>
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-3">
                {t("empezar.datos.titulo")}
              </h1>
              <p className="text-lg text-muted-foreground mb-10">{t("empezar.datos.subtitulo")}</p>

              <form onSubmit={enviaDades} noValidate className="flex flex-col gap-5">
                <div>
                  <label htmlFor="emp-tel" className="block text-sm font-semibold text-foreground mb-2">
                    {t("empezar.datos.telefono")}
                  </label>
                  <input
                    id="emp-tel"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    autoFocus
                    value={telefon}
                    onChange={(e) => { setTelefon(e.target.value); setErrors((x) => ({ ...x, telefon: undefined })); }}
                    placeholder={t("empezar.datos.telefono_placeholder")}
                    aria-invalid={!!errors.telefon}
                    aria-describedby={errors.telefon ? "emp-tel-error" : undefined}
                    className={cn(camp, errors.telefon ? "border-rose-300" : "border-slate-200")}
                  />
                  {/* Sense «per a què el volem» (el Biel, 16-10): explicar-ho li dona importància, i es nota. */}
                  {errors.telefon && <p id="emp-tel-error" className="mt-2 text-sm text-rose-600">{errors.telefon}</p>}
                </div>

                <div>
                  <label htmlFor="emp-nom" className="block text-sm font-semibold text-foreground mb-2">
                    {t("empezar.datos.nombre")}
                  </label>
                  <input
                    id="emp-nom"
                    type="text"
                    autoComplete="name"
                    value={nom}
                    onChange={(e) => { setNom(e.target.value); setErrors((x) => ({ ...x, nom: undefined })); }}
                    placeholder={t("empezar.datos.nombre_placeholder")}
                    aria-invalid={!!errors.nom}
                    aria-describedby={errors.nom ? "emp-nom-error" : undefined}
                    className={cn(camp, errors.nom ? "border-rose-300" : "border-slate-200")}
                  />
                  {errors.nom && <p id="emp-nom-error" className="mt-2 text-sm text-rose-600">{errors.nom}</p>}
                </div>

                <div>
                  <label htmlFor="emp-correu" className="block text-sm font-semibold text-foreground mb-2">
                    {t("empezar.datos.correo")}
                  </label>
                  <input
                    id="emp-correu"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={correu}
                    onChange={(e) => { setCorreu(e.target.value); setErrors((x) => ({ ...x, correu: undefined })); }}
                    placeholder={t("empezar.datos.correo_placeholder")}
                    aria-invalid={!!errors.correu}
                    aria-describedby={errors.correu ? "emp-correu-error" : undefined}
                    className={cn(camp, errors.correu ? "border-rose-300" : "border-slate-200")}
                  />
                  {errors.correu && <p id="emp-correu-error" className="mt-2 text-sm text-rose-600">{errors.correu}</p>}
                </div>

                <div>
                  <label htmlFor="emp-pisos" className="block text-sm font-semibold text-foreground mb-2">
                    {t("empezar.datos.pisos")}
                  </label>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => posaPisos(nPisos - 1)} disabled={nPisos <= PISOS_MIN}
                      aria-label={t("empezar.datos.pisos_menos")} aria-controls="emp-pisos" className={botoPisos}>
                      <Minus className="w-5 h-5" />
                    </button>
                    <input
                      id="emp-pisos"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={pisos}
                      onChange={(e) => setPisos(e.target.value.replace(/\D/g, "").slice(0, 3))}
                      onBlur={() => posaPisos(nPisos)}
                      className={cn(camp, "min-w-0 flex-1 border-slate-200 text-center text-lg font-semibold tabular-nums")}
                    />
                    <button type="button" onClick={() => posaPisos(nPisos + 1)} disabled={nPisos >= PISOS_MAX}
                      aria-label={t("empezar.datos.pisos_mas")} aria-controls="emp-pisos" className={botoPisos}>
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {errors.general && (
                  <p role="alert" className="text-sm text-rose-700 bg-rose-50 rounded-2xl px-4 py-3">{errors.general}</p>
                )}

                <button type="submit" disabled={desant} className={cn(botoPrimari, "w-full mt-2")}>
                  {desant ? (
                    <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" aria-label={t("empezar.datos.continuar")} />
                  ) : (
                    <>
                      {t("empezar.datos.continuar")}
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>

                <p className="text-xs text-muted-foreground text-center">
                  {t("empezar.datos.privacidad_antes")}{" "}
                  <LangLink to="/privacidad" className="underline underline-offset-2 hover:text-foreground">
                    {t("empezar.datos.privacidad_link")}
                  </LangLink>
                  .
                </p>
              </form>
            </motion.section>
          )}

          {/* ── 2 · Què necessita ─────────────────────────────────────── */}
          {pas === "plan" && (
            <motion.section key="plan" {...anim} transition={{ duration: 0.25, ease }}>
              <h1 ref={titolRef} tabIndex={-1} className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-3 focus:outline-none">
                {t("empezar.plan.titulo")}
              </h1>
              <p className="text-lg text-muted-foreground mb-8">{t("empezar.plan.subtitulo")}</p>

              <div className="flex flex-col gap-4">
                <button
                  type="button"
                  disabled={desant}
                  onClick={() => triaPla("completo")}
                  className="group relative text-left rounded-3xl p-6 sm:p-7 text-white overflow-hidden bg-gradient-to-br from-[hsl(var(--dark-blue))] to-[hsl(var(--primary))] shadow-[0_14px_40px_hsl(var(--primary)/0.25)] transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
                >
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className="text-xl font-bold tracking-tight">{t("empezar.plan.completo_nombre")}</span>
                    <span className="text-[11px] max-md:text-xs font-bold uppercase tracking-wider bg-white/15 rounded-full px-2.5 py-1">
                      {t("empezar.plan.recomendado")}
                    </span>
                  </div>
                  <p className="text-sm text-white/85 mb-5">{t("empezar.plan.completo_precio")}</p>
                  <ul className="flex flex-col gap-2 mb-6">
                    {(t("empezar.plan.completo_items", { returnObjects: true }) as string[]).map((x) => (
                      <li key={x} className="flex items-start gap-2.5 text-sm text-white/95">
                        <Check className="w-4 h-4 mt-0.5 shrink-0" strokeWidth={3} />
                        {x}
                      </li>
                    ))}
                  </ul>
                  <span className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-white text-[hsl(var(--dark-blue))] font-semibold text-sm">
                    {t("empezar.plan.elegir")}
                    {desant ? (
                      <span className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" aria-hidden="true" />
                    ) : (
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={desant}
                  onClick={() => triaPla("gratis")}
                  className="group text-left rounded-3xl p-6 sm:p-7 bg-white border border-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_30px_rgba(15,23,42,0.06)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20"
                >
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className="text-xl font-bold tracking-tight text-foreground">{t("empezar.plan.gratis_nombre")}</span>
                    <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                  </div>
                  <p className="text-sm font-semibold text-emerald-700 mb-5">{t("empezar.plan.gratis_precio")}</p>
                  <ul className="flex flex-col gap-2 mb-6">
                    {(t("empezar.plan.gratis_items", { returnObjects: true }) as string[]).map((x) => (
                      <li key={x} className="flex items-start gap-2.5 text-sm text-foreground/85">
                        <Check className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" strokeWidth={3} />
                        {x}
                      </li>
                    ))}
                  </ul>
                  <span className="inline-flex items-center gap-2 h-11 px-6 rounded-full border border-slate-200 text-foreground font-semibold text-sm group-hover:bg-slate-50 transition-colors">
                    {t("empezar.plan.elegir")}
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </button>
              </div>

              {errors.general && (
                <p role="alert" className="mt-6 text-sm text-rose-700 bg-rose-50 rounded-2xl px-4 py-3">{errors.general}</p>
              )}
            </motion.section>
          )}

          {/* ── 3a · Gratis: crear el compte a l'app ─────────────────────── */}
          {pas === "gratis" && (
            <motion.section key="gratis" {...anim} transition={{ duration: 0.25, ease }} className="text-center sm:text-left">
              <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mb-6 mx-auto sm:mx-0">
                <Check className="w-7 h-7 text-emerald-600" strokeWidth={2.5} />
              </div>
              <h1 ref={titolRef} tabIndex={-1} className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-3 focus:outline-none">
                {t("empezar.gratis.titulo", { nombre: primerNom })}
              </h1>
              <p className="text-lg text-muted-foreground mb-8">{t("empezar.gratis.subtitulo")}</p>
              <a
                href={urlAlta("gratuit", { nom, telefon, correu, lang })}
                onClick={() => {
                  track("empezar_cuenta", { variant: "gratis" });
                  // el pla, un altre cop: si el desat del pas 2 hagués fallat, sense pla no arriba cap avís
                  void desaLead({ plan: "gratis" }, lang, desde);
                }}
                className={cn(botoPrimari, "w-full sm:w-auto")}
              >
                {t("empezar.gratis.boton")}
                <ArrowRight className="w-5 h-5" />
              </a>
              <p className="mt-4 text-sm text-muted-foreground">{t("empezar.gratis.nota")}</p>
            </motion.section>
          )}

          {/* ── 3b · Complet: li trucarem (i, si vol, ara mateix) ───────────── */}
          {(pas === "trucarem" || pas === "trucant") && (
            <motion.section key={pas} {...anim} transition={{ duration: 0.25, ease }}>
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <Phone className="w-7 h-7 text-primary" strokeWidth={2.2} />
              </div>
              <h1 ref={titolRef} tabIndex={-1} className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-3 focus:outline-none">
                {primerNom ? t(`${textos}.titulo`, { nombre: primerNom }) : t(`${textos}.titulo_sense_nom`)}
              </h1>
              <p className="text-lg text-muted-foreground mb-8">{t(`${textos}.texto`, { telefon: telefonVisible(telefon) })}</p>

              {pas === "trucarem" && (
                <div className="mb-10">
                  <button
                    type="button"
                    onClick={trucaAra}
                    disabled={desant}
                    className="w-full h-14 rounded-full border border-slate-200 bg-white text-base font-semibold text-foreground hover:bg-slate-50 transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {desant ? (
                      <span className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" aria-hidden="true" />
                    ) : (
                      <Phone className="w-5 h-5" />
                    )}
                    {t(dema ? "empezar.demo.dema" : "empezar.demo.ara")}
                  </button>
                  <p className="mt-3 text-sm text-muted-foreground text-center">{t(dema ? "empezar.trucarem.dema_nota" : "empezar.trucarem.ara_nota")}</p>
                  {errors.general && (
                    <p role="alert" className="mt-6 text-sm text-rose-700 bg-rose-50 rounded-2xl px-4 py-3">{errors.general}</p>
                  )}
                </div>
              )}

              <div className="rounded-3xl bg-white border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
                <div className="flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <p className="text-sm text-foreground/85">{t("empezar.demo.mientras")}</p>
                </div>
                <a
                  href={urlAlta("completo", { nom, telefon, correu, lang })}
                  onClick={() => track("empezar_cuenta", { variant: "despues_llamada" })}
                  className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full border border-slate-200 text-sm font-semibold text-foreground hover:bg-slate-50 transition-colors shrink-0"
                >
                  {t("empezar.demo.mientras_boton")}
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
        </div>

        <aside className="hidden lg:block lg:col-span-6 xl:col-span-6 xl:col-start-7 lg:sticky lg:top-28">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 xl:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary mb-6">{t("empezar.costat.titulo")}</p>
            <ol className="space-y-6">
              {(t("empezar.costat.pasos", { returnObjects: true }) as Array<{ titulo: string; texto: string }>).map((p, i) => {
                const n = i + 1;
                const fet = n < NUM_PAS[pas];
                const ara = n === NUM_PAS[pas];
                return (
                  <li key={p.titulo} className="flex gap-4" aria-current={ara ? "step" : undefined}>
                    <span
                      className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 transition-colors duration-300",
                        fet ? "bg-emerald-100 text-emerald-700" : ara ? "bg-primary text-white" : "bg-slate-100 text-slate-500",
                      )}
                      aria-hidden="true"
                    >
                      {fet ? <Check className="w-4 h-4" strokeWidth={3} /> : n}
                    </span>
                    <div>
                      <p className={cn("font-semibold leading-snug", ara ? "text-foreground" : "text-slate-600")}>{p.titulo}</p>
                      <p className="text-sm text-muted-foreground leading-relaxed mt-1">{p.texto}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <ul className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
              {(t("empezar.costat.garantias", { returnObjects: true }) as string[]).map((g) => (
                <li key={g} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" strokeWidth={2.5} aria-hidden="true" />
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </main>
    </div>
  );
}
