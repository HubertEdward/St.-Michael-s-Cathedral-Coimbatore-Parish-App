import {
  byLetter,
  englishLetterOf,
  filterSongs,
  occasionCounts,
  songBooks,
  songOccasions,
  tamilLetterOf,
  tamilLetters,
  type Song,
  type SongBook,
  type SongFilter,
  type SongOccasion,
} from '@parish/core';
import { useMemo, useState, type ReactNode } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Chip, Modal, Portal, Searchbar, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { TOP_ACTION_SIZE, TOP_ACTIONS_WIDTH } from '@/components/TopActions';
import { Display } from '@/components/design/Display';
import { TAB_BAR_SPACE } from '@/components/design/FloatingTabBar';
import { SongRow } from '@/components/songs/SongRow';
import { useSongPrefs } from '@/songbook/prefs';
import { useSongs } from '@/songbook/songbook';

type Shown = 'all' | 'favourites' | 'recent';
type Letter = NonNullable<SongFilter['letter']>;
type Sort = SongFilter['sort'] | 'best';

/**
 * The songbook, all on the phone: search in Tamil or English letters or by number, and narrow it with any
 * mix of filters — favourites, recently opened, book, occasions, first letter, first line only — in book order,
 * Tamil alphabetical order, or best match first. The search and one row of chips stay at the top, and the
 * other filters open in a sheet, so the songs always start just below.
 */
