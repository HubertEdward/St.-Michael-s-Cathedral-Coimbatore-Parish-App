// The sheet of Mass intentions the priest reads at the altar: one page per Mass, the names grouped by kind of
// intention, in large print. The headings are in the Mass's language: Tamil for a Tamil Mass, English for an
// English or Malayalam one, and both where the timetable does not say.
import { formatDate, formatTime, parish, type IntentionType, type MassIntention, type Service } from '@parish/core';

type SheetLanguage = 'en' | 'ta';
type Headings = SheetLanguage | 'both';

const say = (text: Record<SheetLanguage, string>, headings: Headings) =>
  headings === 'both' ? `${text.en} · ${text.ta}` : text[headings];

/** The kinds of intention, in the order they are read. */
export const intentionTypes: Record<IntentionType, Record<SheetLanguage, string>> = {
  thanksgiving: { en: 'Thanksgiving', ta: 'நன்றி' },
  birthday: { en: 'Birthday', ta: 'பிறந்தநாள்' },
  anniversary: { en: 'Anniversary', ta: 'திருமண நாள்' },
  healing: { en: 'For healing', ta: 'நலம் பெற' },
  special: { en: 'Special intention', ta: 'சிறப்புக் கருத்து' },
  departed: { en: 'For the departed', ta: 'இறந்தோருக்காக' },
};

const title = { en: 'Mass intentions', ta: 'திருப்பலி கருத்துகள்' };

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** One Mass and the approved intentions to read at it. */
export interface MassToPrint {
  date: string;
  service: Service;
  intentions: MassIntention[];
}

function page({ date, service, intentions }: MassToPrint) {
  const headings: Headings = !service.language ? 'both' : service.language === 'ta' ? 'ta' : 'en';
  const language: SheetLanguage = headings === 'ta' ? 'ta' : 'en';
  const when =
    language === 'ta'
      ? `${formatDate(date, 'ta')} ${date.slice(0, 4)} · ${formatTime(service.time, 'ta')} திருப்பலி`
      : `${formatDate(date, 'en')} ${date.slice(0, 4)} · ${formatTime(service.time, 'en')} Mass`;
  const groups = (Object.keys(intentionTypes) as IntentionType[])
    .map((type) => ({ type, items: intentions.filter((i) => i.type === type) }))
    .filter((g) => g.items.length > 0)
    .map(
      (g) =>
        `<h2>${escape(say(intentionTypes[g.type], headings))}</h2><ol>${g.items
          .map((i) => `<li>${escape(i.names)}${i.note ? `<div class="note">${escape(i.note)}</div>` : ''}</li>`)
          .join('')}</ol>`,
    )
    .join('');
  return `<section>
    <p class="parish">${escape(parish.name[language] ?? parish.name.en)}</p>
    <h1>${say(title, headings)}</h1>
    <p class="when">${escape(when)}</p>
    ${groups}
  </section>`;
}

/** The whole printable document, A4, each Mass starting on a new page. */
export function intentionsSheet(masses: MassToPrint[]) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title.en} ${masses[0]?.date ?? ''}</title>
<style>
  @page { size: A4; margin: 16mm 18mm; }
  body { font-family: 'Noto Serif Tamil', 'Noto Sans Tamil', Georgia, 'Times New Roman', serif; color: #000; margin: 0; }
  section + section { break-before: page; page-break-before: always; }
  .parish { font-size: 11pt; letter-spacing: 0.08em; text-transform: uppercase; margin: 0 0 4pt; color: #444; }
  h1 { font-size: 22pt; margin: 0; }
  .when { font-size: 14pt; margin: 4pt 0 14pt; padding-bottom: 8pt; border-bottom: 1.5pt solid #000; }
  h2 { font-size: 15pt; margin: 14pt 0 4pt; }
  ol { margin: 0; padding-left: 22pt; }
  li { font-size: 16pt; line-height: 1.45; margin: 3pt 0; break-inside: avoid; }
  .note { font-size: 12pt; font-style: italic; color: #333; }
</style></head><body>${masses.map(page).join('')}</body></html>`;
}

/** A short page for checking that the parish printer works. */
export const testSheet = `<!DOCTYPE html><html><head><meta charset="utf-8" /><style>
  @page { size: A4; margin: 16mm 18mm; } body { font-family: Georgia, serif; }
  h1 { font-size: 22pt; } p { font-size: 15pt; }
</style></head><body><h1>${escape(parish.name.en)}</h1><p>Test page: the Mass intentions will print on this printer.</p>
<p lang="ta">சோதனைப் பக்கம்: திருப்பலி கருத்துகள் இந்த அச்சுப்பொறியில் அச்சாகும்.</p></body></html>`;
