# Elevate Labs · Content recommendations and data preparation

**[Explore rankings](https://animesh-shukla.dampchicory512.chatgpt.site/recommender/)** · [Standalone demo](demo.html) · [Portfolio](https://animesh-shukla.dampchicory512.chatgpt.site/)

### Keep two editions distinct on another device

Choose an edition, a second viewer’s title and a time budget, then hide a few films. A saved search contains only the selected catalogue IDs, time limit and up to 50 hidden IDs. Restore looks up the current display names and reruns the search. Free-text queries and browsing history stay out of the account record.

Open [Saved work](https://animesh-shukla.dampchicory512.chatgpt.site/recommender/#saved) on the hosted demo. Sign in with ChatGPT before starting. The public demo stays available to guests. Each signed-in visitor has one optional copy for this project. A stale edit from another tab cannot overwrite a newer save. You can download or delete your copy.

The hosted application uses a [project-specific validator](workbench/checkpoint.mjs) and stores account-scoped data in D1. The local workbench runs without access to hosted identities or user records. To check a downloaded file offline, run the following commands from this repository. They check consistency, not authorship.

```sh
node --test workbench/checkpoint.test.mjs
node workbench/check-save.mjs recommender-save.json
```

### Which edition did the second viewer mean?

[A Love So Beautiful](https://animesh-shukla.dampchicory512.chatgpt.site/recommender/?q=Dangal&with=A+Love+So+Beautiful) appears twice in the catalogue. Choose the 2017 or 2020 edition before ranking shared picks. Catalogue IDs disambiguate titles even when the release years match.

Mark a film as seen to exclude its ID before single-title, two-viewer and double-feature results are truncated. A hidden film can still explain a path to a different candidate. The tab keeps up to 50 exclusions and passes their IDs with search requests. Reloading clears the list.

Generate the catalogue with `python build_neighbors.py` before running `node --test workbench/*.test.mjs`.

## What can two people watch together?

[Start with Dangal and Mary Kom](https://animesh-shukla.dampchicory512.chatgpt.site/recommender/?q=Dangal&with=Mary+Kom&minutes=120). At two hours the catalogue contains eight common films. Bayonet ranks first. The two paths pass through Ultras and Sparring.

Each seed contributes its own direct and two-step neighbours. A viewer’s choice cannot be the other viewer’s bridge. That exclusion removed five weak candidates from this example. The [engine](workbench/engine.mjs) intersects film IDs before truncating the list, ranks by the weaker similarity, and resolves ties with the stronger score and a stable catalogue ID. Reversing the inputs keeps the same result order.

Run `node --test workbench/shared.test.mjs`. The second title needs a full catalogue name. Punctuation and accents are normalized. Similarity reflects overlap in the source text, not audience ratings.

## Two films before the evening ends

[Give Roma three hours](https://animesh-shukla.dampchicory512.chatgpt.site/recommender/?q=Roma&minutes=180). The first pairing takes 169 minutes including a ten-minute break. Change the time to see which pairs still fit.

Choosing the strongest individual result first can leave too little time for a second film. The [search](workbench/engine.mjs) checks pairs across the full two-step neighbourhood before limiting the results. It ranks by the lower similarity to the starting title, then by the higher score, then shared genres. Scores reflect text overlap. They cannot predict enjoyment or current streaming availability.

Run `node --test workbench/double.test.mjs` to check time limits, duplicate titles and a pairing that depends on a film outside the first six results.

## Explore the recommendation graph

Search all 5,967 titles. The server returns six related titles per match from a precomputed TF-IDF index. The Python exporter builds it in blocks of 64 queries and checks three top scores against the single-query implementation. Regenerate the index when the catalog changes.

Use the film, series or mutual filter to explore the six nearest neighbours. A mutual result means each title appears in the other’s top six. The shared genres come from catalog metadata. They explain overlap without claiming to decompose the model’s score. The address bar tracks the current title, so you can share a result. Search accepts accent and punctuation variants.

### Find a film that fits an evening

Set a time limit of 60, 90, 120, 150 or 180 minutes. [Try a 90-minute search from Roma](https://animesh-shukla.dampchicory512.chatgpt.site/recommender/?q=Roma&minutes=90). Direct matches come first. For extra choices, the search follows each neighbour one more step. The weaker of the two similarity scores determines the path score. Duplicate paths compete on that score. Each indirect result names its connecting title. Series and films with unknown running times are excluded.

For a 90-minute limit, the first six neighbours offered at least one film for 3,098 of 5,967 starting titles. The second step raised that to 4,802, an additional 1,704 titles. The catalog-wide test measures coverage. It does not measure viewer satisfaction or current streaming availability.

From the repository root with Node.js 20 or later and the Python dependencies listed below, run

```sh
python build_neighbors.py
node --test workbench/test.mjs workbench/runtime.test.mjs
node workbench/server.mjs
```

The exporter requires the NLTK English stemmer. Missing dependencies stop the build so local tokenization stays consistent with the published index.

Open [localhost:8080](http://127.0.0.1:8080). The UI and API share the same origin.

## Project notes

Pick a seed title and inspect its eight closest matches. The [saved results](examples.json) cover eleven starting titles. Run `python export_examples.py` to regenerate the sample after installing the dependencies. Each query now computes one row of cosine scores instead of storing all 35,605,089 pairwise values. A small test checks the ranking against a full matrix.

I completed this work during my Artificial Intelligence and Machine Learning internship at **Elevate Labs** (23 June to 28 July 2025) and received the **Best Performer** award.

The recommender originally returned the first ten rows of the catalog. Sorting by similarity before taking the top results fixed the ranking. The example below requests five titles so you can inspect the recommendations for a single query.

## Components

1. **Netflix Content-Based Recommender ([netflix_recommender.py](netflix_recommender.py), dataset: `netflix.csv`)**
   - Loads **`5,967` catalog titles (`13` columns)** from tab-separated [`netflix.csv`](netflix.csv).
   - Cleans text (punctuation stripping, English stopword removal, Snowball stemming), builds TF-IDF features (`ngram_range=(1, 2)`, `max_features=8000`) over `Genres` and `Description`, computes query-to-catalog cosine similarity, and ranks top-10 matches descending (excluding the query title itself).
2. **Tabular Data Cleaning Workflow ([clean_titanic.py](clean_titanic.py))**
   - Imputes missing numeric `Age` with column median and categorical `Embarked` with mode, removes sparse `Cabin`/ID columns, applies one-hot encoding, and standardizes numeric features using `StandardScaler`.

## Quickstart & Verification

```bash
pip install pandas scikit-learn nltk pytest
pytest -v
python netflix_recommender.py --title "Sacred Games" --top-k 5
```

## Notes on Original Fixes

- Corrected separator handling (`sep="\t"`) and filename reference (`netflix.csv` vs earlier `netflixData.csv`).
- Fixed similarity ranking to sort descending cosine scores (`scores.sort(..., reverse=True)`) instead of slicing unsorted matrix rows `0..9`.
