export type AssistantTurn = {
  role: "user" | "model";
  text: string;
};

export const MAX_ASSISTANT_HISTORY_TURNS = 10;
export const MAX_ASSISTANT_HISTORY_ENTRY_CHARS = 4000;
export const MAX_ASSISTANT_TOTAL_HISTORY_CHARS = 12_000;

/**
 * Normalizes and bounds conversation history in chronological order so
 * multi-turn requests stay within the backend's per-entry and total limits.
 */
export function prepareAssistantHistory(
  turns: readonly AssistantTurn[],
): AssistantTurn[] {
  const recent = turns
    .slice(-MAX_ASSISTANT_HISTORY_TURNS)
    .map((turn) => ({
      role: turn.role,
      text: turn.text.trim().slice(0, MAX_ASSISTANT_HISTORY_ENTRY_CHARS),
    }))
    .filter((turn) => turn.text.length > 0);

  const bounded: AssistantTurn[] = [];
  let totalChars = 0;
  for (let i = recent.length - 1; i >= 0; i--) {
    const entry = recent[i];
    if (totalChars + entry.text.length > MAX_ASSISTANT_TOTAL_HISTORY_CHARS) {
      break;
    }
    bounded.unshift(entry);
    totalChars += entry.text.length;
  }
  return bounded;
}
