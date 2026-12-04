// Merging the songbooks into one list without the same song twice. Books come in order, the printed
// இறை அலைகள் first: a song that a later book repeats, from an earlier book or from itself, is kept once, as its
// first entry, with the occasions from both. Where the printed book itself prints a song twice, word for word
// under a second number, the second is hidden too, so each song is listed once (its second number then finds
// nothing); two versions of a song in it, with other words or a tune's other verses, both stay.
import type { SongFile } from './occasions';

type Song = SongFile['songs'][number];

/**
 * A song's words for comparing: Tamil letters without vowel signs or the virama, so spelling, spacing and
 * punctuation hardly matter; Latin letters for a song in English.
 */
function letters(text: string) {
  const tamil = text.replace(/[^அ-ஹ]/g, '');
  return tamil || text.toLowerCase().replace(/[^a-z]/g, '');
}

/** Every run of four letters in the song's words. */
function grams(song: Song) {
  const text = letters(song.stanzas.flat().join(''));
  const set = new Set<string>();
  for (let i = 0; i + 4 <= text.length; i++) set.add(text.slice(i, i + 4));
  return set;
}

/** How the song begins: the first ten letters of its first line. */
const start = (song: Song) => letters(song.stanzas[0]?.[0] ?? song.title).slice(0, 10);

/**
 * Whether two songs are the same, from how many runs of letters they share: as a part of the shorter song
 * (`within`), and of both together (`overall`), so a short antiphon inside a long service is not the
 * service. Songs that begin alike need less in common, as one book often has a verse more or spells
 * differently; songs that begin differently need much more, as Psalm settings share whole lines.
 */
export function sameSong(shared: number, sizeA: number, sizeB: number, sameStart: boolean) {
  if (shared === 0) return false;
  const within = shared / Math.min(sizeA, sizeB);
  const overall = shared / (sizeA + sizeB - shared);
  return sameStart ? within >= 0.5 && overall >= 0.3 : within >= 0.7 && overall >= 0.4;
}

/**
 * Whether two songs of the printed book are one song printed twice: nearly every run of letters shared, and
 * nearly the same length, so a Mass setting that includes the Gloria is not the Gloria.
 */
export function samePrintedSong(shared: number, sizeA: number, sizeB: number) {
  const shorter = Math.min(sizeA, sizeB);
  const longer = Math.max(sizeA, sizeB);
  return shorter > 0 && shared / shorter >= 0.75 && shorter / longer >= 0.85;
}

/** Runs of letters in more songs than this ("ஆண்டவர", "இயேசு") say nothing about which song it is. */
const COMMON = 300;

interface Entry {
  book: SongFile['book'];
  bookIndex: number;
  song: Song;
  grams: Set<string>;
  start: string;
}

export function mergeBooks(files: SongFile[]) {
  const entries: Entry[] = files.flatMap((file, bookIndex) =>
    file.songs.map((song) => ({ book: file.book, bookIndex, song, grams: grams(song), start: start(song) })),
  );
  const songsWith = new Map<string, number>();
  for (const entry of entries) for (const g of entry.grams) songsWith.set(g, (songsWith.get(g) ?? 0) + 1);

  const kept: Entry[] = [];
  const index = new Map<string, number[]>();
  let duplicates = 0;
  for (const entry of entries) {
    const shared = new Map<number, number>();
    for (const g of entry.grams) {
      if (songsWith.get(g)! > COMMON) continue;
      for (const k of index.get(g) ?? []) shared.set(k, (shared.get(k) ?? 0) + 1);
    }
    // The same song kept already, from the earliest book, and the closest one there.
    let match: { entry: Entry; within: number } | undefined;
    for (const [k, n] of shared) {
      const other = kept[k];
      const same =
        entry.bookIndex === 0 && other.bookIndex === 0
          ? samePrintedSong(n, entry.grams.size, other.grams.size)
          : sameSong(n, entry.grams.size, other.grams.size, !!entry.start && entry.start === other.start);
      if (!same) continue;
      const within = n / Math.min(entry.grams.size, other.grams.size);
      if (!match || other.bookIndex < match.entry.bookIndex || (other.bookIndex === match.entry.bookIndex && within > match.within)) match = { entry: other, within };
    }
    if (match) {
      const first = match.entry.song;
      first.occasions = [...new Set([...first.occasions, ...entry.song.occasions.filter((o) => o !== 'other')])];
      duplicates++;
      continue;
    }
    for (const g of entry.grams) {
      const list = index.get(g);
      if (list) list.push(kept.length);
      else index.set(g, [kept.length]);
    }
    kept.push(entry);
  }
  return { kept: kept.map(({ book, song }) => ({ book, song })), duplicates };
}
