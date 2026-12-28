"""Compile searchable top-6 predictions. Never create the full dense similarity matrix."""
from pathlib import Path
import json
from catalog_details import enrich, clean
import numpy as np
from netflix_recommender import NetflixRecommender


def export(model):
    titles = [clean(str(x)) for x in model.df.Title]
    names = [x.strip().casefold() for x in titles]
    rows = []
    vectors = model.tfidf_matrix
    for start in range(0, len(titles), 64):
        block = (vectors[start:start+64] @ vectors.T).toarray()
        for idx, scores in enumerate(block, start):
            matches = []
            for j in np.argsort(-scores, kind="stable"):
                if scores[j] <= 0:
                    break
                if names[j] == names[idx] or any(names[a[0]] == names[j] for a in matches):
                    continue
                matches.append([int(j), round(float(scores[j]), 4)])
                if len(matches) == 6:
                    break
            rows.append([titles[idx], matches])
    assert len(rows) == 5967
    for name in ("Sacred Games", "Stranger Things", "Dark"):
        idx = names.index(name.casefold())
        assert rows[idx][1][0][1] == model.recommend(name, 1)[0]["similarity"]
    return rows


if __name__ == "__main__":
    result = enrich(export(NetflixRecommender()), Path(__file__).with_name("netflix.csv"))
    Path("neighbors.json").write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
    print(len(result), "titles", sum(len(x[1]) for x in result), "neighbors")
