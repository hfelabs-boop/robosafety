# Robot Safety Video Atlas — אטלס סרטוני בטיחות רובוטים

An open, growing atlas of robot safety failure **videos** from Facebook and YouTube,
classified by robot type, failure mode, severity, authenticity and verification level.
One record per event; reposts are grouped. Real footage is strictly separated from
staged demos, CGI reenactments and AI/simulation clips.

מאגר פתוח וגדל של סרטוני כשלי בטיחות של רובוטים מפייסבוק ומיוטיוב, מסווגים לפי
סוג רובוט, סוג כשל, חומרה, אותנטיות ורמת אימות — עם דפדפן פנימי בעברית.

## Browse / דפדפן
Open the GitHub Pages site for this repository, or serve locally:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## Data
- `data/incidents.json` — full dataset (events with grouped video sources)
- `data/incidents.csv` — flat export for spreadsheets/analysis
- `data/schema.json` — record schema and controlled vocabularies
- `research/*.json` — raw collection batches the dataset is merged from
- `docs/methodology.md` — inclusion criteria, authenticity tiers, limits

Rebuild after adding a batch:

```bash
python3 scripts/merge_research.py
```

## Principles
- A caption's claim is not a fact. Unknowns stay `null`/`unknown`; every record carries a confidence grade.
- Videos are linked/embedded from Facebook/YouTube only, never re-hosted.
- Counts are records found, not incidence rates.

## License
Dataset text and classifications: CC BY 4.0. Site code: MIT.
Videos remain the property of their respective owners.
