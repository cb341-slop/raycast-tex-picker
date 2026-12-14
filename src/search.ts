import type { SymbolEntry } from "./catalog";

export function scoreEntry(
  entry: SymbolEntry,
  rawQuery: string,
): number | undefined {
  const query = rawQuery.trim();
  if (!query) return 0;

  const lowerQuery = query.toLocaleLowerCase();
  const slashlessTex = entry.tex.replace(/^\\/, "");
  const recommended =
    entry.aliases
      ?.filter((alias) => alias.priority === "recommended")
      .map((alias) => alias.term) ?? [];
  const optional =
    entry.aliases
      ?.filter((alias) => alias.priority === "optional")
      .map((alias) => alias.term) ?? [];
  const aliases = entry.aliases?.map((alias) => alias.term) ?? [];
  const equalsQuery = (value: string) =>
    value.toLocaleLowerCase() === lowerQuery;

  if (entry.symbol === query) return 0;

  // A single uppercase letter is an intentional shortcut for a blackboard-bold
  // number set. Other matches must preserve the typed case in the TeX command.
  if (/^[A-Z]$/.test(query)) {
    const blackboardLetter = entry.tex.match(/^\\mathbb\{([A-Z])\}$/)?.[1];
    if (blackboardLetter === query) return 1;
    if (entry.tex === query) return 2;
    if (entry.tex.includes(query)) return 7;
    return undefined;
  }

  if (entry.tex === query) return 1;
  if (equalsQuery(entry.name)) return 2;
  if (recommended.some(equalsQuery)) return 3;
  if (optional.some(equalsQuery)) return 4;
  if (entry.keywords.some(equalsQuery)) return 5;
  if (equalsQuery(slashlessTex)) return 6;

  const fields = [
    { values: [entry.name], weight: 10 },
    { values: aliases, weight: 12 },
    { values: entry.keywords, weight: 14 },
    { values: [slashlessTex], weight: 16 },
    { values: [entry.category], weight: 24 },
  ];
  const tokens = lowerQuery.split(/\s+/).filter(Boolean);
  let total = 20;

  for (const token of tokens) {
    let best: number | undefined;
    for (const field of fields) {
      for (const value of field.values) {
        const index = value.toLocaleLowerCase().indexOf(token);
        if (index < 0) continue;
        const tokenScore = field.weight + (index === 0 ? 0 : 3);
        if (best === undefined || tokenScore < best) best = tokenScore;
      }
    }
    if (best === undefined) return undefined;
    total += best;
  }

  return total;
}
