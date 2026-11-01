#!/usr/bin/env python3
"""Render the catalog's Unicode characters as bundled PNG tiles."""

import argparse
import json
import os
import subprocess
import tempfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "src" / "catalog.generated.ts"
ASSETS = ROOT / "assets" / "glyphs"
RENDERER = ROOT / "scripts" / "render-glyphs.swift"


def glyph_filename(symbol: str) -> str:
    codepoints = "-".join(f"{ord(char):x}" for char in symbol)
    return f"{codepoints}.png"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--refresh-proposed",
        action="store_true",
        help="Regenerate glyphs for proposal-derived catalog entries.",
    )
    args = parser.parse_args()

    subprocess.run(
        ["node", "scripts/generate-keyword-proposal.cjs"], cwd=ROOT, check=True
    )
    source = CATALOG.read_text(encoding="utf-8")
    array = source.split("export const symbols: SymbolEntry[] = ", 1)[1].rsplit(";", 1)[0]
    entries = json.loads(array)
    unique_symbols = sorted({entry["symbol"] for entry in entries})
    proposed_symbols = {
        entry["symbol"] for entry in entries if entry["id"].startswith("proposed-")
    }
    ASSETS.mkdir(parents=True, exist_ok=True)
    requests = []

    for symbol in unique_symbols:
        png_path = ASSETS / glyph_filename(symbol)
        should_refresh = args.refresh_proposed and symbol in proposed_symbols
        if png_path.exists() and not should_refresh:
            continue
        requests.append({"symbol": symbol, "output": str(png_path)})

    if requests:
        with (
            tempfile.NamedTemporaryFile(mode="w", suffix=".json") as manifest,
            tempfile.TemporaryDirectory(prefix="tex-picker-swift-") as module_cache,
        ):
            json.dump(requests, manifest, ensure_ascii=False)
            manifest.flush()
            render_environment = dict(os.environ)
            render_environment["CLANG_MODULE_CACHE_PATH"] = module_cache
            render_environment["SWIFT_MODULECACHE_PATH"] = module_cache
            subprocess.run(
                ["swift", str(RENDERER), manifest.name],
                cwd=ROOT,
                env=render_environment,
                check=True,
            )
    print(
        f"Generated {len(requests)} glyph images; "
        f"{len(unique_symbols)} unique symbols in {len(entries)} catalog entries"
    )


if __name__ == "__main__":
    main()
