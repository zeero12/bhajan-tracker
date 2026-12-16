import { MantraDefinition } from './types';

// NOTE: Listen mode is intentionally parked and not built in this slice.

export const SELECTED_MANTRA_STORAGE_KEY = 'bhakti_selected_mantra_id';
export const CUSTOM_MANTRA_STORAGE_KEY = 'bhakti_custom_mantra';
export const DEFAULT_MANTRA_ID = 'hare-krishna';

/**
 * Single setting controlling Type mode letter comparison:
 * - true: compare ignoring upper/lower case while displaying proper capitals
 * - false: require exact upper/lower case match
 */
export const CASE_INSENSITIVE_TYPING = true;

export const CUSTOM_MANTRA_EMPTY_TEXT = 'Set Custom Mantra';

/**
 * Single source of truth for all 10 preset mantras and their screenRepeat counts.
 * Custom mantra is resolved dynamically via getCustomScreenRepeat.
 */
export const PRESET_MANTRAS: ReadonlyArray<MantraDefinition> = [
  { id: 'radha', name: 'Radha', lines: ['Radha'], screenRepeat: 6 },
  { id: 'ram', name: 'Ram', lines: ['Ram'], screenRepeat: 6 },
  { id: 'shiv', name: 'Shiv', lines: ['Shiv'], screenRepeat: 6 },
  {
    id: 'samb-sadashiv',
    name: 'Samb Sadashiv',
    lines: ['Samb Sadashiv'],
    screenRepeat: 3,
  },
  {
    id: 'sita-ram',
    name: 'Shri Sita Ram',
    lines: ['Shri Sita Ram'],
    screenRepeat: 3,
  },
  {
    id: 'radha-vallabh',
    name: 'Radha Vallabh Shri Harivansh',
    lines: ['Radha Vallabh Shri Harivansh'],
    screenRepeat: 3,
  },
  {
    id: 'kunj-bihari',
    name: 'Kunj Bihari Shri Haridas',
    lines: ['Kunj Bihari Shri Haridas'],
    screenRepeat: 3,
  },
  {
    id: 'hare-krishna',
    name: 'Hare Krishna Maha Mantra',
    lines: [
      'Hare Krishna Hare Krishna Krishna Krishna Hare Hare',
      'Hare Ram Hare Ram Ram Ram Hare Hare',
    ],
    screenRepeat: 1,
  },
  {
    id: 'radhe-krishna',
    name: 'Radhe Krishna',
    lines: [
      'Radhe Krishna Radhe Krishna Krishna Krishna Radhe Radhe Radhe Shyam Radhe Shyam Shyam Shyam Radhe Radhe',
    ],
    screenRepeat: 1,
  },
  {
    id: 'krishnaya-vasudevaya',
    name: 'Om Krishnaya Vasudevaya',
    lines: [
      'Om Krishnaya Vasudevaya Haraye Paramatmane Pranatah Kleshanashaya Govindaya Namo Namah',
    ],
    screenRepeat: 1,
  },
];

export const ALL_MANTRA_IDS = [
  ...PRESET_MANTRAS.map((m) => m.id),
  'custom',
] as const;

/**
 * Calculate how many times a custom mantra repeats on one screen:
 * - empty: 0 (prompts "Set Custom Mantra")
 * - 1 word: 6
 * - several words: as many as fit ~90 characters joined by spaces (at most 3, at least 1)
 */
export function getCustomScreenRepeat(customText: string): number {
  const trimmed = customText.trim().replace(/\s+/g, ' ');
  if (!trimmed) return 0;

  const words = trimmed.split(' ');
  if (words.length === 1) return 6;

  for (let repeat = 3; repeat >= 2; repeat--) {
    const totalChars = repeat * trimmed.length + (repeat - 1);
    if (totalChars <= 90) {
      return repeat;
    }
  }
  return 1;
}

export interface ResolvedMantra extends MantraDefinition {
  /** Single mantra text on one line (two-line mantras joined by a single space). */
  singleNaamText: string;
  /** Display lines for Type mode (1 line joined by spaces, or 2 lines for Hare Krishna). */
  screenLines: string[];
  /** Flat comparison string for Type mode (lines/repetitions joined by single spaces). */
  targetText: string;
  /** True when the custom mantra has no saved text yet. */
  isEmptyCustom: boolean;
}

