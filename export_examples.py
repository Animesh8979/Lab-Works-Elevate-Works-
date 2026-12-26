"""Export a small, inspectable set of predictions for the static demo."""
import json
from pathlib import Path
from netflix_recommender import NetflixRecommender

if __name__ == "__main__":
    model = NetflixRecommender()
    seeds = ["Sacred Games", "Stranger Things", "Narcos", "Delhi Crime", "Dark",
             "The Crown", "Kota Factory", "Our Planet", "The Queen's Gambit",
             "Money Heist", "Lupin", "Black Mirror", "Peaky Blinders", "Friends"]
    examples = {title: model.recommend(title, 8) for title in seeds
                if title.lower() in set(model.df.title_key)}
    # Fix titles that were decoded as Windows-1252 in the supplied catalog.
    for results in examples.values():
        for row in results:
            try:
                row["title"] = row["title"].encode("cp1252").decode("utf-8")
            except UnicodeError:
                pass
    assert len(examples) >= 5
    Path("examples.json").write_text(json.dumps(examples, indent=2), encoding="utf8")
    print(len(examples), "queries,", len(model.df), "catalog rows")

