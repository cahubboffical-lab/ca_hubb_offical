
import { knowledgeBase } from "./knowledge-base.mjs";

const normalize = value => String(value || "")
  .toLowerCase()
  .replace(/[^\p{L}\p{N}\s]/gu, " ")
  .replace(/\s+/g, " ")
  .trim();

export function retrieveKnowledge(question) {
  const q = " " + normalize(question) + " ";

  const ranked = knowledgeBase.map(record => {
    let score = 0;

    for (const alias of record.aliases) {
      const term = normalize(alias);

      if (term && q.includes(" " + term + " "))
        score = Math.max(score, term.split(" ").length * 10 + term.length);
    }

    return { record, score };
  }).filter(x => x.score > 0)
    .sort((a,b) => b.score - a.score);

  return ranked[0]?.record || null;
}
