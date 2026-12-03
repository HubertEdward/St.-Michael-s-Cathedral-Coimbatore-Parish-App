// The season of the Church's year for a date, for the theme that follows the seasons. Roman calendar as
// kept in India, where the Epiphany is celebrated on the Sunday between 2 and 8 January.

export type LiturgicalSeason = 'advent' | 'christmas' | 'lent' | 'easter' | 'ordinary';

const DAY = 86_400_000;
const toDay = (iso: string) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));
const utc = (year: number, month: number, day: number) => Date.UTC(year, month - 1, day);
const weekday = (day: number) => new Date(day).getUTCDay();

/** Easter Sunday of a year (Gregorian computus, the "anonymous" algorithm). */
export function easterSunday(year: number): number {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return utc(year, month, day);
}

/** The First Sunday of Advent: the fourth Sunday before Christmas. */
function adventStarts(year: number): number {
  const christmas = utc(year, 12, 25);
  const sundayBefore = christmas - (weekday(christmas) || 7) * DAY;
  return sundayBefore - 21 * DAY;
}

/**
 * The Baptism of the Lord, the last day of the Christmas season: the Sunday after the Epiphany, or the Monday
 * after it when the Epiphany falls on 7 or 8 January.
 */
function baptismOfTheLord(year: number): number {
  const second = utc(year, 1, 2);
  const epiphany = second + ((7 - weekday(second)) % 7) * DAY;
  return epiphany + (new Date(epiphany).getUTCDate() >= 7 ? 1 : 7) * DAY;
}

/** The season for a "YYYY-MM-DD" date. Lent runs from Ash Wednesday to Holy Saturday; Easter to Pentecost. */
export function liturgicalSeason(date: string): LiturgicalSeason {
  const day = toDay(date);
  const year = Number(date.slice(0, 4));
  if (day >= utc(year, 12, 25) || day <= baptismOfTheLord(year)) return 'christmas';
  if (day >= adventStarts(year)) return 'advent';
  const easter = easterSunday(year);
  if (day >= easter - 46 * DAY && day < easter) return 'lent';
  if (day >= easter && day <= easter + 49 * DAY) return 'easter';
  return 'ordinary';
}
