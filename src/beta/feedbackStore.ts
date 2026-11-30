import { useCallback, useEffect, useState } from 'react';

// Utkastet till feedback sparas lokalt i webbläsaren tills testaren kopierar
// och skickar det. Inget skickas automatiskt någonstans.

export type DoorVerdict = 'bra' | 'för lätt' | 'för svår' | 'byt ut';

export interface DoorNote {
  verdict: DoorVerdict | null;
  note: string;
}

export interface FeedbackDraft {
  role: string;
  team: string;
  rating: number | null;
  wouldUse: 'Ja' | 'Kanske' | 'Nej' | null;
  good: string;
  change: string;
  name: string;
  doors: Record<number, DoorNote>;
}

const KEY = 'julkalender-beta:feedback';
const EMPTY: FeedbackDraft = {
  role: '',
  team: '',
  rating: null,
  wouldUse: null,
  good: '',
  change: '',
  name: '',
  doors: {},
};

const listeners = new Set<() => void>();

function load(): FeedbackDraft {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<FeedbackDraft>) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

let current = load();

function save(next: FeedbackDraft) {
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* privat läge – utkastet lever i minnet */
  }
  listeners.forEach((l) => l());
}

/** Delat utkast: både fliken "Tyck till" och luckbladet skriver hit. */
export function useFeedback() {
  const [draft, setDraft] = useState(current);
  useEffect(() => {
    const l = () => setDraft(current);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);

  const update = useCallback((patch: Partial<FeedbackDraft>) => save({ ...current, ...patch }), []);

  const setDoor = useCallback((day: number, patch: Partial<DoorNote>) => {
    const prev = current.doors[day] ?? { verdict: null, note: '' };
    const next = { ...prev, ...patch };
    const doors = { ...current.doors };
    if (!next.verdict && !next.note.trim()) delete doors[day];
    else doors[day] = next;
    save({ ...current, doors });
  }, []);

  const clear = useCallback(() => save(EMPTY), []);

  return { draft, update, setDoor, clear };
}

/** Feedbacken som ren text, redo att klistras in i ett sms eller mejl. */
export function feedbackText(draft: FeedbackDraft, doorTitles: Map<number, string>): string {
  const lines: string[] = ['Feedback: Julkalendern (beta)', ''];
  const add = (label: string, value: string | null | undefined) => {
    if (value && value.trim()) lines.push(`${label}: ${value.trim()}`);
  };
  add('Namn', draft.name);
  add('Roll', draft.role);
  add('Lag', draft.team);
  if (draft.rating) lines.push(`Helhetsbetyg: ${draft.rating}/5`);
  add('Skulle använda den med laget', draft.wouldUse);
  if (draft.good.trim()) lines.push('', 'Bra:', draft.good.trim());
  if (draft.change.trim()) lines.push('', 'Ändra/ta bort:', draft.change.trim());
  const days = Object.keys(draft.doors)
    .map(Number)
    .sort((a, b) => a - b);
  if (days.length) {
    lines.push('', 'Om luckorna:');
    for (const day of days) {
      const d = draft.doors[day];
      const parts = [d.verdict, d.note.trim()].filter(Boolean).join(' – ');
      lines.push(`- Lucka ${day} (${doorTitles.get(day) ?? ''}): ${parts}`);
    }
  }
  return lines.join('\n');
}

export const hasFeedback = (d: FeedbackDraft): boolean =>
  Boolean(d.rating || d.wouldUse || d.good.trim() || d.change.trim() || Object.keys(d.doors).length);
