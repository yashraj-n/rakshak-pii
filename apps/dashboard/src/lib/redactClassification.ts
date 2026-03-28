import type { InferenceResponseEntity, SeverityLevel } from "@yashrajn-cipathon/common";

export type EntityToken = {
  entity: string;
  score: number;
  index: number;
  word: string;
};

export type CodeDetectionResult = {
  label: string;
  score: number;
};

const MAX_INDEX_GAP = 6;
const CODE_CONFIDENCE_THRESHOLD = 0.5;

const ENTITY_SEVERITY: Record<string, SeverityLevel> = {
  PANCARD: 'HIGH',
  API_KEY_ANTHROPIC: 'HIGH',
  API_KEY_GROQ: 'HIGH',
  API_KEY_OPENAI: 'HIGH',
  API_KEY_STRIPE: 'HIGH',
  API_KEY_GOOGLE: 'HIGH',
  API_KEY_AWS_ACCESS: 'HIGH',
  API_KEY_GITHUB: 'HIGH',
  API_KEY_GITLAB: 'HIGH',
  API_KEY_SLACK: 'HIGH',
  API_KEY_NPM: 'HIGH',
  JWT_TOKEN: 'HIGH',

  PERSON: 'MEDIUM',
  PER: 'MEDIUM',
  EMAIL: 'MEDIUM',
  PHONE_NUMBER: 'MEDIUM',
  ADDRESS: 'MEDIUM',
  DATE_OF_BIRTH: 'MEDIUM',
  IPV4_EXTERNAL: 'MEDIUM',
  IPV6_EXTERNAL: 'MEDIUM',
  API_KEY_GENERIC: 'MEDIUM',
  CODE: 'MEDIUM',

  IPV4_INTERNAL: 'LOW',
  IPV6_INTERNAL: 'LOW',
  USERNAME: 'LOW',
  ORGANIZATION: 'LOW',
  ORG: 'LOW',
  URL: 'LOW',
};

const DEFAULT_SEVERITY: SeverityLevel = 'MEDIUM';

function getSeverity(label: string): SeverityLevel {
  if (ENTITY_SEVERITY[label]) {
    return ENTITY_SEVERITY[label];
  }
  if (label.startsWith('CODE_')) {
    return ENTITY_SEVERITY['CODE'];
  }
  if (label.startsWith('API_KEY_')) {
    return 'HIGH';
  }
  return DEFAULT_SEVERITY;
}

type RegexRule = {
  pattern: RegExp;
  entity: string;
  score?: number;
};

const REGEX_RULES: RegexRule[] = [
  {
    pattern: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/gi,
    entity: 'PANCARD',
  },
  {
    pattern: /\bsk-ant-(?:api\d{2}-)?[A-Za-z0-9_-]{20,}\b/gi,
    entity: 'API_KEY_ANTHROPIC',
  },
  {
    pattern: /\bgsk_[A-Za-z0-9]{20,}\b/g,
    entity: 'API_KEY_GROQ',
  },
  {
    pattern: /\bsk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{20,}\b/gi,
    entity: 'API_KEY_OPENAI',
  },
  {
    pattern: /\b(?:sk|pk|rk)_(?:live|test)_[A-Za-z0-9]{16,}\b/g,
    entity: 'API_KEY_STRIPE',
  },
  {
    pattern: /\bAIza[0-9A-Za-z_-]{20,}\b/g,
    entity: 'API_KEY_GOOGLE',
  },
  {
    pattern: /\b(?:AKIA|ASIA|AIDA|AROA)[A-Z0-9]{16}\b/g,
    entity: 'API_KEY_AWS_ACCESS',
  },
  {
    pattern: /\bgh[pousr]_[A-Za-z0-9]{36}\b/g,
    entity: 'API_KEY_GITHUB',
  },
  {
    pattern: /\bglpat-[A-Za-z0-9_-]{20,}\b/g,
    entity: 'API_KEY_GITLAB',
  },
  {
    pattern: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g,
    entity: 'API_KEY_SLACK',
  },
  {
    pattern: /\b(?:NRAK|NRSP|NROS)-[A-Za-z0-9]{20,}\b/g,
    entity: 'API_KEY_NPM',
  },
  {
    pattern: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g,
    entity: 'JWT_TOKEN',
  },
  {
    pattern:
      /\b(?:(?:10|127)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}|169\.254(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){2}|192\.168(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){2}|172\.(?:1[6-9]|2\d|3[0-1])(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){2})\b/g,
    entity: 'IPV4_INTERNAL',
  },
  {
    pattern:
      /\b(?!(?:10|127)\.)(?!(?:169\.254)\.)(?!(?:192\.168)\.)(?!(?:172\.(?:1[6-9]|2\d|3[0-1]))\.)(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}\b/g,
    entity: 'IPV4_EXTERNAL',
  },
  {
    pattern: /\b(?:fc|fd)[0-9a-f]{2}:[0-9a-f:]{2,}\b/gi,
    entity: 'IPV6_INTERNAL',
  },
  {
    pattern: /\bfe[89ab][0-9a-f]:[0-9a-f:]{2,}\b/gi,
    entity: 'IPV6_INTERNAL',
  },
  {
    pattern: /\b::1\b/g,
    entity: 'IPV6_INTERNAL',
  },
  {
    pattern:
      /\b(?!(?:fc|fd)[0-9a-f]{2}:)(?!fe[89ab][0-9a-f]:)(?!::1\b)(?:[0-9a-f]{1,4}:){2,7}[0-9a-f]{1,4}\b/gi,
    entity: 'IPV6_EXTERNAL',
  },
  {
    pattern:
      /\b(?:api[_-]?key|token|secret)[\s:=]{1,5}[A-Za-z0-9_\-]{20,}\b/gi,
    entity: 'API_KEY_GENERIC',
  },
];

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

