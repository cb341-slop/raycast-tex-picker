const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

const catalogSource = fs.readFileSync("src/catalog.ts", "utf8");
const compiled = ts.transpileModule(catalogSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const moduleBox = { exports: {} };
vm.runInNewContext(
  `(function (exports, module) { ${compiled} })(moduleBox.exports, moduleBox)`,
  { moduleBox },
);
const catalogSymbols = moduleBox.exports.symbols;
const superscriptDigits = [
  ["0", "⁰", "zero", "zeroth"],
  ["1", "¹", "one", "first"],
  ["2", "²", "two", "second"],
  ["3", "³", "three", "third"],
  ["4", "⁴", "four", "fourth"],
  ["5", "⁵", "five", "fifth"],
  ["6", "⁶", "six", "sixth"],
  ["7", "⁷", "seven", "seventh"],
  ["8", "⁸", "eight", "eighth"],
  ["9", "⁹", "nine", "ninth"],
];
const subscriptDigits = [
  ["0", "₀", "zero"],
  ["1", "₁", "one"],
  ["2", "₂", "two"],
  ["3", "₃", "three"],
  ["4", "₄", "four"],
  ["5", "₅", "five"],
  ["6", "₆", "six"],
  ["7", "₇", "seven"],
  ["8", "₈", "eight"],
  ["9", "₉", "nine"],
];
const subscriptLetters = [
  ["a", "ₐ", "a"],
  ["e", "ₑ", "e"],
  ["h", "ₕ", "h"],
  ["i", "ᵢ", "i"],
  ["j", "ⱼ", "j"],
  ["k", "ₖ", "k"],
  ["l", "ₗ", "l"],
  ["m", "ₘ", "m"],
  ["n", "ₙ", "n"],
  ["o", "ₒ", "o"],
  ["p", "ₚ", "p"],
  ["r", "ᵣ", "r"],
  ["s", "ₛ", "s"],
  ["t", "ₜ", "t"],
  ["u", "ᵤ", "u"],
  ["v", "ᵥ", "v"],
  ["x", "ₓ", "x"],
  ["schwa", "ₔ", "schwa"],
  ["beta", "ᵦ", "beta", "_{\\beta}"],
  ["gamma", "ᵧ", "gamma", "_{\\gamma}"],
  ["rho", "ᵨ", "rho", "_{\\rho}"],
  ["phi", "ᵩ", "phi", "_{\\phi}"],
  ["chi", "ᵪ", "chi", "_{\\chi}"],
];
const subscriptOperators = [
  ["plus", "₊", "+"],
  ["minus", "₋", "-"],
  ["equals", "₌", "="],
  ["left-parenthesis", "₍", "("],
  ["right-parenthesis", "₎", ")"],
];
const subscriptValues = [
  ...subscriptDigits.map(([key, symbol, word]) => ({
    key,
    symbol,
    label: word,
    tex: `_${key}`,
    kind: "digit",
  })),
  ...subscriptLetters.map(([key, symbol, label, tex]) => ({
    key,
    symbol,
    label,
    tex: tex ?? `_${key}`,
    kind: "letter",
  })),
  ...subscriptOperators.map(([key, symbol, value]) => ({
    key,
    symbol,
    label: key.replace("-", " "),
    tex: `_{${value}}`,
    kind: "operator",
  })),
];
const numberWords = {
  1: "one",
  2: "two",
  3: "three",
  4: "four",
  5: "five",
  7: "seven",
};
const denominatorWords = {
  2: ["half", "halves"],
  3: ["third", "thirds"],
  4: ["quarter", "quarters"],
  5: ["fifth", "fifths"],
  6: ["sixth", "sixths"],
  7: ["seventh", "sevenths"],
  8: ["eighth", "eighths"],
  9: ["ninth", "ninths"],
  10: ["tenth", "tenths"],
};
const fractionValues = [
  [1, 2, "½"],
  [1, 3, "⅓"],
  [2, 3, "⅔"],
  [1, 4, "¼"],
  [3, 4, "¾"],
  [1, 5, "⅕"],
  [2, 5, "⅖"],
  [3, 5, "⅗"],
  [4, 5, "⅘"],
  [1, 6, "⅙"],
  [5, 6, "⅚"],
  [1, 7, "⅐"],
  [1, 8, "⅛"],
  [3, 8, "⅜"],
  [5, 8, "⅝"],
  [7, 8, "⅞"],
  [1, 9, "⅑"],
  [1, 10, "⅒"],
].map(([numerator, denominator, symbol]) => {
  const denominatorWord =
    denominatorWords[denominator][numerator === 1 ? 0 : 1];
  return {
    numerator,
    denominator,
    symbol,
    spoken: `${numberWords[numerator]} ${denominatorWord}`,
  };
});
const proposedEntries = [
  {
    id: "proposed-planck-constant",
    symbol: "h",
    tex: "h",
    name: "Planck constant",
    category: "Scientific Constants",
    keywords: [],
    isNew: true,
  },
  ...superscriptDigits.map(([digit, symbol, word]) => ({
    id: `proposed-superscript-${digit}`,
    symbol,
    tex: `^${digit}`,
    name:
      digit === "2"
        ? "squared"
        : digit === "3"
          ? "cubed"
          : `superscript ${word}`,
    category: "Powers & Scripts",
    keywords: [],
    isNew: true,
  })),
  ...subscriptValues.map(({ key, symbol, label, tex }) => ({
    id: `proposed-subscript-${key}`,
    symbol,
    tex,
    name: `subscript ${label}`,
    category: "Subscripts",
    keywords: [],
    isNew: true,
  })),
  ...fractionValues.map(({ numerator, denominator, symbol, spoken }) => ({
    id: `proposed-fraction-${numerator}-${denominator}`,
    symbol,
    tex: `\\frac{${numerator}}{${denominator}}`,
    name: spoken,
    category: "Fractions",
    keywords: [],
    isNew: true,
  })),
];
const symbols = [...catalogSymbols, ...proposedEntries];

const proposals = new Map();
function add(ids, terms, rationale, priority = "recommended") {
  for (const id of Array.isArray(ids) ? ids : [ids]) {
    const current = proposals.get(id) ?? [];
    current.push({ terms, rationale, priority });
    proposals.set(id, current);
  }
}

for (const [digit, , word, ordinal] of superscriptDigits) {
  add(
    `proposed-superscript-${digit}`,
    [
      `superscript ${digit}`,
      `superscript ${word}`,
      `power ${digit}`,
      `${ordinal} power`,
      `exponent ${digit}`,
      `to the ${ordinal}`,
      `raised to ${digit}`,
      `raised to the ${ordinal}`,
      ...(digit === "2"
        ? ["square power", "square exponent", "to the power of two"]
        : []),
      ...(digit === "3"
        ? ["cube", "cube power", "cube exponent", "to the power of three"]
        : []),
    ],
    "Adds missing Unicode exponent notation with numeric, written, and spoken power forms.",
  );
}

for (const { key, label, tex, kind } of subscriptValues) {
  const literal = tex.startsWith("_{")
    ? tex.slice(2, -1).replace(/^\\/, "")
    : tex.slice(1);
  const aliases = [
    `subscript ${literal}`,
    `subscript ${label}`,
    `${label} subscript`,
    `lower ${label}`,
    `index ${label}`,
    `unicode subscript ${label}`,
    `_${literal}`,
    `_{${literal}}`,
    ...(kind === "digit"
      ? [`chemical subscript ${literal}`, `below ${label}`]
      : []),
    ...(key === "i" ? ["index i", "sequence index i"] : []),
    ...(key === "n" ? ["index n", "sequence index n"] : []),
  ];
  add(
    `proposed-subscript-${key}`,
    [...new Set(aliases)],
    "Adds directly insertable Unicode subscript notation with literal, spoken, TeX-like, and indexing forms.",
  );
}

for (const { numerator, denominator, spoken } of fractionValues) {
  const numeratorWord = numberWords[numerator];
  const singularDenominator = denominatorWords[denominator][0];
  add(
    `proposed-fraction-${numerator}-${denominator}`,
    [
      `${numerator}/${denominator}`,
      `${numerator} over ${denominator}`,
      `${numeratorWord} over ${denominator}`,
      spoken.replace(" ", "-"),
      `fraction ${spoken}`,
      `vulgar fraction ${numerator}/${denominator}`,
      `unicode fraction ${numerator}/${denominator}`,
      ...(numerator === 1
        ? [singularDenominator, `a ${singularDenominator}`]
        : []),
    ],
    "Adds a standard Unicode vulgar fraction with numeric, written, spoken, and TeX forms.",
  );
}

// Familiar spellings, pronunciations, and scientific usage.
add(
  "proposed-planck-constant",
  [
    "planck",
    "plank",
    "planck constant",
    "plank constant",
    "planck's constant",
    "ordinary planck constant",
    "non reduced planck constant",
    "non-reduced planck constant",
    "not reduced planck constant",
    "unreduced planck constant",
    "full planck constant",
    "quantum of action",
  ],
  "Adds the missing ordinary Planck constant and separates it from reduced Planck constant ℏ.",
);
add("10-lambda", ["lamda"], "Common phonetic misspelling.");
add("11-mu", ["micro", "micron"], "Common spoken and SI-prefix names.");
add("12-nu", ["frequency"], "Common physics usage.", "optional");
add("13-xi", ["ksi"], "Common transliteration/search spelling.", "optional");
add("14-omicron", ["little o"], "Spoken description.", "optional");
add(
  "15-pi",
  ["circle ratio", "3.14159"],
  "Searches by meaning or familiar value.",
);
add("16-rho", ["density", "resistivity"], "Common physics usage.");
add(
  "17-sigma",
  ["standard deviation", "volatility"],
  "Common statistics usage.",
);
add(
  "18-tau",
  ["time constant", "2 pi", "circle constant"],
  "Common engineering and mathematics usage.",
);
add(
  "20-phi",
  ["golden ratio", "golden mean", "fi"],
  "Common meaning and phonetic spelling.",
);
add("21-chi", ["chi squared", "chi square test"], "Common statistics usage.");
add(
  "22-psi",
  ["wave function", "wavefunction"],
  "Common quantum-mechanics usage.",
);
add(
  "23-omega",
  ["angular velocity", "angular frequency", "ohm"],
  "Common physics and electrical usage.",
);
add(
  "26-capital-gamma",
  ["gamma function"],
  "Common mathematical usage.",
  "optional",
);
add(
  "27-capital-delta",
  ["change", "difference", "discriminant"],
  "Common mathematics and science usage.",
);
add(
  "34-capital-lambda",
  ["cosmological constant"],
  "Common physics usage.",
  "optional",
);
add(
  "39-capital-pi",
  ["product notation", "product operator"],
  "Spoken mathematical description.",
);
add(
  "41-capital-sigma",
  ["summation", "sum notation", "sum operator"],
  "Spoken mathematical description.",
);
add(
  "47-capital-omega",
  ["ohm", "resistance", "last"],
  "Common electrical and symbolic meanings.",
);
add(
  ["48-varepsilon", "49-vartheta", "50-varpi", "51-varrho", "53-varphi"],
  ["alternate form", "alternate glyph"],
  "Users often describe variant glyphs as alternate forms.",
  "optional",
);
add(
  "52-varsigma",
  ["final sigma", "word final sigma"],
  "Standard linguistic name.",
);
add("54-digamma", ["wau", "archaic greek"], "Historical names.", "optional");

// Logic and set notation, including ASCII and spoken input.
add(
  "55-for-all",
  ["forall", "for every", "universal", "all x"],
  "Common plain-text and spoken forms.",
);
add(
  "56-there-exists",
  ["there exists", "there is", "some x", "existential quantifier"],
  "Common plain-text and spoken forms.",
);
add(
  "57-does-not-exist",
  ["not exists", "no such", "nexists"],
  "Common plain-text and spoken forms.",
);
add(
  "58-element-of",
  ["in set", "belongs to", "member of", "in"],
  "Common spoken and code-adjacent forms.",
);
add(
  "59-not-element-of",
  ["not in", "notin", "not a member"],
  "Common ASCII/TeX-like and spoken forms.",
);
add(
  "60-contains-as-member",
  ["owns", "reverse element", "such that"],
  "Alternative relation descriptions.",
  "optional",
);
add(
  ["61-empty-set", "62-empty-set-variant", "206-empty"],
  ["emptyset", "null set", "nothing"],
  "TeX command without slash and spoken descriptions.",
);
add(
  "63-subset",
  ["proper subset", "contained by"],
  "More precise and spoken terminology.",
);
add(
  "64-subset-or-equal",
  ["subset equal", "subseteq", "included in"],
  "TeX-like and spoken forms.",
);
add(
  "65-superset",
  ["proper superset", "contains set"],
  "More precise and spoken terminology.",
);
add(
  "66-superset-or-equal",
  ["superset equal", "supseteq", "contains or equals"],
  "TeX-like and spoken forms.",
);
add("67-not-subset", ["not subset", "nsubset"], "TeX-like and spoken forms.");
add(
  "68-not-subset-or-equal",
  ["not subset equal", "nsubseteq"],
  "TeX-like and spoken forms.",
);
add(
  "69-union",
  ["cup", "set or", "combine sets"],
  "Visual/TeX and spoken descriptions.",
);
add(
  "70-intersection",
  ["cap", "set and", "common elements"],
  "Visual/TeX and spoken descriptions.",
);
add(
  "71-set-difference",
  ["set minus", "relative complement", "backslash"],
  "Common spoken and keyboard descriptions.",
);
add(
  "72-logical-and",
  ["and", "wedge", "conjunction", "&&"],
  "Plain-text, visual, and programming forms.",
);
add(
  "73-logical-or",
  ["or", "vee", "disjunction", "||"],
  "Plain-text, visual, and programming forms.",
);
add(
  "74-logical-not",
  ["not", "negation", "!", "lnot", "\\lnot", "¬p", "!p"],
  "Plain-text and programming forms.",
);
add(
  "75-direct-sum",
  ["xor", "exclusive or", "circled plus", "oplus"],
  "Common logic and visual names.",
);
add(
  "76-tensor-product",
  ["kronecker product", "outer product", "circled times", "otimes"],
  "Common mathematical and visual names.",
);
add(
  "77-bottom",
  ["false", "contradiction", "falsum", "bottom type"],
  "Logic and type-theory terminology.",
);
add(
  "78-top",
  ["true", "tautology", "truth", "top type"],
  "Logic and type-theory terminology.",
);
add(
  "79-therefore",
  ["there", "there.", "there..", "there...", "there…", "therefore sign", "so", "thus"],
  "Common abbreviations and spoken descriptions.",
);
add("80-because", ["because sign", "since"], "Spoken descriptions.");

// Relations and their keyboard equivalents.
add("81-equals", ["equal sign", "="], "Spoken and keyboard forms.");
add(
  "82-not-equal",
  ["not equals", "not equal to", "!=", "=/=", "neq"],
  "Common keyboard and spoken forms.",
);
add(
  "83-approximately",
  ["approximately equal", "about equal", "approx", "~="],
  "Common abbreviated, keyboard, and spoken forms.",
);
add(
  "84-similar-equal",
  ["asymptotically equal", "simeq"],
  "Standard mathematical and TeX-like names.",
);
add(
  "85-congruent",
  ["isomorphic", "congruent to", "cong"],
  "Common mathematical names.",
);
add(
  "86-equivalent",
  ["identically equal", "triple equals", "===", "modulo"],
  "Visual and programming-adjacent descriptions.",
);
add(
  "87-similar",
  ["tilde", "distributed as", "twiddle"],
  "Spoken and statistical descriptions.",
);
add(
  "88-not-similar",
  ["not tilde", "nsim"],
  "Spoken and TeX-like descriptions.",
);
add(
  "89-proportional-to",
  ["proportional", "varies with", "propto"],
  "Spoken and TeX-like descriptions.",
);
add(
  "90-less-than",
  ["less than sign", "smaller than", "<"],
  "Spoken and keyboard forms.",
);
add(
  "91-greater-than",
  ["greater than sign", "larger than", ">"],
  "Spoken and keyboard forms.",
);
add(
  "92-less-than-or-equal",
  ["less equal", "at most", "<=", "le", "leq"],
  "Common keyboard, spoken, and TeX-like forms.",
);
add(
  "93-greater-than-or-equal",
  ["greater equal", "at least", ">=", "ge", "geq"],
  "Common keyboard, spoken, and TeX-like forms.",
);
add(
  "94-much-less-than",
  ["much less", "double less than", "<<"],
  "Spoken and keyboard forms.",
);
add(
  "95-much-greater-than",
  ["much greater", "double greater than", ">>"],
  "Spoken and keyboard forms.",
);
add("96-not-less-than", ["not less", "nless"], "Spoken and TeX-like forms.");
add(
  "97-not-greater-than",
  ["not greater", "ngtr"],
  "Spoken and TeX-like forms.",
);
add(
  "98-proves",
  ["turnstile", "derives", "entails", "|-", "vdash"],
  "Logic, keyboard, and TeX-like forms.",
);
add(
  "99-models",
  ["semantic entailment", "satisfies", "double turnstile", "|=", "vDash"],
  "Logic, keyboard, and TeX-like forms.",
);
add(
  "100-left-tack",
  ["reverse turnstile", "dashv"],
  "Visual and TeX-like descriptions.",
);
add(
  ["101-divides", "122-divides-bar"],
  ["divides", "divisor", "vertical line", "mid"],
  "Number-theory, visual, and TeX-like terms.",
);
add(
  ["102-does-not-divide", "123-not-divides"],
  ["does not divide", "not divides", "nmid"],
  "Number-theory and TeX-like terms.",
);
add(
  "103-defined-as",
  ["definition equals", "colon equals", ":=", "coloneqq"],
  "Keyboard, spoken, and TeX-like forms.",
);
add(
  "104-equals-by-definition",
  ["equals colon", "=:", "eqqcolon"],
  "Keyboard, spoken, and TeX-like forms.",
);

// Operators and calculus.
add("105-plus", ["plus sign", "add", "positive"], "Spoken descriptions.");
add(
  "106-minus",
  ["minus sign", "hyphen", "subtract", "negative"],
  "Spoken and keyboard descriptions.",
);
add(
  "107-plus-minus",
  ["plus or minus", "+/-", "uncertainty", "pm"],
  "Keyboard, scientific, and TeX-like forms.",
);
add(
  "108-minus-plus",
  ["minus or plus", "-/+", "mp"],
  "Keyboard and TeX-like forms.",
);
add(
  "109-times",
  ["multiply", "multiplication sign", "cross product", "x"],
  "Spoken and visual descriptions.",
);
add(
  "110-divide",
  ["division sign", "divided by", "obelus"],
  "Spoken descriptions.",
);
add(
  "111-dot",
  ["middle dot", "center dot", "dot product", "multiply dot"],
  "Visual and mathematical descriptions.",
);
add(
  "112-composition",
  [
    "compose",
    "function composition",
    "f after g",
    "f circle g",
    "f∘g",
    "fog",
    "gof",
  ],
  "Spoken, visual, and compact input forms.",
);
add(
  "113-asterisk",
  ["asterix", "star operator", "convolution"],
  "Common misspelling and mathematical usage.",
);
add(
  "114-star",
  ["star operator", "kleene star"],
  "Common visual and theoretical-CS usage.",
  "optional",
);
add(
  "115-square-root",
  ["sqrt", "radical", "root", "square root sign"],
  "TeX-like, spoken, and visual forms.",
);
add(
  "116-cube-root",
  ["cuberoot", "third root", "3rd root", "cube radical"],
  "Compact and spoken forms.",
);
add(
  "117-fourth-root",
  ["fourthroot", "4th root", "quartic root"],
  "Compact and spoken forms.",
);
add(
  "118-infinity",
  ["infinite", "inifinity", "infinity sign", "forever", "unbounded"],
  "Common misspelling and spoken descriptions.",
);
add(
  "119-factorial",
  ["bang", "n factorial", "exclamation"],
  "Spoken and visual descriptions.",
);
add(
  "120-percent",
  ["percentage", "per cent", "percent sign"],
  "Spelling variants and spoken description.",
);
add(
  "121-per-mille",
  ["permille", "per thousand", "per mil", "basis points"],
  "Spelling and quantitative terminology.",
  "optional",
);
add(
  "124-odot",
  ["circled dot", "circle dot", "hadamard product"],
  "Visual and mathematical descriptions.",
  "optional",
);
add(
  "125-circled-asterisk",
  ["circled star", "circle asterisk", "circledast"],
  "Visual and TeX-like descriptions.",
);
add(
  "126-big-direct-sum",
  ["direct sum operator", "big oplus"],
  "Spoken and TeX-like descriptions.",
);
add(
  "127-big-tensor-product",
  ["tensor product operator", "big otimes"],
  "Spoken and TeX-like descriptions.",
);
add(
  "128-sum",
  ["summation", "sigma notation", "big sigma", "sum operator"],
  "Spoken and visual descriptions.",
);
add(
  "129-product",
  ["product notation", "big pi", "product operator", "multiplication series"],
  "Spoken and visual descriptions.",
);
add(
  "130-coproduct",
  ["co product", "coprod", "amalgamation"],
  "Spelling and TeX-like descriptions.",
  "optional",
);
add(
  "131-integral",
  ["integration", "integral sign", "antiderivative"],
  "Spoken mathematical descriptions.",
);
add(
  "132-double-integral",
  ["double integration", "area integral", "2d integral"],
  "Spoken mathematical descriptions.",
);
add(
  "133-triple-integral",
  ["triple integration", "volume integral", "3d integral"],
  "Spoken mathematical descriptions.",
);
add(
  "134-contour-integral",
  ["closed integral", "line integral", "path integral", "loop integral"],
  "Common mathematical descriptions.",
);
add(
  "135-surface-integral",
  ["closed surface integral", "flux integral", "oiint"],
  "Common mathematical and TeX-like descriptions.",
);
add(
  "136-volume-integral",
  ["closed volume integral", "oiiint"],
  "Common mathematical and TeX-like descriptions.",
);
add(
  "137-partial-derivative",
  ["partial", "curly d", "del d", "differentiation"],
  "Spoken and visual descriptions.",
);
add(
  "138-nabla",
  ["del", "gradient", "grad", "divergence", "curl", "vector derivative"],
  "Common vector-calculus uses.",
);
add(
  ["139-laplacian-delta", "143-laplacian"],
  ["laplace operator", "del squared", "nabla squared", "laplace"],
  "Spoken and visual descriptions.",
);
add(
  "140-prime",
  ["apostrophe", "first derivative", "feet", "arcminutes"],
  "Visual, calculus, and measurement meanings.",
);
add(
  "141-double-prime",
  ["double apostrophe", "second derivative", "inches", "arcseconds"],
  "Visual, calculus, and measurement meanings.",
);
add(
  "142-degree",
  ["degree sign", "degrees", "temperature", "angle"],
  "Spoken and common usage.",
);

// Arrows, geometry, delimiters, and miscellaneous symbols.
add(
  "144-left-arrow",
  ["back arrow", "gets", "<-"],
  "UI, assignment, and keyboard forms.",
);
add(
  "145-right-arrow",
  ["forward arrow", "to", "->", "tends to"],
  "UI, function, and keyboard forms.",
);
add(
  "146-left-right-arrow",
  ["two way arrow", "both ways", "<->"],
  "Spoken and keyboard forms.",
);
add(
  "149-left-double-arrow",
  ["left implies", "is implied by", "<="],
  "Spoken and keyboard-like forms.",
  "optional",
);
add(
  "150-right-double-arrow",
  ["implies", "therefore", "=>", "yields"],
  "Spoken and keyboard forms.",
);
add(
  "151-if-and-only-if",
  ["iff", "equivalent to", "double implication", "<=>"],
  "Standard logic and keyboard forms.",
);
add(
  "154-long-left-arrow",
  ["long back arrow", "long gets", "<--"],
  "Spoken and keyboard forms.",
);
add(
  "155-long-right-arrow",
  ["long forward arrow", "long to", "-->"],
  "Spoken and keyboard forms.",
);
add(
  "156-long-bidirectional-arrow",
  ["long two way arrow", "<-->"],
  "Spoken and keyboard forms.",
);
add(
  "157-long-implies",
  ["long implication", "==>"],
  "Spoken and keyboard forms.",
);
add(
  "158-long-if-and-only-if",
  ["long iff", "long equivalence", "<==>"],
  "Spoken and keyboard forms.",
);
add(
  "159-maps-to",
  ["maps", "function map", "|->"],
  "Spoken and keyboard forms.",
);
add(
  "160-northeast-arrow",
  ["north east", "up right", "ne arrow"],
  "Spacing and abbreviation variants.",
);
add(
  "161-southeast-arrow",
  ["south east", "down right", "se arrow"],
  "Spacing and abbreviation variants.",
);
add(
  "162-southwest-arrow",
  ["south west", "down left", "sw arrow"],
  "Spacing and abbreviation variants.",
);
add(
  "163-northwest-arrow",
  ["north west", "up left", "nw arrow"],
  "Spacing and abbreviation variants.",
);
add(
  "164-hook-left-arrow",
  ["return arrow", "undo arrow", "enter arrow"],
  "Common UI descriptions.",
);
add(
  "165-hook-right-arrow",
  ["hook arrow", "injection", "embedding"],
  "Visual and mathematical descriptions.",
);
add(
  "166-surjection-arrow",
  ["surjective", "onto arrow", "two headed arrow"],
  "Common mathematical descriptions.",
);
add(
  "167-right-tail-arrow",
  ["injective", "injection arrow", "monomorphism"],
  "Common mathematical descriptions.",
);
add(
  "169-squiggly-arrow",
  ["wavy arrow", "rightsquigarrow", "leads to"],
  "Visual and TeX-like descriptions.",
);
add(
  "172-right-angle",
  ["90 degree angle", "corner", "perpendicular angle"],
  "Spoken and visual descriptions.",
);
add(
  "173-triangle",
  ["delta shape", "outline triangle", "triangle up"],
  "Visual descriptions.",
);
add(
  "174-square",
  [
    "qed",
    "end of proof",
    "halmos",
    "tombstone",
    "white square",
    "hollow square",
  ],
  "Proof and visual terminology.",
);
add(
  "175-black-square",
  [
    "qed",
    "end of proof",
    "halmos",
    "tombstone",
    "filled square",
    "solid square",
  ],
  "Proof and visual terminology.",
);
add(
  "176-lozenge",
  ["diamond", "rhombus", "possibility"],
  "Visual and modal-logic terms.",
);
add(
  "177-circle",
  ["open circle", "hollow circle", "round"],
  "Visual descriptions.",
);
add(
  "178-perpendicular",
  ["orthogonal", "right angle", "perp", "normal to"],
  "Common mathematical abbreviations and terms.",
);
add(
  "179-parallel",
  ["parallel lines", "parallel to", "double bar"],
  "Spoken and visual descriptions.",
);
add(
  "180-not-parallel",
  ["nonparallel", "not parallel to", "crossed parallel"],
  "Spoken and visual descriptions.",
);
add(
  ["181-left-ceiling", "182-right-ceiling"],
  ["ceiling bracket", "round up", "ceil"],
  "Programming and spoken terms.",
);
add(
  ["183-left-floor", "184-right-floor"],
  ["floor bracket", "round down", "floor"],
  "Programming and spoken terms.",
);
add(
  "185-vertical-bar",
  ["pipe", "absolute value", "modulus", "such that", "or bar"],
  "Programming and mathematical meanings.",
);
add(
  ["186-double-vertical-bar", "187-norm-bars"],
  ["double pipe", "norm", "magnitude", "parallel bars"],
  "Programming, mathematical, and visual meanings.",
);
add(
  "188-left-angle-bracket",
  ["left chevron", "less than bracket", "bra", "open angle"],
  "Visual and bra-ket terms.",
);
add(
  "189-right-angle-bracket",
  ["right chevron", "greater than bracket", "ket", "close angle"],
  "Visual and bra-ket terms.",
);
add(
  ["190-left-brace", "191-right-brace"],
  ["curly brace", "curly bracket", "brace"],
  "Common spoken names.",
);
add(
  ["192-left-bracket", "193-right-bracket"],
  ["square bracket", "box bracket", "bracket"],
  "Common spoken names.",
);
add(
  ["194-left-parenthesis", "195-right-parenthesis"],
  ["paren", "parentheses", "round bracket"],
  "Common shorthand and spoken names.",
);
add(
  ["196-low-dots", "197-center-dots"],
  ["ellipsis", "three dots", "dot dot dot"],
  "Common spoken and visual descriptions.",
);
add(
  "198-vertical-dots",
  ["vertical ellipsis", "three vertical dots", "menu dots"],
  "Visual and UI descriptions.",
);
add(
  "199-diagonal-dots",
  ["diagonal ellipsis", "matrix dots", "downward diagonal dots"],
  "Visual and matrix-notation descriptions.",
);
add(
  "200-aleph",
  ["alef", "cardinality", "transfinite", "aleph null"],
  "Transliteration and set-theory terminology.",
);
add(
  "201-h-bar",
  [
    "reduced planck",
    "reduced plank",
    "reduced planck constant",
    "reduced plank constant",
    "dirac constant",
    "hbar",
    "h bar",
    "h slash",
    "h over two pi",
  ],
  "Reduced Planck constant terminology, common misspelling, and spoken/compact forms.",
);
add(
  "202-ell",
  ["script l", "curly l", "liter", "length"],
  "Visual and common scientific uses.",
);
add(
  "203-weierstrass-p",
  ["weierstrass", "weierstrass function", "p function", "elliptic function"],
  "Surname and full mathematical names.",
);
add(
  "204-real-part",
  ["real component", "real of", "re", "real part operator"],
  "Spoken and abbreviated forms.",
);
add(
  "205-imaginary-part",
  ["imaginary component", "imag part", "im", "imaginary part operator"],
  "Spoken and abbreviated forms.",
);
add(
  "207-dagger",
  ["hermitian conjugate", "adjoint", "conjugate transpose", "dag"],
  "Physics and linear-algebra terminology.",
);
add(
  "208-double-dagger",
  ["ddagger", "diesis", "double obelisk"],
  "TeX-like and typographic names.",
  "optional",
);
add(
  "209-flat",
  ["music flat", "lower pitch", "b symbol"],
  "Musical and visual descriptions.",
);
add(
  "210-natural",
  ["music natural", "cancel accidental"],
  "Musical descriptions.",
);
add(
  "211-sharp",
  ["music sharp", "raise pitch", "hash music"],
  "Musical and visual descriptions.",
);
add(
  "212-checkmark",
  ["check mark", "tick", "done", "correct", "success"],
  "Spacing and UI descriptions.",
);
add(
  "213-cross-mark",
  ["x mark", "cross", "wrong", "cancel", "failure"],
  "Visual and UI descriptions.",
);
add(
  "214-big-star",
  ["filled star", "solid star", "favorite", "rating"],
  "Visual and UI descriptions.",
);
add(
  "215-section",
  ["section sign", "silcrow", "double s"],
  "Typographic names and visual description.",
);
add(
  "216-paragraph",
  ["paragraph sign", "pilcrow", "paragraph mark"],
  "Typographic names.",
);
add(
  "217-copyright",
  ["copyright sign", "copyright circle", "c in circle"],
  "Spoken and visual descriptions.",
);
add(
  "218-registered",
  ["registered trademark", "registered sign", "r in circle"],
  "Spoken and visual descriptions.",
);
add(
  "219-trademark",
  ["trade mark", "tm", "trademark sign"],
  "Spelling and abbreviated forms.",
);
add(
  "220-naturals",
  [
    "natural numbers",
    "counting numbers",
    "big N",
    "bold N",
    "blackboard n",
    "blackboard bold n",
    "double struck n",
    "number set N",
    "NN",
  ],
  "Spoken, visual, and common plain-text forms.",
);
add(
  "221-integers",
  [
    "integer numbers",
    "whole numbers",
    "big Z",
    "bold Z",
    "blackboard z",
    "blackboard bold z",
    "double struck z",
    "number set Z",
    "ZZ",
  ],
  "Spoken, visual, and common plain-text forms.",
);
add(
  "222-rationals",
  [
    "rational numbers",
    "fractions",
    "big Q",
    "bold Q",
    "blackboard q",
    "blackboard bold q",
    "double struck q",
    "number set Q",
    "QQ",
  ],
  "Spoken, visual, and common plain-text forms.",
);
add(
  "223-reals",
  [
    "real numbers",
    "real number set",
    "real line",
    "big R",
    "bold R",
    "blackboard r",
    "blackboard bold r",
    "double struck r",
    "number set R",
    "RR",
  ],
  "Spoken, visual, and common plain-text forms.",
);
add(
  "224-complex-numbers",
  [
    "complex plane",
    "complex numbers",
    "complex number set",
    "big C",
    "bold C",
    "blackboard c",
    "blackboard bold c",
    "double struck c",
    "number set C",
    "CC",
  ],
  "Spoken, visual, and common plain-text forms.",
);

const normalize = (value) => value.toLocaleLowerCase();
const rows = symbols.map((entry) => {
  const existing = [...new Set(entry.keywords)];
  const existingNormalized = new Set(
    [entry.name, entry.tex.replace(/^\\/, ""), ...existing].map(normalize),
  );
  const proposedNormalized = new Set();
  const groups = proposals.get(entry.id) ?? [];
  const proposed = [];
  for (const group of groups) {
    for (const term of group.terms) {
      const normalized = normalize(term);
      if (
        !existingNormalized.has(normalized) &&
        !proposedNormalized.has(normalized)
      ) {
        proposed.push({
          term,
          rationale: group.rationale,
          priority: group.priority,
        });
        proposedNormalized.add(normalized);
      }
    }
  }
  return { ...entry, existing, proposed };
});

function scoreEntry(entry, rawQuery) {
  const query = rawQuery.trim();
  if (!query) return { score: 0, reason: "catalog order" };
  const lowerQuery = query.toLocaleLowerCase();
  const slashlessTex = entry.tex.replace(/^\\/, "");
  const proposed = entry.proposed.map((item) => item.term);
  const recommended = entry.proposed
    .filter((item) => item.priority === "recommended")
    .map((item) => item.term);
  const optional = entry.proposed
    .filter((item) => item.priority === "optional")
    .map((item) => item.term);
  const equals = (value) => value.toLocaleLowerCase() === lowerQuery;

  if (entry.symbol === query) return { score: 0, reason: "exact symbol" };
  if (/^[A-Z]$/.test(query)) {
    const blackboard = entry.tex.match(/^\\mathbb\{([A-Z])\}$/)?.[1];
    if (blackboard === query)
      return { score: 1, reason: "blackboard-bold letter shortcut" };
    if (entry.tex === query) return { score: 2, reason: "exact TeX" };
    if (entry.tex.includes(query))
      return { score: 7, reason: "case-exact TeX letter" };
    return undefined;
  }
  if (entry.tex === query) return { score: 1, reason: "exact TeX" };
  if (equals(entry.name)) return { score: 2, reason: "exact name" };
  if (recommended.some(equals))
    return { score: 3, reason: "exact recommended alias" };
  if (optional.some(equals))
    return { score: 4, reason: "exact optional alias" };
  if (entry.existing.some(equals))
    return { score: 5, reason: "exact existing keyword" };
  if (equals(slashlessTex))
    return { score: 6, reason: "exact TeX without slash" };

  const fields = [
    { values: [entry.name], weight: 10, label: "name" },
    { values: proposed, weight: 12, label: "proposed alias" },
    { values: entry.existing, weight: 14, label: "existing keyword" },
    { values: [slashlessTex], weight: 16, label: "TeX" },
    { values: [entry.category], weight: 24, label: "category" },
  ];
  const tokens = lowerQuery.split(/\s+/).filter(Boolean);
  let total = 20;
  const reasons = new Set();
  for (const token of tokens) {
    let best;
    for (const field of fields) {
      for (const value of field.values) {
        const lowerValue = value.toLocaleLowerCase();
        const index = lowerValue.indexOf(token);
        if (index < 0) continue;
        const tokenScore = field.weight + (index === 0 ? 0 : 3);
        if (!best || tokenScore < best.score)
          best = { score: tokenScore, label: field.label };
      }
    }
    if (!best) return undefined;
    total += best.score;
    reasons.add(best.label);
  }
  return { score: total, reason: `token match: ${[...reasons].join(" + ")}` };
}

function rankedResults(query) {
  return rows
    .map((entry) => ({ entry, match: scoreEntry(entry, query) }))
    .filter((result) => result.match)
    .sort(
      (a, b) =>
        a.match.score - b.match.score ||
        a.entry.name.localeCompare(b.entry.name),
    );
}

const examples = [
  ["planck constant", "proposed-planck-constant"],
  ["plank", "proposed-planck-constant"],
  ["not reduced planck constant", "proposed-planck-constant"],
  ["non-reduced planck constant", "proposed-planck-constant"],
  ["reduced planck constant", "201-h-bar"],
  ["hbar", "201-h-bar"],
  ["big R", "223-reals"],
  ["big N", "220-naturals"],
  ["big Z", "221-integers"],
  ["big Q", "222-rationals"],
  ["big C", "224-complex-numbers"],
  ["R", "223-reals"],
  ["N", "220-naturals"],
  ["Z", "221-integers"],
  ["C", "224-complex-numbers"],
  ["capital nu", "36-capital-nu"],
  ["the", "79-therefore"],
  ["ther", "79-therefore"],
  ["there", "79-therefore"],
  ["THERE..", "79-therefore"],
  ["there exists", "56-there-exists"],
  ["ex", "56-there-exists"],
  ["exist", "56-there-exists"],
  ["exists", "56-there-exists"],
  ["exponent 3", "proposed-superscript-3"],
  ["not", "74-logical-not"],
  ["!p", "74-logical-not"],
  ["not in", "59-not-element-of"],
  ["does not divide", "102-does-not-divide"],
  ["Q", "222-rationals"],
  ["q", "115-square-root"],
  ["gof", "112-composition"],
  ["tau", "18-tau"],
  ["square", "174-square"],
  ["squared", "proposed-superscript-2"],
  ["cube", "proposed-superscript-3"],
  ["cubed", "proposed-superscript-3"],
  ["power 4", "proposed-superscript-4"],
  ["to the fifth", "proposed-superscript-5"],
  ["superscript 9", "proposed-superscript-9"],
  ["subscript 2", "proposed-subscript-2"],
  ["_a", "proposed-subscript-a"],
  ["_2", "proposed-subscript-2"],
  ["below two", "proposed-subscript-2"],
  ["subscript i", "proposed-subscript-i"],
  ["index n", "proposed-subscript-n"],
  ["subscript beta", "proposed-subscript-beta"],
  ["subscript plus", "proposed-subscript-plus"],
  ["square root", "115-square-root"],
  ["cube root", "116-cube-root"],
  ["1/2", "proposed-fraction-1-2"],
  ["half", "proposed-fraction-1-2"],
  ["two thirds", "proposed-fraction-2-3"],
  ["3/4", "proposed-fraction-3-4"],
  ["one fifth", "proposed-fraction-1-5"],
  ["five sixths", "proposed-fraction-5-6"],
  ["7/8", "proposed-fraction-7-8"],
  ["1/10", "proposed-fraction-1-10"],
  ["\\frac{3}{4}", "proposed-fraction-3-4"],
].map(([query, expectedId]) => {
  const first = rankedResults(query)[0];
  return {
    query,
    expectedId,
    actualId: first?.entry.id,
    symbol: first?.entry.symbol,
    passes: first?.entry.id === expectedId,
  };
});

const stats = {
  symbols: catalogSymbols.length,
  newEntries: proposedEntries.length,
  existing: rows.reduce((total, row) => total + row.existing.length, 0),
  proposed: rows.reduce((total, row) => total + row.proposed.length, 0),
  covered: rows.filter((row) => row.proposed.length).length,
};
const runtimeCatalog = rows.map((entry) => ({
  id: entry.id,
  symbol: entry.symbol,
  tex: entry.tex,
  name: entry.name,
  category: entry.category,
  keywords: entry.existing,
  aliases: entry.proposed.map(({ term, priority }) => ({ term, priority })),
}));
const json = JSON.stringify(rows).replaceAll("<", "\\u003c");
const examplesJson = JSON.stringify(examples).replaceAll("<", "\\u003c");
const fractionRowsHtml = fractionValues
  .map(({ numerator, denominator, symbol, spoken }) => {
    const tex = `\\frac{${numerator}}{${denominator}}`;
    return `<tr><td class="symbol">${symbol}</td><td><button type="button" data-query="${numerator}/${denominator}">${numerator}/${denominator}</button></td><td>${spoken}</td><td><code>${tex}</code></td><td><code>${numerator} over ${denominator}</code> · <code>${numerator === 1 ? denominatorWords[denominator][0] : spoken}</code></td></tr>`;
  })
  .join("");
const subscriptRowsHtml = subscriptValues
  .map(({ key, symbol, label, tex, kind }) => {
    const query = `subscript ${label}`;
    const otherSearches =
      kind === "digit"
        ? `below ${label} · chemical subscript ${key}`
        : kind === "letter"
          ? `index ${label} · lower ${label}`
          : `${label} subscript · _${tex.slice(2, -1)}`;
    return `<tr><td class="symbol">${symbol}</td><td>${kind}</td><td><button type="button" data-query="${query}">${label}</button></td><td><code>${tex}</code></td><td><code>${otherSearches}</code></td></tr>`;
  })
  .join("");

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" media="(prefers-color-scheme: light)" content="#f5f5f2">
  <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#171817">
  <title>TeX Symbol Search Keyword Proposal</title>
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%232b62d9'/%3E%3Ctext x='32' y='44' text-anchor='middle' font-family='monospace' font-size='34' font-weight='700' fill='white'%3EK%2B%3C/text%3E%3C/svg%3E">
  <style>
    :root { color-scheme: light dark; --bg:#f5f5f2; --surface:#fff; --surface-2:#f0f0ec; --ink:#20211f; --muted:#676a65; --line:#c9cbc5; --accent:#184fbf; --accent-soft:#e4ebfb; --optional:#6a4a13; --optional-soft:#f4ead7; }
    @media (prefers-color-scheme: dark) { :root { --bg:#171817; --surface:#202220; --surface-2:#292b29; --ink:#f1f2ee; --muted:#adb1aa; --line:#484b46; --accent:#8eb0ff; --accent-soft:#27385f; --optional:#e7bd72; --optional-soft:#49391f; } }
    * { box-sizing:border-box; }
    body { margin:0; background:var(--bg); color:var(--ink); font:14px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; }
    header, main { width:min(1480px,calc(100% - 32px)); margin-inline:auto; }
    header { padding:28px 0 18px; }
    h1 { margin:0 0 8px; font-size:clamp(22px,3vw,34px); letter-spacing:-.04em; }
    .lede { max-width:90ch; margin:0; color:var(--muted); }
    .stats { display:flex; flex-wrap:wrap; gap:8px; margin:18px 0 0; }
    .stat { border:1px solid var(--line); background:var(--surface); padding:7px 10px; }
    .stat strong { color:var(--accent); }
    h2 { margin:0 0 8px; font-size:20px; }
    .callout { margin-top:14px; padding:10px 12px; border:1px solid var(--accent); background:var(--accent-soft); }
    .simulator { margin-bottom:24px; padding:16px; border:1px solid var(--line); background:var(--surface); }
    .simulator > label { font-size:14px; color:var(--ink); }
    .simulator input { margin-top:5px; min-height:46px; font-size:18px; border-color:var(--accent); }
    fieldset { margin:12px 0; border:1px solid var(--line); padding:10px; }
    legend { color:var(--muted); padding:0 5px; }
    .examples { display:flex; flex-wrap:wrap; gap:6px; }
    button { border:1px solid var(--line); border-radius:0; background:var(--surface-2); color:var(--ink); padding:5px 8px; font:inherit; cursor:pointer; }
    button:hover { border-color:var(--accent); }
    button:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
    .preview-meta { color:var(--muted); }
    .preview-results { list-style:none; margin:8px 0 0; padding:0; border:1px solid var(--line); }
    .preview-result { display:grid; grid-template-columns:58px minmax(180px,1fr) minmax(210px,1.5fr) 76px; gap:10px; align-items:center; padding:9px 10px; border-bottom:1px solid var(--line); }
    .preview-result:last-child { border-bottom:0; }
    .preview-result:first-child { background:var(--accent-soft); }
    .preview-glyph { font:28px/1 Georgia,"Times New Roman",serif; text-align:center; }
    .match-reason { color:var(--muted); }
    .score { text-align:right; color:var(--muted); }
    .checks { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:5px 14px; margin:0; padding:0; list-style:none; }
    .pass { color:#26733a; }
    @media (prefers-color-scheme: dark) { .pass { color:#78d58e; } }
    .new-entry { color:var(--accent); font-size:12px; }
    .catalog-section { margin:0 0 28px; padding:16px; border:1px solid var(--line); background:var(--surface); }
    .catalog-section .lede { margin-bottom:12px; }
    .catalog-section table { min-width:760px; }
    .catalog-section th { position:static; }
    .catalog-section td { vertical-align:middle; }
    .audit-heading { margin-top:28px; }
    .controls { position:sticky; top:0; z-index:2; display:grid; grid-template-columns:minmax(240px,2fr) repeat(3,minmax(140px,1fr)); gap:10px; padding:12px 0; background:var(--bg); border-bottom:1px solid var(--line); }
    label { display:grid; gap:4px; color:var(--muted); font-size:12px; }
    input, select { width:100%; min-height:38px; border:1px solid var(--line); border-radius:0; background:var(--surface); color:var(--ink); padding:7px 9px; font:inherit; }
    input:focus-visible, select:focus-visible, summary:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
    .result-count { margin:14px 0 8px; color:var(--muted); }
    .table-wrap { overflow:auto; border:1px solid var(--line); background:var(--surface); }
    table { width:100%; border-collapse:collapse; min-width:1040px; }
    th, td { padding:10px; border-bottom:1px solid var(--line); text-align:left; vertical-align:top; }
    th { position:sticky; top:87px; z-index:1; background:var(--surface-2); color:var(--muted); font-size:12px; }
    tbody tr:last-child td { border-bottom:0; }
    tbody tr:hover { background:var(--surface-2); }
    .symbol { width:64px; font:30px/1.15 Georgia,"Times New Roman",serif; text-align:center; }
    code { color:var(--accent); white-space:nowrap; }
    .name { min-width:170px; }
    .category { color:var(--muted); white-space:nowrap; }
    .tokens { display:flex; flex-wrap:wrap; gap:5px; min-width:280px; }
    .token { display:inline-block; border:1px solid var(--line); background:var(--surface-2); padding:2px 5px; }
    .token.new { border-color:var(--accent); background:var(--accent-soft); color:var(--accent); }
    .token.optional { border-color:var(--optional); background:var(--optional-soft); color:var(--optional); }
    .why { min-width:230px; color:var(--muted); }
    .empty { padding:28px; text-align:center; color:var(--muted); }
    details { margin:18px 0 28px; border:1px solid var(--line); background:var(--surface); padding:10px 12px; }
    summary { cursor:pointer; color:var(--accent); }
    details ul { margin-bottom:0; }
    footer { padding:0 0 32px; color:var(--muted); }
    @media (max-width:820px) { header,main{width:min(100% - 20px,1480px)} .controls{grid-template-columns:1fr 1fr}.controls label:first-child{grid-column:1/-1} th{top:135px}.preview-result{grid-template-columns:48px 1fr 64px}.match-reason{grid-column:2/-1}.checks{grid-template-columns:1fr} }
  </style>
</head>
<body>
  <header>
    <h1>Implementation-faithful search preview</h1>
    <p class="lede">This page runs the proposed production scoring algorithm against the existing catalog, all proposed aliases, and explicitly proposed new entries. The ordering below is the ordering the Raycast implementation should produce—not merely a keyword inventory.</p>
    <div class="stats">
      <span class="stat"><strong>${stats.symbols}</strong> existing symbols</span>
      <span class="stat"><strong>+${stats.newEntries}</strong> proposed catalog entries</span>
      <span class="stat"><strong>${stats.existing}</strong> existing keyword fields</span>
      <span class="stat"><strong>${stats.proposed}</strong> proposed aliases</span>
      <span class="stat"><strong>${stats.covered}</strong> symbols with additions</span>
    </div>
    <div class="callout"><strong>Corrected constant model:</strong> <code>planck constant</code>, <code>plank</code>, and <code>not reduced planck constant</code> rank ordinary <strong>h</strong> first. <code>reduced planck constant</code> and <code>hbar</code> rank <strong>ℏ</strong> first.</div>
    <div class="callout"><strong>Number-set model:</strong> <code>big N</code>, <code>big Z</code>, <code>big Q</code>, <code>big R</code>, and <code>big C</code> rank <strong>ℕ ℤ ℚ ℝ ℂ</strong> first, respectively.</div>
    <div class="callout"><strong>Power model:</strong> <code>square</code> keeps the geometric <strong>□</strong>, while <code>squared</code> ranks <strong>²</strong>. <code>cube</code>/<code>cubed</code> rank <strong>³</strong>; numeric, written, and spoken searches cover all superscripts <strong>⁰–⁹</strong>. Root queries remain separate.</div>
    <div class="callout"><strong>Subscript model:</strong> <code>subscript 2</code>, <code>_2</code>, <code>subscript i</code>, and <code>subscript beta</code> rank directly insertable Unicode forms such as <strong>₂ ᵢ ᵦ</strong>. Subscripts remain distinct from superscript powers.</div>
  </header>
  <main>
    <section class="simulator" aria-labelledby="simulator-title">
      <h2 id="simulator-title">Try the intended search</h2>
      <label>Raycast query<input id="preview-search" type="search" value="not reduced planck constant" autocomplete="off"></label>
      <fieldset>
        <legend>Executable examples</legend>
        <div class="examples" id="examples"></div>
      </fieldset>
      <output class="preview-meta" id="preview-meta" aria-live="polite"></output>
      <ol class="preview-results" id="preview-results"></ol>
      <fieldset>
        <legend>Expected-first-result checks</legend>
        <ul class="checks" id="checks"></ul>
      </fieldset>
    </section>
    <section class="catalog-section" aria-labelledby="subscripts-title">
      <h2 id="subscripts-title">Subscripts</h2>
      <p class="lede">Directly insertable Unicode subscript digits, supported Latin and Greek letters, and subscript operators. Click a label to run its query through the ranking model.</p>
      <div class="table-wrap">
        <table id="subscript-table">
          <thead><tr><th>Symbol</th><th>Type</th><th>Label</th><th>TeX-like form</th><th>Other searches</th></tr></thead>
          <tbody>${subscriptRowsHtml}</tbody>
        </table>
      </div>
    </section>
    <section class="catalog-section" aria-labelledby="fractions-title">
      <h2 id="fractions-title">Fractions</h2>
      <p class="lede">A separate proposed catalog group for the standard Unicode vulgar fractions. Click a numeric form to run it through the same ranking model used above.</p>
      <div class="table-wrap">
        <table id="fraction-table">
          <thead><tr><th>Symbol</th><th>Value</th><th>Spoken name</th><th>TeX</th><th>Other searches</th></tr></thead>
          <tbody>${fractionRowsHtml}</tbody>
        </table>
      </div>
    </section>
    <h2 class="audit-heading">Complete keyword and catalog audit</h2>
    <p class="lede">The table includes every existing entry plus the proposed constants, superscripts, subscripts, and fractions. Use it to inspect the exact fields consumed by the simulator above.</p>
    <section class="controls" aria-label="Proposal filters">
      <label>Filter audit fields<input id="audit-search" type="search" placeholder="Try planck, less equal, ASCII, or a symbol" autocomplete="off"></label>
      <label>Category<select id="category"><option value="">All categories</option></select></label>
      <label>Rows<select id="scope"><option value="changed">Proposed additions</option><option value="all">All ${rows.length} symbols</option><option value="new">New catalog entries</option><option value="unchanged">No additions</option></select></label>
      <label>Priority<select id="priority"><option value="">All priorities</option><option value="recommended">Recommended</option><option value="optional">Optional</option></select></label>
    </section>
    <p class="result-count" id="result-count" aria-live="polite"></p>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Symbol</th><th>Name / TeX</th><th>Category</th><th>Existing keywords</th><th>Proposed additions</th><th>Why</th></tr></thead>
        <tbody id="rows"></tbody>
      </table>
      <div class="empty" id="empty" hidden>No entries match these filters.</div>
    </div>
    <details>
      <summary>Review and implementation notes</summary>
      <ul>
        <li>Recommended terms are high-confidence aliases. Optional terms are useful but broader or more domain-specific.</li>
        <li>ASCII sequences such as <code>&lt;=</code>, <code>!=</code>, <code>-&gt;</code>, and <code>|-</code> should be matched literally.</li>
        <li>Phrase aliases should remain intact as fields, with individual useful terms also indexed where appropriate.</li>
        <li>Exact symbol, TeX, name, and full-alias matches beat token matches. Recommended aliases beat optional aliases.</li>
        <li>Single uppercase letters preserve case-aware behavior, with blackboard-bold set shortcuts ranked first.</li>
        <li>The checks above should become regression tests when the catalog and scorer are implemented.</li>
      </ul>
    </details>
    <footer>Generated from <code>src/catalog.ts</code> by <code>scripts/generate-keyword-proposal.cjs</code>.</footer>
  </main>
  <script type="application/json" id="catalog-data">${json}</script>
  <script type="application/json" id="example-data">${examplesJson}</script>
  <script>
    const data = JSON.parse(document.querySelector('#catalog-data').textContent);
    const exampleData = JSON.parse(document.querySelector('#example-data').textContent);
    ${scoreEntry.toString()}
    const previewSearch = document.querySelector('#preview-search');
    const previewResults = document.querySelector('#preview-results');
    const previewMeta = document.querySelector('#preview-meta');
    const examplesElement = document.querySelector('#examples');
    const checks = document.querySelector('#checks');
    const subscriptTable = document.querySelector('#subscript-table');
    const fractionTable = document.querySelector('#fraction-table');
    const auditSearch = document.querySelector('#audit-search');
    const category = document.querySelector('#category');
    const scope = document.querySelector('#scope');
    const priority = document.querySelector('#priority');
    const tbody = document.querySelector('#rows');
    const empty = document.querySelector('#empty');
    const resultCount = document.querySelector('#result-count');
    const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
    examplesElement.innerHTML = exampleData.map((example) => '<button type="button" data-query="' + escapeHtml(example.query) + '">' + escapeHtml(example.query) + '</button>').join('');
    checks.innerHTML = exampleData.map((example) => '<li class="' + (example.passes ? 'pass' : '') + '">' + (example.passes ? '✓' : '✗') + ' <code>' + escapeHtml(example.query) + '</code> → ' + escapeHtml(example.symbol || 'no result') + '</li>').join('');
    function renderPreview() {
      const query = previewSearch.value.trim();
      const results = data
        .map((entry) => ({ entry, match: scoreEntry(entry, query) }))
        .filter((result) => result.match)
        .sort((a, b) => a.match.score - b.match.score || a.entry.name.localeCompare(b.entry.name));
      previewMeta.textContent = query ? results.length + ' matching symbols; first result is the intended default selection.' : 'Type a query or choose an example.';
      previewResults.innerHTML = results.slice(0, 12).map(({ entry, match }, index) =>
        '<li class="preview-result"><span class="preview-glyph">' + escapeHtml(entry.symbol) + '</span><span><strong>' + (index === 0 ? '1. ' : '') + escapeHtml(entry.name) + '</strong> <code>' + escapeHtml(entry.tex) + '</code>' + (entry.isNew ? '<br><span class="new-entry">new catalog entry</span>' : '') + '</span><span class="match-reason">' + escapeHtml(match.reason) + '</span><span class="score">score ' + match.score + '</span></li>'
      ).join('');
    }
    examplesElement.addEventListener('click', (event) => {
      const button = event.target.closest('[data-query]');
      if (!button) return;
      previewSearch.value = button.dataset.query;
      renderPreview();
    });
    fractionTable.addEventListener('click', (event) => {
      const button = event.target.closest('[data-query]');
      if (!button) return;
      previewSearch.value = button.dataset.query;
      renderPreview();
      previewSearch.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    subscriptTable.addEventListener('click', (event) => {
      const button = event.target.closest('[data-query]');
      if (!button) return;
      previewSearch.value = button.dataset.query;
      renderPreview();
      previewSearch.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    for (const value of [...new Set(data.map((entry) => entry.category))]) {
      category.insertAdjacentHTML('beforeend', '<option>' + escapeHtml(value) + '</option>');
    }
    function render() {
      const query = auditSearch.value.trim().toLocaleLowerCase();
      const filtered = data.filter((entry) => {
        if (category.value && entry.category !== category.value) return false;
        if (scope.value === 'changed' && !entry.proposed.length) return false;
        if (scope.value === 'unchanged' && entry.proposed.length) return false;
        if (scope.value === 'new' && !entry.isNew) return false;
        if (priority.value && !entry.proposed.some((item) => item.priority === priority.value)) return false;
        const haystack = [entry.symbol, entry.tex, entry.name, entry.category, ...entry.existing, ...entry.proposed.map((item) => item.term)].join(' ').toLocaleLowerCase();
        return !query || haystack.includes(query);
      });
      tbody.innerHTML = filtered.map((entry) => {
        const shownProposals = priority.value ? entry.proposed.filter((item) => item.priority === priority.value) : entry.proposed;
        const reasons = [...new Set(shownProposals.map((item) => item.rationale))];
        return '<tr><td class="symbol">' + escapeHtml(entry.symbol) + '</td>' +
          '<td class="name"><strong>' + escapeHtml(entry.name) + '</strong><br><code>' + escapeHtml(entry.tex) + '</code>' + (entry.isNew ? '<br><span class="new-entry">new catalog entry</span>' : '') + '</td>' +
          '<td class="category">' + escapeHtml(entry.category) + '</td>' +
          '<td><div class="tokens">' + entry.existing.map((term) => '<span class="token">' + escapeHtml(term) + '</span>').join('') + '</div></td>' +
          '<td><div class="tokens">' + (shownProposals.length ? shownProposals.map((item) => '<span class="token new ' + item.priority + '" title="' + escapeHtml(item.priority) + '">' + escapeHtml(item.term) + '</span>').join('') : '—') + '</div></td>' +
          '<td class="why">' + (reasons.length ? reasons.map(escapeHtml).join(' ') : 'No additional aliases proposed.') + '</td></tr>';
      }).join('');
      empty.hidden = filtered.length !== 0;
      resultCount.textContent = filtered.length + ' of ' + data.length + ' symbols shown';
    }
    previewSearch.addEventListener('input', renderPreview);
    for (const control of [auditSearch, category, scope, priority]) control.addEventListener('input', render);
    renderPreview();
    render();
  </script>
</body>
</html>`;

const failedExamples = examples.filter((example) => !example.passes);
if (failedExamples.length) {
  throw new Error(
    `Ranking examples failed: ${failedExamples.map((example) => example.query).join(", ")}`,
  );
}
const generatedCatalog = `// Generated by scripts/generate-keyword-proposal.cjs. Do not edit directly.\nimport type { SymbolEntry } from "./catalog";\n\n// prettier-ignore\nexport const symbols: SymbolEntry[] = ${JSON.stringify(runtimeCatalog, null, 2)};\n`;
fs.writeFileSync("src/catalog.generated.ts", generatedCatalog);
fs.writeFileSync("search-keywords-proposal.html", html);
console.log(
  `Wrote search-keywords-proposal.html (${stats.symbols} existing + ${stats.newEntries} proposed symbols, ${stats.proposed} proposed aliases, ${examples.length}/${examples.length} ranking checks passed).`,
);
