import type { InferenceResponseEntity } from "@yashrajn-cipathon/common";

export type EntityToken = {
  entity: string;
  score: number;
  index: number;
  word: string;
};

const MAX_INDEX_GAP = 6;

type EntityGroup = {
  label: string;
  words: string[];
  scores: number[];
  firstIndex: number;
  lastIndex: number;
};

type Span = {
  start: number;
  end: number;
  label: string;
  avgScore: number;
};

export function normalizeEntityLabel(entity: string): string {
  return entity.replace(/^[BI]-/, "");
}

function escapeRegExp(s: string): string {
  return s.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
}

function groupEntityTokens(tokens: EntityToken[]): EntityGroup[] {
  const sorted = [...tokens].sort((a, b) => a.index - b.index);
  const groups: EntityGroup[] = [];
  for (const t of sorted) {
    const label = normalizeEntityLabel(t.entity);
    const prev = groups[groups.length - 1];
    if (
      prev &&
      prev.label === label &&
      t.index - prev.lastIndex <= MAX_INDEX_GAP
    ) {
      prev.words.push(t.word);
      prev.scores.push(t.score);
      prev.lastIndex = t.index;
    } else {
      groups.push({
        label,
        words: [t.word],
        scores: [t.score],
        firstIndex: t.index,
        lastIndex: t.index,
      });
    }
  }
  return groups;
}

function findSequentialMatch(
  text: string,
  words: string[],
  startFrom: number,
): { start: number; end: number } | null {
  if (words.length === 0) return null;
  let from = startFrom;
  while (from <= text.length) {
    const start = text.indexOf(words[0], from);
    if (start === -1) return null;
    let end = start + words[0].length;
    let valid = true;
    for (let w = 1; w < words.length; w++) {
      const word = words[w];
      if (text.startsWith(word, end)) {
        end += word.length;
        continue;
      }
      const rest = text.slice(end);
      const sep = /^[\s\-\/]*/.exec(rest);
      const sepLen = sep ? sep[0].length : 0;
      if (text.startsWith(word, end + sepLen)) {
        end += sepLen + word.length;
        continue;
      }
      valid = false;
      break;
    }
    if (valid) return { start, end };
    from = start + 1;
  }
  return null;
}

function findEntitySpan(
  text: string,
  words: string[],
  startFrom: number,
): { start: number; end: number } | null {
  const seq = findSequentialMatch(text, words, startFrom);
  if (seq) return seq;
  if (words.length === 0) return null;
  const pattern = words.map(escapeRegExp).join("[\\s\\-\\/]*");
  const re = new RegExp(pattern);
  for (let i = startFrom; i < text.length; i++) {
    const slice = text.slice(i);
    const hit = slice.match(re);
    if (hit && hit.index === 0) {
      return { start: i, end: i + hit[0].length };
    }
  }
  return null;
}

function averageScore(scores: number[]): number {
  return scores.reduce((sum, s) => sum + s, 0) / scores.length;
}

function collectSpans(text: string, groups: EntityGroup[]): Span[] {
  const ordered = [...groups].sort((a, b) => a.firstIndex - b.firstIndex);
  const spans: Span[] = [];
  let cursor = 0;
  for (const g of ordered) {
    const m = findEntitySpan(text, g.words, cursor);
    if (m) {
      spans.push({
        start: m.start,
        end: m.end,
        label: g.label,
        avgScore: averageScore(g.scores),
      });
      cursor = m.end;
    }
  }
  return spans;
}

function applySpans(text: string, spans: Span[]): string {
  const byStartDesc = [...spans].sort((a, b) => b.start - a.start);
  let out = text;
  for (const s of byStartDesc) {
    out = out.slice(0, s.start) + `[${s.label}]` + out.slice(s.end);
  }
  return out;
}

function spansToEntities(text: string, spans: Span[]): InferenceResponseEntity[] {
  return spans.map((s) => ({
    word: text.slice(s.start, s.end),
    entity: s.label,
    score: s.avgScore,
    start: s.start,
    end: s.end,
  }));
}

export function classifyAndLocate(
  text: string,
  tokens: EntityToken[],
): { redacted: string; entities: InferenceResponseEntity[] } {
  const groups = groupEntityTokens(tokens);
  const spans = collectSpans(text, groups);
  return {
    redacted: applySpans(text, spans),
    entities: spansToEntities(text, spans),
  };
}

export function redactFromClassification(text: string, tokens: EntityToken[]): string {
  return classifyAndLocate(text, tokens).redacted;
}
