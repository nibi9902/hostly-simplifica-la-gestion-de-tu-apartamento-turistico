/**
 * /iva-pisos-turisticos — l'IVA del 10 % als pisos turístics (RDL 29/2026), explicat.
 * Pàgina pública de lectura: el text a l'esquerra amb els dibuixos entremig i, al costat, l'índex i
 * la crida («Hostly et fa la factura de cada estada»). El text viu a `src/content/iva/<idioma>.md`
 * (vegeu `src/lib/iva.ts`) i les frases dels dibuixos, a `locales/<idioma>/iva.json`.
 */
import { useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Phone, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import PageShell from "@/components/PageShell";
import { IndexLateral, useTitols } from "@/components/IndexLateral";
import { LangLink } from "@/i18n/LangLink";
import { useLang } from "@/i18n/useLang";
import { breadcrumbSchema, faqPageSchema } from "@/lib/seo/schemas";
import { track } from "@/lib/analytics";
import { useEmpezar } from "@/lib/empezar";
import { blocsIva, type NomDibuix } from "@/lib/iva";
import Afecta from "@/components/iva/Afecta";
import AixiHoFaHostly from "@/components/iva/AixiHoFaHostly";
import AnyDelPis from "@/components/iva/AnyDelPis";
import CadaEuro from "@/components/iva/CadaEuro";
import DuesManeres from "@/components/iva/DuesManeres";
import FacturaDibuixada from "@/components/iva/FacturaDibuixada";
import GuiaAmbTelefon, { type QuinaGuia } from "@/components/iva/GuiaAmbTelefon";
import Portada from "@/components/iva/Portada";
import PortaAnunci, { portaOberta } from "@/components/iva/PortaAnunci";

const ease = [0.22, 1, 0.36, 1] as const;
const PATH = "/iva-pisos-turisticos";
const BOE = "https://www.boe.es/buscar/act.php?id=BOE-A-2026-20823";

const DIBUIXOS: Record<NomDibuix, () => JSX.Element> = {
  afecta: Afecta,
  any: AnyDelPis,
  euro: CadaEuro,
  hostly: AixiHoFaHostly,
  preus: DuesManeres,
  factura: FacturaDibuixada,
};

const PROSA =
  "prose prose-slate prose-lg max-w-[70ch] break-words " +
  "prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-[#0f172a] prose-headings:scroll-mt-24 " +
  "prose-h2:text-3xl prose-h2:mt-20 prose-h2:mb-5 " +
  "prose-h3:text-xl prose-h3:mt-10 prose-h3:mb-3 " +
  "prose-p:text-slate-600 prose-p:leading-[1.8] prose-p:my-4 " +
  "prose-strong:text-[#0f172a] prose-strong:font-semibold " +
  "prose-a:text-primary prose-a:font-medium prose-a:no-underline prose-a:border-b prose-a:border-primary/30 hover:prose-a:border-primary " +
  "prose-ul:text-slate-600 prose-ul:my-4 prose-li:my-1.5 prose-li:leading-relaxed " +
  "prose-table:text-base prose-table:my-0 " +
  "prose-th:text-[#0f172a] prose-th:font-semibold prose-th:px-4 prose-th:py-3 prose-th:text-left prose-th:bg-[#f8fafc] " +
  "prose-td:text-slate-600 prose-td:px-4 prose-td:py-3 prose-tr:border-slate-100";

/** La taula del text (els terminis): llisca dins seu al mòbil. */
function Taula({ children }: { children?: React.ReactNode }) {
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-2xl border border-slate-200" tabIndex={0} role="region" aria-label="Taula">
      <table className="w-full border-collapse text-left text-base [&_td]:border-t [&_td]:border-slate-100 [&_td]:px-4 [&_td]:py-3 [&_td]:text-slate-600 [&_td:first-child]:font-medium [&_td:first-child]:text-foreground [&_th]:bg-[#f8fafc] [&_th]:px-4 [&_th]:py-3 [&_th]:text-sm [&_th]:font-semibold [&_th]:text-slate-500">
        {children}
      </table>
    </div>
  );
}

/**
 * Els enllaços del text: dins la pàgina, a la web o a fora. Un enllaç a `#guia-036`, `#guia-303`
 * o `#guia-tot` no porta enlloc: és el botó que obre la finestra del telèfon.
 */
