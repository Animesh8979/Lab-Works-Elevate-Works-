"""Join concise, source-backed metadata onto the offline title index."""
from pathlib import Path
import csv
import json

def clean(title):
    try:
        return title.encode("cp1252").decode("utf-8")
    except UnicodeError:
        return title

def enrich(rows, source):
    with source.open("r", encoding="utf-8-sig", newline="") as f:
        records = [r for r in csv.DictReader(f, delimiter="\t") if r["Title"] and r["Genres"]]
    if len(records) != len(rows):
        raise ValueError(f"Index contains {len(rows)} titles, catalog has {len(records)}")
    result = []
    for i, (row, item) in enumerate(zip(rows, records)):
        if clean(item["Title"]) != row[0]:
            raise ValueError(f"Catalog mismatch at {i}")
        result.append([row[0], row[1], [item[k].strip() for k in
                       ("Content Type", "Release Date", "Duration", "Genres")]])
    return result

if __name__ == "__main__":
    root = Path(__file__).resolve().parent
    target = root / "neighbors.json"
    catalog = enrich(json.loads(target.read_text(encoding="utf8")), root / "netflix.csv")
    target.write_text(json.dumps(catalog, ensure_ascii=False, separators=(",", ":")),encoding="utf8")
    print(f"Aligned {len(catalog)} title records.")
