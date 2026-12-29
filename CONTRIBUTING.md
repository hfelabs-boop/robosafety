# Contributing
1. Add records as a new batch file in `research/` following `data/schema.json`.
2. One record per event; group repost URLs under `sources`.
3. Label authenticity honestly; unknowns stay null. A caption claim is not a fact.
4. Run `python3 scripts/merge_research.py` and commit the regenerated `data/`.
5. Open a pull request describing sources and search terms used.
