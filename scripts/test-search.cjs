const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

function loadTypeScriptModule(path) {
  const source = fs.readFileSync(path, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const moduleBox = { exports: {} };
  vm.runInNewContext(
    `(function (exports, module) { ${compiled} })(moduleBox.exports, moduleBox)`,
    { moduleBox },
    { filename: path },
  );
  return moduleBox.exports;
}

const { symbols } = loadTypeScriptModule("src/catalog.generated.ts");
const { scoreEntry } = loadTypeScriptModule("src/search.ts");
const preview = fs.readFileSync("search-keywords-proposal.html", "utf8");
const examplesJson = preview.match(
  /<script type="application\/json" id="example-data">([\s\S]*?)<\/script>/,
)?.[1];

assert.ok(examplesJson, "preview must contain executable ranking examples");
const examples = JSON.parse(examplesJson);
assert.equal(symbols.length, 292, "production catalog size");
assert.equal(
  new Set(symbols.map((entry) => entry.id)).size,
  symbols.length,
  "catalog ids must be unique",
);

for (const example of examples) {
  const first = symbols
    .map((entry) => ({ entry, score: scoreEntry(entry, example.query) }))
    .filter((result) => result.score !== undefined)
    .sort(
      (a, b) => a.score - b.score || a.entry.name.localeCompare(b.entry.name),
    )[0];
  assert.equal(
    first?.entry.id,
    example.expectedId,
    `${JSON.stringify(example.query)} should rank ${example.expectedId} first`,
  );
}

console.log(
  `Search regression checks passed: ${examples.length}/${examples.length}`,
);
