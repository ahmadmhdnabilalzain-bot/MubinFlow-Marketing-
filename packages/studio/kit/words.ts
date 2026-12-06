// Splitting text for staggering. Words are the unit. Letters are
// allowed for Latin text only: an Arabic letter changes shape with
// its neighbours, so cutting between letters breaks the word. Asking
// for letters on Arabic text returns words.
import { stagger, type StaggerFrom } from '../src/core';

const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;

export const hasArabic = (s: string): boolean => ARABIC.test(s);

export const splitWords = (text: string): string[] =>
  text.split(/\s+/).filter(Boolean);

/** Words, or letters when asked and the text is not Arabic. */
export function splitText(text: string, by: 'word' | 'char' = 'word')
  : string[] {
  if (by === 'char' && !hasArabic(text)) return Array.from(text);
  return splitWords(text);
}

export interface WrapOptions {
  by?: 'word' | 'char';
  className?: string;
}

/** Replaces an element's text by one inline-block span per unit and
 * returns the spans. Spaces stay as text between words. */
export function wrapWords(el: HTMLElement, o: WrapOptions = {}): HTMLElement[] {
  const text = el.textContent ?? '';
  const by = o.by === 'char' && !hasArabic(text) ? 'char' : 'word';
  const parts = by === 'char' ? Array.from(text) : splitWords(text);
  el.textContent = '';
  const spans: HTMLElement[] = [];
  parts.forEach((p, i) => {
    const s = document.createElement('span');
    s.className = o.className ?? 'w';
    s.style.display = 'inline-block';
    s.style.whiteSpace = 'pre';
    s.textContent = p;
    el.appendChild(s);
    if (by === 'word' && i < parts.length - 1) {
      el.appendChild(document.createTextNode(' '));
    }
    spans.push(s);
  });
  return spans;
}

export interface WordStarts {
  /** Seconds between neighbours (times the farthest distance). */
  each?: number;
  /** In reading order: the first word of Arabic is the right-hand one. */
  from?: StaggerFrom;
}

/** Start time, in seconds, for each of n words. */
export function wordStarts(n: number, o: WordStarts = {}): number[] {
  return stagger({ count: n, each: o.each ?? 0.07,
    from: o.from ?? 'first' }).starts;
}
