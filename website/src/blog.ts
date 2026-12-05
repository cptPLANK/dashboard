import { getCollection } from 'astro:content';

/** Veröffentlichte Beiträge, neueste zuerst (Entwürfe fehlen). */
export async function beitraege() {
  return (await getCollection('blog', ({ data }) => !data.draft)).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const datum = (d: Date) => d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Themen des Ratgebers in der Reihenfolge der Übersicht, mit Sprungmarke. Namen wie im Schema (content.config.ts). */
export const KATEGORIEN = [
  { name: 'Helferplanung', anker: 'helferplanung', verlauf: 'rot' },
  { name: 'Vereinsführung', anker: 'vereinsfuehrung', verlauf: 'violett' },
  { name: 'Software & Kommunikation', anker: 'software-kommunikation', verlauf: 'teal' },
  { name: 'Recht & Datenschutz', anker: 'recht-datenschutz', verlauf: 'sonne' },
  { name: 'Neuigkeiten', anker: 'neuigkeiten', verlauf: 'rot' },
] as const;

export const kategorieAnker = (name: string) => KATEGORIEN.find((k) => k.name === name)?.anker ?? '';
/** Farbverlauf des Themas (Kacheln und Rahmen) */
export const kategorieVerlauf = (name: string) => KATEGORIEN.find((k) => k.name === name)?.verlauf ?? 'rot';