function toGlobalRegExp(re: RegExp): RegExp {
  const flags = re.flags.includes('g') ? re.flags : `${re.flags}g`;
  return new RegExp(re.source, flags);
}

function collectRegexRuleSpans(text: string, rules: RegexRule[]): Span[] {
  const spans: Span[] = [];

  for (const rule of rules) {
    const re = toGlobalRegExp(rule.pattern);

    let match: RegExpExecArray | null = re.exec(text);
    while (match) {
      const matched = match[0];
      if (matched.length > 0 && match.index >= 0) {
        spans.push({
          start: match.index,
          end: match.index + matched.length,
          label: rule.entity,
          avgScore: rule.score ?? 1,
        });
      }

      if (matched.length === 0) {
        re.lastIndex += 1;
      }
      match = re.exec(text);
    }
  }

  return spans;
}

function overlaps(a: Span, b: Span): boolean {
  return a.start < b.end && b.start < a.end;
}

function mergeNonOverlappingSpans(primary: Span[], secondary: Span[]): Span[] {
  const merged: Span[] = [...primary];

  for (const span of secondary) {
    const hasOverlap = merged.some((existing) => overlaps(existing, span));
    if (!hasOverlap) {
      merged.push(span);
    }
  }

  return merged;
}

function applySpans(text: string, spans: Span[]): string {
  const byStartDesc = [...spans].sort((a, b) => b.start - a.start);
  let out = text;
  for (const s of byStartDesc) {
    out = out.slice(0, s.start) + `[${s.label}]` + out.slice(s.end);
  }
  return out;
}

function collectCodeSpans(text: string, codeResult: CodeDetectionResult): Span[] {
  // A simple heuristic rule to avoid completely plain english text being flagged as code
  // Code almost certainly has some programming symbols or keywords.
  if (!/[=;{}[\]()></+\-*/]|\b(function|def|const|let|var|class|import|return|if|else|for|while)\b/.test(text)) {
    return [];
  }

  // CodeBERTa forces a prediction onto one of the 6 languages.
  // Increase the confidence threshold significantly to prevent false positives on natural language.
  if (codeResult.score < 0.90) {
    return [];
  }

  return [
    {
      start: 0,
      end: text.length,
      label: 'CODE',
      avgScore: codeResult.score,
    },
  ];
}

function spansToEntities(text: string, spans: Span[]): InferenceResponseEntity[] {
  return spans.map((s) => ({
    word: text.slice(s.start, s.end),
    entity: s.label,
    score: s.avgScore,
    start: s.start,
    end: s.end,
    severity: getSeverity(s.label),
  }));
}

export function classifyAndLocate(
  text: string,
  tokens: EntityToken[],
  codeResult?: CodeDetectionResult,
): { redacted: string; entities: InferenceResponseEntity[] } {
  const groups = groupEntityTokens(tokens);
  const entitySpans = collectSpans(text, groups);
  const regexSpans = collectRegexRuleSpans(text, REGEX_RULES);
  const codeSpans = codeResult ? collectCodeSpans(text, codeResult) : [];
  const piiSpans = mergeNonOverlappingSpans(regexSpans, entitySpans);
  const spans = mergeNonOverlappingSpans(piiSpans, codeSpans);
  return {
    redacted: applySpans(text, spans),
    entities: spansToEntities(text, spans),
  };
}

export function redactFromClassification(
  text: string,
  tokens: EntityToken[],
  codeResult?: CodeDetectionResult,
): string {
  return classifyAndLocate(text, tokens, codeResult).redacted;
}
