from sklearn.metrics.pairwise import cosine_similarity
from netflix_recommender import NetflixRecommender

def test_query_matches_full_matrix_and_excludes_seed(tmp_path):
    data = tmp_path / "titles.tsv"
    data.write_text("Title\tDescription\tContent Type\tGenres\n"
                    "West\tRunners\tMovie\tSport\n"
                    "North\tRunners\tMovie\tSport\n"
                    "East\tOceans\tSeries\tNature\n"
                    "South\tTeam\tMovie\tSport\n", encoding="utf8")
    model = NetflixRecommender(data)
    reference = cosine_similarity(model.tfidf_matrix)
    for idx, name in enumerate(model.df.Title):
        order = sorted(range(4), key=lambda j: -reference[idx, j])
        assert [r["title"] for r in model.recommend(name)] == [
            model.df.Title[j] for j in order if j != idx]
    assert model.recommend("East", 0) == []
    assert model.recommend("West", -1) == []
