/**
 * La pàgina de l'IVA dels pisos turístics (/iva-pisos-turisticos).
 * El text viu en un fitxer per idioma (`src/content/iva/<idioma>.md`) perquè es pugui corregir
 * sense tocar codi. A més del markdown normal, entén quatre marques pròpies:
 *
 *   :::resum … :::fi            la frase de dalt de cada apartat (la resposta, abans del detall)
 *   :::detall Títol … :::fi     un desplegable
 *   :::hostly … :::fi           una nota «Amb Hostly»
 *   :::dibuix nom               un dibuix (afecta, any, euro, hostly, preus, factura)
 *
 * Un enllaç a `#guia-036`, `#guia-303` o `#guia-tot` no porta enlloc: obre la finestra del telèfon.
 */
import ca from "@/content/iva/ca.md?raw";
// TODO castellà: mentre el text català no estigui aprovat, /es ensenya el català.
const TEXTOS: Record<string, string> = { ca, es: ca };

export type NomDibuix = "afecta" | "any" | "euro" | "hostly" | "preus" | "factura";

export type Bloc =
  | { tipus: "text"; md: string }
  | { tipus: "resum"; md: string }
  | { tipus: "hostly"; md: string }
  | { tipus: "detall"; titol: string; md: string }
  | { tipus: "dibuix"; nom: NomDibuix };

export function blocsIva(lang: string): Bloc[] {
  const linies = (TEXTOS[lang] ?? TEXTOS.ca).split(/\r?\n/);
  const blocs: Bloc[] = [];
  let text: string[] = [];
  let obert: { tipus: "resum" | "detall" | "hostly"; titol: string; linies: string[] } | null = null;

  const tancaText = () => {
    const md = text.join("\n").trim();
    if (md) blocs.push({ tipus: "text", md });
    text = [];
  };

  for (const l of linies) {
    const marca = l.match(/^:::(\w+)\s*(.*)$/);
    if (!marca) {
      (obert ? obert.linies : text).push(l);
      continue;
    }
    const [, ordre, resta] = marca;
    if (ordre === "fi" && obert) {
      const md = obert.linies.join("\n").trim();
      blocs.push(obert.tipus === "detall" ? { tipus: "detall", titol: obert.titol, md } : { tipus: obert.tipus, md });
      obert = null;
    } else if (ordre === "dibuix") {
      tancaText();
      blocs.push({ tipus: "dibuix", nom: resta.trim() as NomDibuix });
    } else if (ordre === "resum" || ordre === "detall" || ordre === "hostly") {
      tancaText();
      obert = { tipus: ordre, titol: resta.trim(), linies: [] };
    }
  }
  tancaText();
  return blocs;
}

/** 1234.5 → «1.234,50 €» (sempre dos decimals: són imports de factura) */
export function eurosIva(n: number): string {
  return (
    n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: true }) + " €"
  );
}
