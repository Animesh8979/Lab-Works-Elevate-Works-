# Elevate Labs · Content recommendations and data preparation

**[Explore rankings](https://animesh-shukla.dampchicory512.chatgpt.site/recommender/)** · [Standalone demo](demo.html) · [Portfolio](https://animesh-shukla.dampchicory512.chatgpt.site/)

Pick a seed title and inspect its eight closest matches. The [saved results](examples.json) cover eleven starting titles. Run `python export_examples.py` to regenerate the sample after installing the dependencies. Each query now computes one row of cosine scores instead of storing all 35,605,089 pairwise values. A small test checks the ranking against a full matrix.

I completed this work during my Artificial Intelligence and Machine Learning internship at **Elevate Labs** (23 June to 28 July 2025) and received the **Best Performer** award.\n\nThe recommender originally returned the first ten rows of the catalog. Sorting by similarity before taking the top results fixed the ranking. The example below requests five titles so you can inspect the recommendations for a single query.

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
