"""Bundle the game into a WebView page and, optionally, a standalone file."""
import argparse
import base64
from pathlib import Path

root = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument("--offline", type=Path, help="also write a single, offline HTML file")
args = parser.parse_args()

s = (root / "game.html").read_text(encoding="utf-8")
bank = []
for part in ("verbs", "nouns", "adjectives"):
    lines = (root / f"words-{part}.tsv").read_text(encoding="utf-8").splitlines()
    assert len(lines) == 400, (part, len(lines))
    for line in lines:
        en, zh = line.split("\t")
        assert en.isascii() and en.isalpha() and en.islower() and zh.strip() == zh and not any(c.isspace() for c in zh)
        bank.append((en, zh))
assert len({en for en, zh in bank}) == len(bank)
for i in range(0, len(bank), 10):
    assert len({zh for en, zh in bank[i:i + 10]}) == 10, bank[i:i + 10]
import json
s = s.replace("// word bank", "const words=" + json.dumps([a for row in bank for a in row], ensure_ascii=False))
for name in ("score", "lexicon", "town", "story", "combat", "campaign",
             "ecology8", "scenery8", "boss6", "command", "effects", "plants", "zombies"):
    token = "// include " + name
    assert s.count(token) == 1, name
    s = s.replace(token, (root / f"{name}.js").read_text(encoding="utf-8"))
assert "// include " not in s
(root / "assets/index.html").write_text(s, encoding="utf-8")
if args.offline:
    atlas = base64.b64encode((root / "assets/worlds.png").read_bytes()).decode("ascii")
    assert s.count("'worlds.png'") == 1
    args.offline.write_text(s.replace("'worlds.png'", "'data:image/png;base64," + atlas + "'"), encoding="utf-8")
