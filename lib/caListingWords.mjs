export const wordLimits = { name: 15, description: 100 };
export function countWords(text) {
  return String(text ?? "").match(/\S+/gu)?.length ?? 0;
}
export function shorten(text, limit) {
  const value = String(text ?? "");
  let n = 0;
  for (const match of value.matchAll(/\S+/gu)) {
    if (++n > limit) return value.slice(0, match.index).trimEnd();
  }
  return value;
}
export function inputWords(field, previous, next) {
  const limit = wordLimits[field];
  if (!limit || countWords(next) <= limit) return next;
  const old = String(previous ?? "");
  // Keep existing long listings editable without discarding their last words.
  if (countWords(old) > limit && (countWords(next) < countWords(old) ||
      (countWords(next) === countWords(old) && next.length <= old.length))) return next;
  return next.startsWith(old) && countWords(old) <= limit ? shorten(next, limit) : old;
}
export function invalidWords(translations) {
  for (const [language, row] of Object.entries(translations || {})) {
    for (const field of Object.keys(wordLimits)) {
      if (countWords(row?.[field]) > wordLimits[field]) {
        return {language, message: (field === "name" ? "Title" : "Description") +
          " must be at most " + wordLimits[field] + " words."};
      }
    }
  }
  return null;
}