export default function Songbook() {
  const { t } = useTranslation();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const songs = useSongs();
  const { favourites, recent } = useSongPrefs();
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [view, setView] = useState<Shown>('all');
  const [book, setBook] = useState<SongBook>();
  const [occasions, setOccasions] = useState<SongOccasion[]>([]);
  const [letter, setLetter] = useState<Letter>();
  const [firstLineOnly, setFirstLineOnly] = useState(false);
  const [sort, setSort] = useState<Sort>('best');
  const [sheetOpen, setSheetOpen] = useState(false);

  const all = songs.data;
  const searching = query.trim() !== '';
  // Without a search, "best match" means book order, or most recent first for the Recent list.
  const order = sort === 'best' ? (searching || view !== 'all' ? undefined : 'number') : sort;
  const shown = useMemo(
    () =>
      all
        ? filterSongs(all, {
            query,
            firstLineOnly,
            occasions,
            letter,
            book,
            only: view === 'favourites' ? favourites : view === 'recent' ? recent : undefined,
            sort: order,
          })
        : [],
    [all, query, firstLineOnly, occasions, letter, book, view, favourites, recent, order],
  );
  const favouriteSet = useMemo(() => new Set(favourites), [favourites]);
  const sheetFilters = [!!book, occasions.length > 0, !!letter, firstLineOnly, sort !== 'best'].filter(Boolean).length;
  const filtered = view !== 'all' || sheetFilters > 0;

  if (!all) return <ActivityIndicator style={styles.loading} accessibilityLabel={t('common.loading')} />;

  const clearSheet = () => {
    setBook(undefined);
    setOccasions([]);
    setLetter(undefined);
    setFirstLineOnly(false);
    setSort('best');
  };
  const clearAll = () => {
    setView('all');
    clearSheet();
  };

  const empty =
    view === 'favourites' && favourites.length === 0 ? t('songs.noFavourites') : view === 'recent' && recent.length === 0 ? t('songs.noRecent') : t('songs.noMatch');

  return (
    <View style={[styles.page, { backgroundColor: theme.colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.top}>
        <View style={styles.title}>
          <Display size={36} numberOfLines={1}>
            {t('songs.title')}
          </Display>
        </View>
        <Searchbar
          placeholder={t('songs.search')}
          value={query}
          onChangeText={setQuery}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          style={styles.search}
          inputStyle={styles.searchInput}
        />
        {searchFocused && !searching && (
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {t('songs.searchHint')}
          </Text>
        )}
      </View>
      {/* One line of chips: the lists, the sheet with every other filter, then each filter in use, which a tap on × removes. */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={styles.chipStrip} contentContainerStyle={styles.chipRow}>
        <Choice selected={view === 'all'} onPress={() => setView('all')} label={t('songs.all')} />
        <Choice selected={view === 'favourites'} onPress={() => setView('favourites')} icon="star" label={`${t('songs.favourites')} ${favourites.length}`} />
        <Choice selected={view === 'recent'} onPress={() => setView('recent')} icon="history" label={`${t('songs.recent')} ${recent.length}`} />
        <Choice
          selected={sheetFilters > 0}
          onPress={() => setSheetOpen(true)}
          icon="tune-variant"
          label={sheetFilters > 0 ? `${t('songs.filters')} ${sheetFilters}` : t('songs.filters')}
        />
        {book && <Applied label={t(`songs.book.${book}`)} onClose={() => setBook(undefined)} />}
        {occasions.map((o) => (
          <Applied key={o} label={t(`songs.occasion.${o}`)} onClose={() => setOccasions((current) => current.filter((x) => x !== o))} />
        ))}
        {letter && <Applied label={`${t('songs.letter')}: ${letter.letter}`} onClose={() => setLetter(undefined)} />}
        {firstLineOnly && <Applied label={t('songs.firstLineOnly')} onClose={() => setFirstLineOnly(false)} />}
        {sort !== 'best' && <Applied label={t(sort === 'number' ? 'songs.sortNumber' : 'songs.sortAlphabet')} onClose={() => setSort('best')} />}
      </ScrollView>
      <FlatList
        data={shown}
        keyExtractor={(song) => song.id}
        renderItem={({ item }) => <SongRow song={item} favourite={favouriteSet.has(item.id)} />}
        ListHeaderComponent={
          <View style={styles.summary}>
            <Text variant="labelLarge" style={[styles.flex, { color: theme.colors.onSurfaceVariant }]}>
              {t('songs.count', { count: shown.length })}
            </Text>
            {filtered && (
              <Button compact icon="filter-remove-outline" onPress={clearAll}>
                {t('songs.clear')}
              </Button>
            )}
          </View>
        }
        ListEmptyComponent={<Text variant="bodyLarge">{empty}</Text>}
        ListFooterComponent={
          <Text variant="bodySmall" style={[styles.footer, { color: theme.colors.onSurfaceVariant }]}>
            {t('songs.credit')}
          </Text>
        }
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={20}
        contentContainerStyle={styles.content}
      />
      <FilterSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        songs={all}
        count={shown.length}
        canSortBest={searching || view === 'recent'}
        order={order}
        sort={sort}
        setSort={setSort}
        book={book}
        setBook={setBook}
        occasions={occasions}
        setOccasions={setOccasions}
        letter={letter}
        setLetter={setLetter}
        firstLineOnly={firstLineOnly}
        setFirstLineOnly={setFirstLineOnly}
        onClear={clearSheet}
      />
    </View>
  );
}

function Choice({ selected, onPress, label, icon }: { selected: boolean; onPress: () => void; label: string; icon?: string }) {
  const theme = useTheme();
  return (
    <Chip
      compact
      mode={selected ? 'flat' : 'outlined'}
      selected={selected}
      showSelectedCheck={false}
      icon={icon}
      onPress={onPress}
      style={selected && { backgroundColor: theme.colors.primaryContainer }}
      textStyle={selected && { color: theme.colors.onPrimaryContainer }}>
      {label}
    </Chip>
  );
}

/** A filter in use, shown in the chip row; × removes it. */
function Applied({ label, onClose }: { label: string; onClose: () => void }) {
  const theme = useTheme();
  return (
    <Chip compact mode="flat" onClose={onClose} style={{ backgroundColor: theme.colors.secondaryContainer }} textStyle={{ color: theme.colors.onSecondaryContainer }}>
      {label}
    </Chip>
  );
}

interface FilterSheetProps {
  visible: boolean;
  onClose: () => void;
  songs: Song[];
  count: number;
  canSortBest: boolean;
  order: SongFilter['sort'];
  sort: Sort;
  setSort: (sort: Sort) => void;
  book: SongBook | undefined;
  setBook: (book: SongBook | undefined) => void;
  occasions: SongOccasion[];
  setOccasions: (change: (current: SongOccasion[]) => SongOccasion[]) => void;
  letter: Letter | undefined;
  setLetter: (letter: Letter | undefined) => void;
  firstLineOnly: boolean;
  setFirstLineOnly: (on: boolean) => void;
  onClear: () => void;
}

/** Every filter beyond the chip row, in one sheet from the bottom; the list behind updates as they change. */
function FilterSheet(props: FilterSheetProps) {
  const { visible, onClose, songs, count, canSortBest, order, sort, setSort, book, setBook, occasions, setOccasions, letter, setLetter, firstLineOnly, setFirstLineOnly, onClear } = props;
  const { t } = useTranslation();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const counts = useMemo(() => occasionCounts(songs), [songs]);
  const tamil = useMemo(() => byLetter(songs, tamilLetterOf, tamilLetters), [songs]);
  const english = useMemo(() => byLetter(songs, englishLetterOf), [songs]);
  // Each tap works from the latest choice, however quickly they come.
  const toggleOccasion = (o: SongOccasion) => setOccasions((current) => (current.includes(o) ? current.filter((x) => x !== o) : [...current, o]));
  const pickLetter = (l: Letter) => setLetter(letter?.script === l.script && letter.letter === l.letter ? undefined : l);
  const letterChips = (script: Letter['script'], letters: { letter: string }[]) =>
    letters.map(({ letter: l }) => <Choice key={`${script}-${l}`} selected={letter?.script === script && letter.letter === l} onPress={() => pickLetter({ script, letter: l })} label={l} />);

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onClose}
        style={styles.sheetWrap}
        contentContainerStyle={[styles.sheet, { backgroundColor: theme.dark ? theme.colors.elevation.level3 : '#FFFFFF', paddingBottom: insets.bottom + 12 }]}>
        <View style={[styles.grabber, { backgroundColor: theme.colors.outlineVariant }]} />
        <Text variant="titleLarge" style={styles.sheetTitle}>
          {t('songs.filters')}
        </Text>
        <ScrollView contentContainerStyle={styles.sheetBody}>
          <Section title={t('songs.books')}>
            <Choice selected={!book} onPress={() => setBook(undefined)} label={t('songs.allBooks')} />
            {songBooks.map((b) => (
              <Choice key={b} selected={book === b} onPress={() => setBook(b)} label={t(`songs.book.${b}`)} />
            ))}
          </Section>
          <Section title={t('songs.occasions')}>
            {songOccasions
              .filter((o) => counts.has(o))
              .map((o) => (
                <Choice key={o} selected={occasions.includes(o)} onPress={() => toggleOccasion(o)} label={`${t(`songs.occasion.${o}`)} ${counts.get(o)}`} />
              ))}
          </Section>
          <Section title={t('songs.order')}>
            {canSortBest && <Choice selected={sort === 'best'} onPress={() => setSort('best')} label={t('songs.sortBest')} />}
            <Choice selected={order === 'number'} onPress={() => setSort('number')} label={t('songs.sortNumber')} />
            <Choice selected={order === 'alphabet'} onPress={() => setSort('alphabet')} label={t('songs.sortAlphabet')} />
          </Section>
          <Section title={t('songs.searchIn')}>
            <Choice selected={firstLineOnly} onPress={() => setFirstLineOnly(!firstLineOnly)} icon="format-text" label={t('songs.firstLineOnly')} />
          </Section>
          <Section title={`${t('songs.letter')} · ${t('songs.tamilLetters')}`}>{letterChips('tamil', tamil)}</Section>
          <Section title={`${t('songs.letter')} · ${t('songs.englishLetters')}`}>{letterChips('english', english)}</Section>
        </ScrollView>
        <View style={styles.sheetActions}>
          <Button onPress={onClear}>{t('songs.clear')}</Button>
          <Button mode="contained" onPress={onClose} style={styles.flex}>
            {t('songs.show', { count })}
          </Button>
        </View>
      </Modal>
    </Portal>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={styles.section}>
      <Text variant="labelLarge" style={{ color: theme.colors.onSurfaceVariant }}>
        {title}
      </Text>
      <View style={styles.wrapChips}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { marginTop: 160 },
  page: { flex: 1 },
  top: { paddingHorizontal: 16, gap: 8, width: '100%', maxWidth: 720, alignSelf: 'center' },
  title: { minHeight: TOP_ACTION_SIZE, justifyContent: 'center', paddingRight: TOP_ACTIONS_WIDTH + 8 },
  search: { height: 46 },
  searchInput: { minHeight: 46 },
  chipStrip: { flexGrow: 0, flexShrink: 0 },
  chipRow: { gap: 6, paddingHorizontal: 16, paddingVertical: 8 },
  content: { paddingHorizontal: 16, paddingBottom: TAB_BAR_SPACE + 32, width: '100%', maxWidth: 720, alignSelf: 'center' },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36 },
  flex: { flexShrink: 1 },
  footer: { marginTop: 16 },
  sheetWrap: { justifyContent: 'flex-end' },
  sheet: { maxHeight: '88%', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 8, width: '100%', maxWidth: 720, alignSelf: 'center' },
  grabber: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 8 },
  sheetTitle: { paddingHorizontal: 20, paddingBottom: 4 },
  sheetBody: { paddingHorizontal: 20, paddingVertical: 8, gap: 16 },
  section: { gap: 8 },
  wrapChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  sheetActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, paddingHorizontal: 20, paddingTop: 12 },
});
