import assert from 'node:assert/strict';
import { test } from 'node:test';

import { easterSunday, liturgicalSeason } from './liturgical.ts';

const iso = (day: number) => new Date(day).toISOString().slice(0, 10);

test('Easter Sunday', () => {
  assert.equal(iso(easterSunday(2024)), '2024-03-31');
  assert.equal(iso(easterSunday(2025)), '2025-04-20');
  assert.equal(iso(easterSunday(2026)), '2026-04-05');
  assert.equal(iso(easterSunday(2027)), '2027-03-28');
});

test('Advent starts on the fourth Sunday before Christmas', () => {
  assert.equal(liturgicalSeason('2026-11-28'), 'ordinary'); // Christ the King week
  assert.equal(liturgicalSeason('2026-11-29'), 'advent');
  assert.equal(liturgicalSeason('2026-12-24'), 'advent');
  assert.equal(liturgicalSeason('2025-11-30'), 'advent');
  assert.equal(liturgicalSeason('2027-11-28'), 'advent'); // Christmas on a Saturday
  assert.equal(liturgicalSeason('2027-11-27'), 'ordinary');
});

test('Christmas runs to the Baptism of the Lord', () => {
  assert.equal(liturgicalSeason('2026-12-25'), 'christmas');
  // 2027: Epiphany on Sunday 3 January, Baptism on Sunday 10 January.
  assert.equal(liturgicalSeason('2027-01-10'), 'christmas');
  assert.equal(liturgicalSeason('2027-01-11'), 'ordinary');
  // 2026: Epiphany on Sunday 4 January, Baptism on Sunday 11 January.
  assert.equal(liturgicalSeason('2026-01-11'), 'christmas');
  assert.equal(liturgicalSeason('2026-01-12'), 'ordinary');
  // 2030: Epiphany on Sunday 6 January, Baptism on Sunday 13 January.
  assert.equal(liturgicalSeason('2030-01-13'), 'christmas');
  // 2029: Epiphany on Sunday 7 January, so the Baptism is Monday 8 January.
  assert.equal(liturgicalSeason('2029-01-08'), 'christmas');
  assert.equal(liturgicalSeason('2029-01-09'), 'ordinary');
});

test('Lent and Easter', () => {
  // 2026: Ash Wednesday 18 February, Easter 5 April, Pentecost 24 May.
  assert.equal(liturgicalSeason('2026-02-17'), 'ordinary');
  assert.equal(liturgicalSeason('2026-02-18'), 'lent');
  assert.equal(liturgicalSeason('2026-04-04'), 'lent');
  assert.equal(liturgicalSeason('2026-04-05'), 'easter');
  assert.equal(liturgicalSeason('2026-05-24'), 'easter');
  assert.equal(liturgicalSeason('2026-05-25'), 'ordinary');
});
