# Cross-reference vs official and established databases (2026-12-29)

Raw results: `research/crossref-catalogues.json`, `research/crossref-regulators.json`,
`research/crossref-sector.json`. Matched records are attached to events as `official_refs`
(83 references) and shown in the browser detail view.

## Established catalogues
- **Robo Incidents** (roboincidents.com, open CC BY 4.0, updated 2026-12-24): 252 records;
  37 match atlas events. Only 9 humanoid records there vs 111 in the atlas.
- **Failure-First** (failurefirst.org): 133 records; 28 match 25 atlas events (internal duplicates exist).
- 47 atlas events appear in at least one catalogue; **332 exist only here** (19 real-verified;
  the rest mostly unverified/demo/compilation/simulation that catalogues do not cover).
- Most catalogue-only records are out of atlas scope (robotaxis, military, pure cyber).
  In-scope gaps: 104 vs Robo Incidents (17 fatal, 38 serious) — documented industrial
  accidents without viral video. Next layer candidate: "documented events without video".

## Workplace regulators
- **No regulator has a "robot" category.** NIOSH states there are no standard classification
  codes for robot injuries; official numbers come from keyword searches of narratives.
- BLS CFOI via NIOSH: 41 US robot deaths 1992–2017 (restricted microdata, cases not identifiable).
- OSHA Severe Injury Reports: 77 robot accidents 2015–2022 (federal only; state-plan states excluded).
- Korea MOEL/KOSHA: 369 operator-injury robot accidents 2009–2019. Japan codes industrial
  robot as a cause: 637 casualty accidents 1999–2022. Germany DGUV: 183 reported robot
  accidents, 304 counting "robot-like devices" — definition doubles the count.
- UK HSE/RIDDOR and EU-OSHA/Eurostat: no robot breakdown.

## Sector databases
- FDA MAUDE: 66,651 da Vinci reports Jan 2015–Jun 2025 (55.2 injuries, 3.1 deaths per
  100,000 procedures); atlas has 5 surgical events, none individually matched in MAUDE.
- CPSC recalls: at least 4 robot recalls with documented fires (STIHL iMOW, Husqvarna
  Automower AWD, Wybot/Aiper pool cleaners); pool-cleaner category missing from atlas.
- EU Safety Gate: robot-vacuum alerts found are chemical, not motion/fire failures.
- FAA/NTSB: 4 Amazon MK30 incidents with official NTSB reports are missing from the atlas;
  the 300 lb UAS threshold excludes most delivery drones.
- Delivery robots: reporting duties exist (e.g. DDOT, Washington state) but no public
  database — the 38 atlas delivery events cannot be cross-checked officially.

## Corrections applied from the cross-reference
Jersey City cyclist upgraded to serious_injury (catalogues report broken shoulder and
robot not stopping; date disputed); Urumqi kick and Ocado Andover to minor_injury;
Robert Williams date to 1979-01-26; Knightscope fountain to 2017-07-17.