function componentsMd(obreGuia: (g: QuinaGuia) => void) {
  return {
    a: ({ href = "", children }: { href?: string; children?: React.ReactNode }) => {
      const guia = href.match(/^#guia-(036|303|tot)$/);
      if (guia)
        return (
          <button
            type="button"
            onClick={() => obreGuia(guia[1] as QuinaGuia)}
            className="not-prose inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-foreground/85"
          >
            {children} <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        );
      if (href.startsWith("#")) return <a href={href}>{children}</a>;
      if (href.startsWith("/")) return <LangLink to={href}>{children}</LangLink>;
      return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
    },
    table: Taula,
  };
}
type ComponentsMd = ReturnType<typeof componentsMd>;

function Md({ children, components, petit = false }: { children: string; components: ComponentsMd; petit?: boolean }) {
  return (
    <div className={petit ? PROSA.replace("prose-lg", "prose-base") + " [&>*:first-child]:mt-0 [&>*:last-child]:mb-0" : PROSA}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{children}</ReactMarkdown>
    </div>
  );
}

function Detall({ titol, children }: { titol: string; children: React.ReactNode }) {
  return (
    <details className="group my-2.5 rounded-2xl border border-slate-200 bg-white open:bg-[#f8fafc] transition-colors">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 text-base font-semibold text-foreground [&::-webkit-details-marker]:hidden">
        {titol}
        <Plus className="w-5 h-5 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-45" aria-hidden="true" />
      </summary>
      <div className="px-5 pb-5">{children}</div>
    </details>
  );
}

/**
 * `anunci`: la mateixa pàgina per als anuncis (/iva-pisos-turisticos-ad), borrosa al darrere del
 * formulari de `PortaAnunci` fins que deixen nom, pisos i telèfon. No s'indexa.
 */
export default function IvaPisosTuristicos({ anunci = false }: { anunci?: boolean }) {
  const { t } = useTranslation("iva");
  const { lang } = useLang();
  const empezar = useEmpezar();

  const blocs = useMemo(() => blocsIva(lang), [lang]);
  const preguntes = t("preguntes.llista", { returnObjects: true }) as Array<{ q: string; a: string }>;
  const fonts = t("fonts.llista", { returnObjects: true }) as string[];

  // La finestra del telèfon («T'ajudem a fer-ho, pas a pas»): quina guia s'ha demanat, o cap
  const [guia, setGuia] = useState<QuinaGuia | null>(null);
  const components = useMemo(() => componentsMd(setGuia), []);

  const [oberta, setOberta] = useState(() => !anunci || portaOberta());

  const cos = useRef<HTMLElement>(null);
  const { titols, actiu } = useTitols(cos, lang);

  const crida = (costat: boolean) => (
    <div
      className={costat ? "rounded-3xl p-7 flex flex-col gap-5" : "rounded-3xl p-8 md:p-10 flex flex-col md:flex-row md:items-center gap-6"}
      style={{ background: "hsl(var(--foreground))" }}
    >
      <div className={costat ? "" : "flex-1"}>
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-white/70 mb-2">{t("crida.sobre")}</p>
        <p className={`${costat ? "text-xl" : "text-2xl md:text-3xl"} font-bold tracking-tight text-white leading-snug mb-2`}>
          {t("crida.titol")}
        </p>
        <p className="text-white/70 text-sm md:text-base leading-relaxed">{t("crida.text")}</p>
        <p className="mt-2 text-white/50 text-xs">{t("crida.nota")}</p>
      </div>
      <button
        type="button"
        onClick={() => {
          track("cta_primary_click", { location: costat ? "iva-costat" : "iva-final" });
          empezar();
        }}
        className={`${costat ? "self-start" : "flex-shrink-0 max-md:w-full max-md:justify-center"} inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-foreground font-semibold text-sm hover:bg-slate-100 transition-colors duration-200 whitespace-nowrap`}
      >
        {t("crida.boto")} <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );

  // «T'ajudem a gestionar-ho»: obre la finestra del telèfon
  const ajuda = (
    <button
      type="button"
      onClick={() => { track("cta_secondary_click", { location: "iva-ajuda" }); setGuia("tot"); }}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-foreground"
    >
      <Phone className="w-4 h-4" aria-hidden="true" /> {t("crida.ajuda")}
    </button>
  );

  return (
    <PageShell
      title={t("meta_title")}
      description={t("meta_description")}
      path={PATH}
      // Indexada des del 09-12-2026 (el Biel). El text només existeix en català (`src/lib/iva.ts`): a /es la
      // canònica és la de /ca. Quan hi hagi el castellà, fora això i `nomesCa` a `scripts/generate-sitemap.ts`.
      nomesCatala
      noindex={anunci}
      schemas={[
        breadcrumbSchema([
          { name: "Hostly", url: "/" },
          { name: t("molla"), url: PATH },
        ]),
        faqPageSchema(preguntes),
      ]}
    >
      {/* Amb la porta tancada, el darrere no es pot tocar ni llegir amb el lector de pantalla (React 18: `inert` com a text) */}
      <div {...(oberta ? {} : ({ inert: "", "aria-hidden": true } as Record<string, unknown>))}>
      {/* Entrada: el títol a l'esquerra i el dibuix a la dreta (al mòbil, a sota) */}
      <header className="pt-28 pb-10 bg-gradient-to-b from-[#f0f6ff] to-white">
        <div className="contenidor grid items-center gap-8 lg:grid-cols-12 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease }}
            className="lg:col-span-7"
          >
            <div className="flex flex-wrap items-center gap-2.5 mb-6">
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-primary bg-[#eff6ff] px-3 py-1.5 rounded-full">
                {t("etiqueta")}
              </span>
              <span className="text-xs font-semibold text-[#166534] bg-[#dcfce7] px-3 py-1.5 rounded-full">
                {t("actualitzada")}
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-[#0f172a] tracking-tight leading-[1.05] mb-6">
              {t("titol")}
            </h1>
            <p className="text-lg md:text-xl text-slate-500 leading-relaxed max-w-[52ch]">{t("entrada")}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease }}
            className="lg:col-span-5 max-w-md lg:max-w-none mx-auto w-full"
          >
            <Portada alt={t("portada_alt")} />
          </motion.div>
        </div>
      </header>

      <div className="pb-24">
        <div className="contenidor grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <article ref={cos} className="min-w-0 lg:col-span-8 [&>div:first-child_h2]:mt-8">
            {blocs.map((b, i) => {
              if (b.tipus === "text") return <Md key={i} components={components}>{b.md}</Md>;
              // La frase de dalt de cada apartat: la resposta, abans del detall
              if (b.tipus === "resum")
                return (
                  <p key={i} className="mt-1 mb-8 max-w-[56ch] text-xl font-medium leading-relaxed text-foreground sm:text-[1.375rem]">
                    {b.md}
                  </p>
                );
              if (b.tipus === "hostly")
                return (
                  <div key={i} className="my-6 flex items-start gap-4 rounded-2xl bg-foreground p-5 text-white sm:p-6">
                    <span className="mt-0.5 shrink-0 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-white">{t("amb_hostly")}</span>
                    <p className="text-base leading-relaxed text-white/90 sm:text-lg">{b.md}</p>
                  </div>
                );
              if (b.tipus === "detall")
                return (
                  <Detall key={i} titol={b.titol}>
                    <Md petit components={components}>{b.md}</Md>
                  </Detall>
                );
              const Dibuix = DIBUIXOS[b.nom];
              return Dibuix ? <Dibuix key={i} /> : null;
            })}

            {/* Preguntes curtes */}
            <h2 className="mt-20 mb-5 scroll-mt-24 text-3xl font-bold tracking-tight text-[#0f172a]">{t("preguntes.titol")}</h2>
            {preguntes.map((p) => (
              <Detall key={p.q} titol={p.q}>
                <p className="text-base leading-relaxed text-slate-600">{p.a}</p>
              </Detall>
            ))}

            {/* D'on surt tot això + l'avís */}
            <h2 className="mt-20 mb-5 scroll-mt-24 text-3xl font-bold tracking-tight text-[#0f172a]">{t("fonts.titol")}</h2>
            <ul className="max-w-[70ch] space-y-2 text-base leading-relaxed text-slate-600 list-disc pl-5 marker:text-slate-300">
              {fonts.map((f) => <li key={f}>{f}</li>)}
            </ul>
            <p className="mt-4">
              <a href={BOE} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-base font-medium text-primary border-b border-primary/30 hover:border-primary">
                {t("fonts.boe")} <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </p>
            <p className="mt-8 max-w-[70ch] text-sm leading-relaxed text-slate-500">{t("fonts.avis")}</p>
          </article>

          <aside className="hidden lg:block lg:col-span-4">
            <div className="sticky top-28 pt-8 space-y-6">
              <IndexLateral titol={t("index")} titols={titols} actiu={actiu} />
              {crida(true)}
              {ajuda}
            </div>
          </aside>
        </div>

        {/* La crida del final (a l'ordinador també: és on acaba la lectura) */}
        <div className="contenidor mt-16 space-y-4">
          {crida(false)}
          <div className="lg:hidden">{ajuda}</div>
        </div>
      </div>
      </div>
      <GuiaAmbTelefon guia={guia} onTanca={() => setGuia(null)} />
      {!oberta && <PortaAnunci onObre={() => setOberta(true)} />}
    </PageShell>
  );
}