/** Resolve a mantra by ID (including 'custom' with saved text) into screen & counting data. */
export function resolveMantra(
  mantraId: string,
  customText: string = ''
): ResolvedMantra {
  if (mantraId === 'custom') {
    const trimmed = customText.trim().replace(/\s+/g, ' ');
    if (!trimmed) {
      return {
        id: 'custom',
        name: 'Custom Mantra',
        lines: [],
        screenRepeat: 0,
        singleNaamText: CUSTOM_MANTRA_EMPTY_TEXT,
        screenLines: [CUSTOM_MANTRA_EMPTY_TEXT],
        targetText: '',
        isEmptyCustom: true,
      };
    }

    const screenRepeat = getCustomScreenRepeat(trimmed);
    const screenText = Array(screenRepeat).fill(trimmed).join(' ');
    return {
      id: 'custom',
      name: 'Custom Mantra',
      lines: [trimmed],
      screenRepeat,
      singleNaamText: trimmed,
      screenLines: [screenText],
      targetText: screenText,
      isEmptyCustom: false,
    };
  }

  const preset =
    PRESET_MANTRAS.find((m) => m.id === mantraId) ??
    PRESET_MANTRAS.find((m) => m.id === DEFAULT_MANTRA_ID)!;

  if (preset.lines.length > 1) {
    const joined = preset.lines.join(' ');
    return {
      ...preset,
      singleNaamText: joined,
      screenLines: preset.lines,
      targetText: joined,
      isEmptyCustom: false,
    };
  }

  const single = preset.lines[0];
  const repeated = Array(preset.screenRepeat).fill(single).join(' ');
  return {
    ...preset,
    singleNaamText: single,
    screenLines: [repeated],
    targetText: repeated,
    isEmptyCustom: false,
  };
}

/** Return the list of all 11 mantras (10 presets + custom) for selector display. */
export function getAllMantras(customText: string = ''): ResolvedMantra[] {
  return ALL_MANTRA_IDS.map((id) => resolveMantra(id, customText));
}

export type TypedCharState = 'correct' | 'wrong' | 'untyped';

export interface TypedScreenEvaluation {
  /** Number of completed exact repetitions (0 .. mantra.screenRepeat). */
  completedNaam: number;
  /** Per-character match states aligned with mantra.targetText. */
  charStates: TypedCharState[];
  /** Number of characters typed so far (clamped to targetText length). */
  typedCount: number;
  totalChars: number;
  /** True when every repetition on the screen has been typed cleanly. */
  isScreenComplete: boolean;
}

function charsMatch(a: string, b: string): boolean {
  if (CASE_INSENSITIVE_TYPING) {
    return a.toLowerCase() === b.toLowerCase();
  }
  return a === b;
}

/**
 * Single shared counting rule for Type mode:
 * - Each completed exact repetition adds 1 count (a partly typed naam adds 0).
 * - For multi-repetition screens, each repetition except the last ends on space or Enter.
 * - For two-line mantras (Hare Krishna), line 1 then space/Enter then line 2 must match.
 * - Full screen completion adds nothing extra beyond each completed naam.
 */
export function evaluateTypedScreen(
  typedRaw: string,
  mantra: ResolvedMantra
): TypedScreenEvaluation {
  const { targetText, screenRepeat, lines } = mantra;
  const totalChars = targetText.length;

  if (screenRepeat === 0 || totalChars === 0) {
    return {
      completedNaam: 0,
      charStates: [],
      typedCount: 0,
      totalChars: 0,
      isScreenComplete: false,
    };
  }

  // Normalize line breaks to single spaces so Enter or Space separates repetitions/lines
  const normalizedTyped = typedRaw.replace(/\r?\n/g, ' ');
  const typedCount = Math.min(normalizedTyped.length, totalChars);

  const charStates: TypedCharState[] = new Array(totalChars);
  for (let i = 0; i < totalChars; i++) {
    if (i >= normalizedTyped.length) {
      charStates[i] = 'untyped';
    } else {
      charStates[i] = charsMatch(normalizedTyped[i], targetText[i])
        ? 'correct'
        : 'wrong';
    }
  }

  let completedNaam = 0;

  if (lines.length > 1) {
    // Two-line mantra (Hare Krishna, repeat 1): both lines must match exactly
    const allCorrect =
      normalizedTyped.length >= totalChars &&
      charStates.every((state) => state === 'correct');
    completedNaam = allCorrect ? 1 : 0;
  } else {
    const unitLen = lines[0].length;
    const stride = unitLen + 1;

    for (let rep = 0; rep < screenRepeat; rep++) {
      const start = rep * stride;
      const end = start + unitLen;
      if (normalizedTyped.length < end) break;

      let repExact = true;
      for (let idx = start; idx < end; idx++) {
        if (charStates[idx] !== 'correct') {
          repExact = false;
          break;
        }
      }
      if (!repExact) continue;

      const isLastRep = rep === screenRepeat - 1;
      if (isLastRep) {
        completedNaam += 1;
      } else if (
        normalizedTyped.length > end &&
        normalizedTyped[end] === ' '
      ) {
        completedNaam += 1;
      }
    }
  }

  const isScreenComplete =
    completedNaam === screenRepeat &&
    normalizedTyped.length >= totalChars &&
    charStates.every((state) => state === 'correct');

  return {
    completedNaam,
    charStates,
    typedCount,
    totalChars,
    isScreenComplete,
  };
}
