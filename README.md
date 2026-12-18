# TeX Symbols

A Raycast extension for **fast, keyboard-driven mathematical notation** in lecture notes, proofs, messages, and code.

The goal is to keep up with your thoughts while typing math. Assign the command a global hotkey, enter a short query, press Enter, and keep typing. For example, `_i` inserts ᵢ, `^2` inserts ², and `box` inserts □.

![Live Raycast demo of short queries including _i, _n, _2, ^2, ^3, _beta, box, not, and, R, gof, and 1/2](docs/smart-search.gif)

## Type symbols in a few keystrokes

### Subscripts and superscripts

Use `_` for subscripts and `^` for superscript digits. Type the base character in your editor, then invoke Raycast for the script. This makes expressions like xᵢ², aₙ₊₁, H₂O, and m/s² quick to write in plain text.

| Query | Inserts |
| --- | --- |
| `_0` … `_9` | ₀₁₂₃₄₅₆₇₈₉ |
| `_i`, `_j`, `_n`, `_x` | ᵢ ⱼ ₙ ₓ |
| `_a`, `_k`, `_m`, `_r` | ₐ ₖ ₘ ᵣ |
| `_beta`, `_gamma`, `_phi` | ᵦ ᵧ ᵩ |
| `_+`, `_-`, `_=` | ₊ ₋ ₌ |
| `^0` … `^9` | ⁰¹²³⁴⁵⁶⁷⁸⁹ |
| `squared`, `cubed` | ² ³ |

The catalog covers all ten superscript digits and 38 Unicode subscripts (digits, supported Latin and Greek letters, and operators).

### Short queries for math and logic

| Context | Quick queries |
| --- | --- |
| Logic | `not` → ¬, `and` → ∧, `or` → ∨, `ex` → ∃, `forall` → ∀, `iff` → ⇔ |
| Sets | `in` → ∈, `not in` → ∉, `set and` → ∩, `set or` → ∪, `empty` → ∅ |
| Comparisons | `!=` → ≠, `<=` → ≤, `>=` → ≥ |
| Arrows | `->` → →, `<-` → ←, `=>` → ⇒, `<=>` → ⇔ |
| Proofs | `box` or `qed` → □, `therefore` → ∴ |
| Number sets | `N` → ℕ, `Z` → ℤ, `Q` → ℚ, `R` → ℝ, `C` → ℂ |
| Calculus | `int` → ∫, `sum` → ∑, `prod` → ∏, `grad` → ∇, `partial` → ∂ |
| Algebra | `sqrt` → √, `gof` or `fog` → ∘, `inf` → ∞ |
| Fractions | `1/2` → ½, `2/3` → ⅔, `3/4` → ¾ |
| Greek and constants | `pi` → π, `alpha` → α, `lamda` → λ, `hbar` → ℏ |
| Programming | `&&` → ∧, `\|\|` → ∨, `!p` → ¬ |

## Smart search

Shorthand, mathematical vocabulary, visual descriptions, exact TeX commands, and common misspellings all feed into the same ranked search. A small change in context can make a different result rise to the top, such as `and` → ∧ versus `set and` → ∩, or `not` → ¬ versus `not in` → ∉. The goal is for the intended symbol to be selected immediately, ready for Enter.

Search works locally across 292 catalog entries in 14 categories with more than 900 curated aliases. Explore the [interactive search preview](search-keywords-proposal.html) for the full vocabulary.

## Use

- Open **Search TeX Symbols** in Raycast and start typing. Assign it a global hotkey for immediate access while writing notes or working in an editor.
- Press **Enter** to insert the selected Unicode symbol into the previously focused app.
- Press **⌘ K** to open the action menu and copy the TeX command, or use **⇧ ⌘ C** directly.
- Press **⌘ F** to add or remove a favorite. Favorites are stored locally in Raycast.
- Use the category dropdown to browse color-coded Greek letters, operators, calculus symbols, logic and sets, number sets, powers, subscripts, fractions, and more, or show only favorites.

## Develop

Requires Raycast and Node.js on macOS.

```sh
git clone git@github.com:cb341-slop/raycast-tex-picker.git
cd raycast-tex-picker
npm install
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm test` | Run the search ranking regression checks |
| `npm run lint` | Run Raycast lint checks |
| `npm run build` | Build the extension |
| `npm run generate:search` | Generate the runtime catalog and keyword preview |
| `npm run generate:glyphs` | Generate missing bundled glyph images (requires Python 3 and Swift) |

The base symbol catalog lives in [`src/catalog.ts`](src/catalog.ts). The [keyword generator](scripts/generate-keyword-proposal.cjs) adds aliases and symbols, producing `src/catalog.generated.ts` and the search preview. The original standalone browser catalog is available in [`symbols.html`](symbols.html).

## License

MIT
