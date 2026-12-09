import { SiteHeader } from "@/components/SiteHeader";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

interface PageShellProps {
  title: string;
  description: string;
  /** Path canonical relatiu, ex: "/funcionalidades/check-in-online". Fallback: pathname actual. */
  path?: string;
  /** Imatge OG específica de la pàgina. */
  image?: string;
  /** Schemas JSON-LD addicionals per a aquesta pàgina. */
  schemas?: Array<Record<string, unknown>>;
  /** Pàgines que no han de sortir als cercadors (legals). */
  noindex?: boolean;
  /** El text només existeix en català: a /es, la canònica és la de /ca (vegeu `SEO`). */
  nomesCatala?: boolean;
  children: React.ReactNode;
}

export default function PageShell({
  title,
  description,
  path,
  image,
  schemas = [],
  noindex = false,
  nomesCatala = false,
  children,
}: PageShellProps) {
  // Sense `path`, la ruta actual sense el prefix d'idioma (el SEO ja l'hi posa: si no, /es/es/guia)
  const canonicalPath = path ?? (typeof window !== "undefined" ? window.location.pathname.replace(/^\/(es|ca)(?=\/|$)/, "") || "/" : "/");

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title={title}
        description={description}
        path={canonicalPath}
        image={image}
        schemas={schemas}
        noindex={noindex}
        nomesCatala={nomesCatala}
      />
      <SiteHeader />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
