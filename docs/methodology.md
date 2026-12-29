# Methodology / מתודולוגיה

## What this is
An open, growing atlas of **videos** of robot safety failures found on Facebook, YouTube, Instagram, LinkedIn and TikTok.
The unit of record is the **event**, not the video: reposts of the same incident are grouped
under one event with all source URLs. Videos are linked/embedded only — never downloaded or re-hosted.

## Inclusion
Included: a robot (industrial arm, cobot, AMR/AGV, humanoid, quadruped, delivery, service,
security, military/security, surgical, agricultural, consumer, drone) involved in harm, damage,
a near miss, a notable disruption, or a public failure (fall, uncontrolled motion, failure to stop).
Clearly separated non-real material is also included and labeled: staged demos, CGI reenactments,
simulations/AI clips, and compilations — because they shape public and professional understanding
of robot risk, but they must never be counted as real incidents.

Excluded: self-driving cars/robotaxis, generic machinery and forklifts with no
robot involved, pure software failures with no physical system, vandalism against robots with no
safety failure, and deliberate misuse.

## Authenticity tiers
- `real_verified` — real footage corroborated by a primary/official source or multiple independent reports.
- `real_unverified` — appears to be real footage; no independent corroboration found yet.
- `demo_staged` — staged demonstration, safety-product demo, or performed scenario.
- `reenactment_cgi` — CGI/animated reconstruction of a (possibly real) incident.
- `simulation_ai` — simulation or AI-generated clip.
- `compilation_mixed` — compilation mixing several events/footage types.

Default research use should filter to `real_*`. A caption's claim is a claim, not a fact:
severity, injury and cause are recorded only as far as evidence supports, with `unknown`/`null`
elsewhere and a `confidence` grade per record.

## Failure taxonomy
Perception, navigation, localization, motion planning, balance/fall, unexpected motion,
failure to stop, emergency-stop failure, safeguarding (guarding/interlocks), lockout/tagout,
human entry into hazard zone, communication, power/battery, mechanical, software/control,
supervision, crowd proximity, object handling. Multiple modes may apply; the first is primary.

## Verification
`confirmed` (primary/official or multiple independent sources), `reported` (credible reporting,
single chain), `unverified` (social post only), `disputed` (evidence conflicts, e.g. a clip
presented as an accident that also appears as a staged demo).

## Known limits
- The platforms have no complete public index; coverage is systematic-search based, not exhaustive.
- Viral CCTV often lacks place, date, model and medical outcome; those fields stay empty rather than guessed.
- The same event may still appear twice if reposts share no URL and descriptions differ; duplicates
  found later are merged and the merge is visible in git history.
- Counts are records found, not incidence rates. Absence of a category means "not found yet", not "safe".

## Contributing
Add a batch file under `research/` following `data/schema.json`, run
`python3 scripts/merge_research.py`, and open a pull request. Every record needs at least one
video URL, an authenticity tier, and honest unknowns.

## Investigation & human-factors layer (v0.3)
38 documented events carry an investigation record (who investigated, status:
official report / regulator action / court / company statement / media only,
findings, root causes, citations) and a human-factors mapping over a fixed
24-aspect taxonomy. Each aspect is labeled `cited` (explicitly discussed in
the investigation/source, with citation URL) or `analyzed` (our HFE inference
from the facts). The two are never blended. Key cross-case patterns:
re-activation by a coworker while a worker is still in the cell (industrial),
absence of any official investigation for humanoid public demos, and
company-statement-only "investigations" in public-space delivery/service.

## טקסונומיית הוניג–אורון־גלעד (2018)

כל אירוע מסווג גם לפי הטקסונומיה של Honig & Oron-Gilad, "Understanding and Resolving Failures in Human-Robot Interaction", Frontiers in Psychology 9:861 (2018), אוניברסיטת בן־גוריון בנגב: https://pmc.ncbi.nlm.nih.gov/articles/PMC6013580/

- **כשלים טכניים** — חומרה; תוכנה: תכנון, תקשורת, עיבוד.
- **כשלי אינטראקציה** — סביבה וסוכנים אחרים; הפרת נורמה חברתית; טעויות אנוש (Reason: החלקות, שכחות, טעויות, הפרות).
- תכונות: חומרה פונקציונלית (לא־קריטי/ניתן לשיקום/סופני), חומרה חברתית, רלוונטיות, תדירות, תנאי הקשר ותסמינים.

המיפוי במאגר נגזר מסוגי הכשל והיבטי הנדסת האנוש של כל אירוע (`hog_failure_classes`, `hog_primary_class`, `hog_functional_severity`, `hog_social_severity`) וניתן לסינון בדפדפן.
