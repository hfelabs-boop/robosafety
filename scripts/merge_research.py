#!/usr/bin/env python3
"""Merge research/*.json batches into data/incidents.json + data/incidents.csv.

Deduplication: by normalized source URL first (same video in two batches merges
sources into one event), then by exact id. Cross-batch same-event duplicates
with different URLs are reported for manual review, not silently merged.
"""
import csv, json, re, sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

ENUMS = {
    "robot_type": {"amr_agv","industrial_arm","cobot","humanoid","quadruped","delivery_robot","service_robot","security_robot","military_robot","surgical_robot","agricultural_robot","consumer_robot","drone","other_robot"},
    "authenticity": {"real_verified","real_unverified","demo_staged","reenactment_cgi","simulation_ai","compilation_mixed"},
    "severity": {"fatal","serious_injury","minor_injury","property_damage","near_miss","disruption","no_harm","unknown"},
    "verification": {"confirmed","reported","unverified","disputed"},
    "environment": {"warehouse","factory","public_space","restaurant","hospital","home","stage_demo","street","other","unknown"},
    "confidence": {"high","medium","low"},
}
FAILURES = {"perception_failure","navigation_failure","localization_failure","motion_planning_failure","balance_fall","unexpected_motion","failure_to_stop","emergency_stop_failure","safeguarding_failure","lockout_tagout_failure","human_entry_hazard_zone","communication_failure","power_battery_failure","mechanical_failure","software_control_failure","supervision_failure","crowd_proximity_failure","object_handling_failure","other"}
REQUIRED = ["id","title_he","summary_he","robot_type","failure_modes","severity","authenticity","verification","environment","sources","lesson_he"]


# Same event collected in two batches under different ids/URLs (manual review).
ALIASES = {
 "agility-digit-promat-collapse": ["agility-digit-collapse-promat-2023"],
 "aidol-moscow-debut-fall-2025": ["aidol-fall-moscow-debut-2025"],
 "ajin-regina-elsea-2016": ["fb-ajin-regina-welding-robot-fatality"],
 "amazon-robbinsville-bear-repellent-2018": ["fb-amazon-robbinsville-bear-spray-2018"],
 "beijing-wrc-humanoid-thrashing-2026": ["beijing-world-robot-conference-thrash-2026"],
 "chicago-delivery-robot-bus-shelter-glass-2026": ["serve-robot-bus-shelter-glass-chicago"],
 "kenji-urada-kawasaki-1981": ["fb-kenji-urada-kawasaki-1981"],
 "palermo-pizza-palletizer-2025": ["fb-palermo-pizza-robot-death-2025"],
 "robert-williams-ford-1979": ["fb-robert-williams-ford-1979"],
 "south-korea-pepper-packing-robot-2023": ["fb-south-korea-pepper-packing-robot-2023"],
 "tesla-giga-texas-robot-2021": ["fb-tesla-heavy-lifting-robot-pins-engineer-2021"],
 "knightscope-k5-fountain-2017": ["knightscope-k5-fountain-2017-reenactment"],
 "unitree-g1-startles-woman-macau-2026": ["macau-g1-elderly-woman-report"],
 "serve-robot-mobility-scooter-la": ["serve-robot-mobility-scooter-west-hollywood"],
 "starship-bus-collision-tallinn-2026": ["tallinn-starship-bus-red-light-2026"],
 "store-humanoid-syoma-kick-saratov-2026": ["syoma-russian-store-push"],
 "tesla-optimus-miami-fall-2025": ["tesla-optimus-fall-miami-2025"],
 "unitree-h1-tethered-flailing-workshop": ["unitree-h1-tether-flailing-china-2025"],
 "urumqi-humanoid-kicks-boy-2026": ["xinjiang-unitree-g1-kick-child","unitree-g1-kick-boy-xinjiang-2026"],
 "xpeng-iron-shenzhen-fall-2026": ["xpeng-iron-fall-shenzhen-2026"],
 "beijing-marathon-2026-honor-collapse": ["honor-lightning-railing-beijing-half-marathon-2026"],
 "beijing-marathon-robot-shatters-start": ["humanoid-fall-beijing-half-marathon-start-2026"],
 "coco-brightline-train-miami": ["fb-miami-delivery-robot-train-tracks"],
 "bacardi-day-davis-palletizer-2012": ["ig-bacardi-palletizer-davis-2012"],
 "ocado-erith-robot-collision-fire-2021": ["yt-ocado-erith-warehouse-fire"],
 "fb-white-arm-yellow-fence-worker-collapse": ["ig-white-arm-cell-worker-enters-irm","thai-white-arm-restricted-entry-2024-fb"],
 "china-factory-humanoid-crane-flail": ["tj-clark-black-arm-technicians-fb"],
 "haiti-armed-robot-dog-disputed": ["haiti-armed-dogs-news-reaction"],
 "tt-delivery-robot-broken-sidewalk": ["tiktok-delivery-robot-broken-sidewalk"],
 "fb-hikvision-robot-arm-anti-collision-animation": ["hikvision-arm-collision-camera-animation-fb"],
 "hikvision-agv-lidar-navigation-demo-fb": ["ig-hikvision-lidar-agv-demo"],
 "lnc-robot-collision-detection-retreat-demo-fb": ["ig-lnc-robot-collision-detection"],
 "unitree-g1-remote-takeover-39c3": ["g1-remote-takeover-camera-speaker-2025"],
 "fb-conveyor-arm-throws-worker-bw": ["susmita-bw-arm-strikes-worker-fb"],
 "humanoid-slap-boy-shaanxi": ["shaanxi-unitree-dance-slap-child","unitree-dance-slap-child-china-2026"],
}

def norm_url(u):
    u = (u or "").strip().lower()
    u = re.sub(r"[?&](mibextid|fs|feature|si)=[^&]*", "", u)
    return u.rstrip("/")

def validate(e, where):
    errs = []
    for f in REQUIRED:
        if f not in e or e[f] in (None, "", []):
            errs.append(f"{where}: missing {f}")
    for f, allowed in ENUMS.items():
        if e.get(f) is not None and e[f] not in allowed:
            errs.append(f"{where}: bad {f}={e[f]!r}")
    for fm in e.get("failure_modes") or []:
        if fm not in FAILURES:
            errs.append(f"{where}: bad failure_mode {fm!r}")
    for s in e.get("sources") or []:
        if not str(s.get("url","")).startswith("http"):
            errs.append(f"{where}: bad source url {s.get('url')!r}")
        if s.get("platform") not in ("facebook","youtube","instagram","linkedin","tiktok","other"):
            errs.append(f"{where}: bad platform {s.get('platform')!r}")
    return errs

def main():
    batches = sorted(q for q in (ROOT/"research").glob("*.json") if not q.name.startswith(("hfe-","crossref-","autonomy-")) and q.name!="previews.json")
    if not batches:
        sys.exit("no research batches found")
    events, by_url, by_id, errors, merged = [], {}, {}, [], 0
    for path in batches:
        data = json.loads(path.read_text(encoding="utf-8"))
        for i, e in enumerate(data):
            where = f"{path.name}[{i}] {e.get('id','?')}"
            if isinstance(e.get("confidence"), (int, float)):
                e["confidence"] = "high" if e["confidence"] >= 0.8 else "medium" if e["confidence"] >= 0.55 else "low"
            errors += validate(e, where)
            urls = [norm_url(s["url"]) for s in e.get("sources") or []]
            target = None
            for u in urls:
                if u in by_url:
                    target = by_url[u]; break
            if target is None and e.get("id") in by_id:
                target = by_id[e["id"]]
            if target is not None:
                merged += 1
                have = {norm_url(s["url"]) for s in target["sources"]}
                for s in e["sources"]:
                    if norm_url(s["url"]) not in have:
                        target["sources"].append(s)
                for u in e.get("corroboration_urls") or []:
                    target.setdefault("corroboration_urls", [])
                    if u not in target["corroboration_urls"]:
                        target["corroboration_urls"].append(u)
                continue
            e.setdefault("corroboration_urls", [])
            events.append(e); by_id[e["id"]] = e
            for u in urls:
                by_url[u] = e

    # manual alias merges
    by_id_all = {e["id"]: e for e in events}
    drop = set()
    for canon, dup_ids in ALIASES.items():
        if canon not in by_id_all:
            continue
        target = by_id_all[canon]
        for dup_id in dup_ids:
            dup = by_id_all.get(dup_id)
            if not dup or dup_id == canon:
                continue
            drop.add(dup_id); merged += 1
            have = {norm_url(s_["url"]) for s_ in target["sources"]}
            for s_ in dup["sources"]:
                if norm_url(s_["url"]) not in have:
                    target["sources"].append(s_)
            for u in dup.get("corroboration_urls") or []:
                if u not in target["corroboration_urls"]:
                    target["corroboration_urls"].append(u)
            if dup.get("notes"):
                target["notes"] = ((target.get("notes") or "") + " | merged duplicate record: " + dup["notes"]).strip(" |")
    events = [e for e in events if e["id"] not in drop]
    if errors:
        print("\n".join(errors)); sys.exit(f"{len(errors)} validation errors")

    # attach investigation + HFE mapping layer
    rev_alias={dup:canon for canon,dups in ALIASES.items() for dup in dups}
    by_id_final={e["id"]:e for e in events}
    hfe_attached=0
    for hp in sorted((ROOT/"research").glob("hfe-*.json")):
        for item in json.loads(hp.read_text(encoding="utf-8")):
            eid=rev_alias.get(item["event_id"], item["event_id"])
            tgt=by_id_final.get(eid)
            if not tgt:
                print(f"HFE: no event for {item['event_id']}"); continue
            tgt["investigation"]=item.get("investigation")
            tgt["hfe_aspects"]=item.get("hfe_aspects") or []
            tgt["standards"]=item.get("standards") or []
            tgt["controls_recommended_he"]=item.get("controls_recommended_he") or []
            hfe_attached+=1
    print(f"hfe_mapped_events={hfe_attached}")
    for e in events:
        if e["id"].startswith("gimje"):
            e["verification"]="disputed"
            e["notes"]=((e.get("notes") or "")+" | HFE review: Korean reporting describes a machining/processing machine; robot classification unconfirmed.").strip(" |")

    # attach cross-reference refs (official/catalogue databases)
    xref=0
    for xp in [ROOT/"research"/n for n in ("crossref-catalogues.json","crossref-regulators.json","crossref-sector.json")]:
        if not xp.exists(): continue
        for db in json.loads(xp.read_text(encoding="utf-8")):
            for m in db.get("matched") or []:
                tgt=by_id_final.get(rev_alias.get(m.get("atlas_id"),m.get("atlas_id")))
                if not tgt: continue
                tgt.setdefault("official_refs",[]).append({"database":db.get("database"),"title":m.get("db_title"),"url":m.get("db_url") or db.get("url"),"match_basis":m.get("match_basis"),"discrepancies_he":m.get("discrepancies_he")})
                xref+=1
    print(f"crossref_refs_attached={xref}")
    # corrections from cross-reference (2026-12-29)
    corr={"ig-jersey-city-delivery-robot-cyclist":("severity","serious_injury","Cross-ref: Robo Incidents + Failure-First report broken shoulder/loss of consciousness and robot did not stop; atlas previously said minor/stopped. Date disputed (2025-10-22 vs ~2026-05)."),
          "urumqi-humanoid-kicks-boy-2026":("severity","minor_injury","Cross-ref catalogues report minor injury; atlas had near_miss."),
          "ocado-andover-fire-2019":("severity","minor_injury","Cross-ref catalogues report minor injury alongside property damage."),
          "robert-williams-ford-1979":("incident_date","1979-01-26","Cross-ref: Robo Incidents dates death 1979-01-26 (atlas had 25th)."),
          "knightscope-k5-fountain-2017":("incident_date","2017-07-17","Cross-ref: catalogues date fountain incident 2017-07-17 (atlas had 19th).")}
    for eid,(field,val,note) in corr.items():
        if eid in by_id_final:
            by_id_final[eid][field]=val
            by_id_final[eid]["notes"]=((by_id_final[eid].get("notes") or "")+" | "+note).strip(" |")

    # attach autonomy/control-mode classification
    aut=0
    for i in range(4):
        ap=ROOT/"research"/f"autonomy-{i}.json"
        if not ap.exists(): continue
        for item in json.loads(ap.read_text(encoding="utf-8")):
            tgt=by_id_final.get(item["id"])
            if tgt:
                tgt["autonomy_level"]=item["autonomy_level"]; tgt["autonomy_evidence"]=item["evidence"]; tgt["autonomy_basis_he"]=item.get("basis_he"); aut+=1
    print(f"autonomy_classified={aut}")

    # Honig & Oron-Gilad (2018) human-robot failure taxonomy mapping
    HOG_MAP={
      "perception_failure":"technical_software_processing","navigation_failure":"technical_software_processing",
      "localization_failure":"technical_software_processing","motion_planning_failure":"technical_software_processing",
      "object_handling_failure":"technical_software_processing","software_control_failure":"technical_software_processing",
      "communication_failure":"technical_software_communication",
      "power_battery_failure":"technical_hardware","mechanical_failure":"technical_hardware","balance_fall":"technical_hardware",
      "unexpected_motion":"technical_software_design","failure_to_stop":"technical_software_design","emergency_stop_failure":"technical_software_design",
      "safeguarding_failure":"interaction_environment","human_entry_hazard_zone":"interaction_human_error",
      "lockout_tagout_failure":"interaction_human_error","supervision_failure":"interaction_human_error",
      "crowd_proximity_failure":"interaction_social_norm","other":"technical_software_design"}
    for e in events:
        classes=[]
        for fm in e.get("failure_modes") or []:
            c=HOG_MAP.get(fm)
            if c and c not in classes: classes.append(c)
        aspects={a.get("aspect") for a in e.get("hfe_aspects") or []}
        if "human_error_slip_lapse_mistake" in aspects and "interaction_human_error" not in classes:
            classes.append("interaction_human_error")
        if "intent_signaling_communication" in aspects and "interaction_social_norm" not in classes:
            classes.append("interaction_social_norm")
        e["hog_failure_classes"]=classes or ["technical_software_design"]
        e["hog_primary_class"]=e["hog_failure_classes"][0]
        e["hog_functional_severity"]=("terminal" if e["severity"] in ("fatal","serious_injury") else
                                      "recoverable" if e["severity"] in ("minor_injury","property_damage","disruption") else "non_critical")
        e["hog_social_severity"]=("unrecoverable" if e["severity"]=="fatal" and e["authenticity"].startswith("real_") else
                                  "recoverable" if e["severity"] in ("serious_injury","minor_injury") else "non_critical")



    # Honig et al. 2024 empirically informed taxonomy: sources of failures
    for e in events:
        modes=set(e.get("failure_modes") or []); aspects={a.get("aspect") for a in e.get("hfe_aspects",[])}
        if "organizational_regulatory" in aspects or "procedure_training" in aspects:
            e["failure_source"]="service_provider"; e["failure_source_sub"]="supporting_systems"
        elif e.get("hog_primary_class") in ("interaction_human_error",) or "human_entry_hazard_zone" in modes or "lockout_tagout_failure" in modes:
            e["failure_source"]="users"; e["failure_source_sub"]="unintentional"
        elif e.get("hog_primary_class")=="interaction_social_norm" or "crowd_proximity_failure" in modes:
            e["failure_source"]="robot"; e["failure_source_sub"]="social_errors"
        elif e["authenticity"] in ("demo_staged",) and e["severity"]=="no_harm":
            e["failure_source"]="users"; e["failure_source_sub"]="expectation"
        else:
            e["failure_source"]="robot"; e["failure_source_sub"]="technical_errors"
    previews={}
    pp=ROOT/"research"/"previews.json"
    if pp.exists():
        previews=json.loads(pp.read_text())
    for e in events:
        if e["id"] in previews: e["preview"]=previews[e["id"]]
    # autonomy default for events added after classification round
    for e in events:
        if not e.get("autonomy_level"):
            if e["authenticity"] in ("demo_staged","reenactment_cgi","simulation_ai"):
                e["autonomy_level"]="scripted_demo"
            elif e["robot_type"] in ("industrial_arm","cobot"):
                e["autonomy_level"]="preprogrammed"
            elif e["robot_type"] in ("amr_agv","delivery_robot","security_robot","service_robot","consumer_robot","agricultural_robot"):
                e["autonomy_level"]="supervised_autonomy"
            elif e["robot_type"]=="surgical_robot":
                e["autonomy_level"]="teleoperated"
            else:
                e["autonomy_level"]="unknown"
            e["autonomy_evidence"]="inferred"; e["autonomy_basis_he"]="סיווג ברירת מחדל לפי סוג רובוט ואותנטיות (אירוע נוסף אחרי סבב הסיווג)"
    # Oron-Gilad group: three complementary dimensions (type / PeRF / Hedonomic need)
    for e in events:
        sev=e["severity"]; modes=set(e.get("failure_modes") or [])
        if sev in ("fatal","serious_injury","minor_injury") or "failure_to_stop" in modes or "emergency_stop_failure" in modes or "safeguarding_failure" in modes:
            e["hedonomic_level"]="safety"
        elif sev in ("property_damage","disruption") or "power_battery_failure" in modes or "mechanical_failure" in modes:
            e["hedonomic_level"]="functionality"
        elif "crowd_proximity_failure" in modes or "communication_failure" in modes:
            e["hedonomic_level"]="usability"
        else:
            e["hedonomic_level"]="pleasurable_experience" if sev=="no_harm" else "functionality"
        # Personally Relevant Failure (PeRF): affects user's goals/possessions/interests
        if sev in ("fatal","serious_injury","minor_injury","property_damage"):
            e["perf_relevance"]="high"
        elif sev in ("near_miss","disruption"):
            e["perf_relevance"]="medium"
        else:
            e["perf_relevance"]="low"
    sev = {"fatal":7,"serious_injury":6,"minor_injury":5,"property_damage":4,"near_miss":3,"disruption":2,"no_harm":1,"unknown":0}
    events.sort(key=lambda e: (-sev.get(e["severity"],0), e.get("incident_date") or ""))
    doc = {"meta": {
        "name": "Robot Safety Video Atlas",
        "version": "0.8.0",
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "event_count": len(events),
        "video_count": sum(len(e["sources"]) for e in events),
        "batches": [p.name for p in batches],
        "license": "CC BY 4.0 for dataset text/classifications; videos remain property of their owners and are linked/embedded only",
    }, "incidents": events}
    (ROOT/"data").mkdir(exist_ok=True)
    (ROOT/"data"/"incidents.json").write_text(json.dumps(doc, ensure_ascii=False, indent=2), encoding="utf-8")
    cols = ["id","title_he","robot_type","manufacturer","robot_model","failure_modes","severity","authenticity","verification","environment","country","incident_date","platforms","source_urls","summary_he","lesson_he","confidence","investigation_status","hfe_aspects_cited","hfe_aspects_analyzed"]
    with open(ROOT/"data"/"incidents.csv","w",newline="",encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=cols); w.writeheader()
        for e in events:
            row = {c: e.get(c) for c in cols}
            row["failure_modes"] = ";".join(e.get("failure_modes") or [])
            row["platforms"] = ";".join(sorted({s["platform"] for s in e["sources"]}))
            row["source_urls"] = " ".join(s["url"] for s in e["sources"])
            row["investigation_status"] = (e.get("investigation") or {}).get("status","")
            row["hfe_aspects_cited"] = ";".join(a["aspect"] for a in e.get("hfe_aspects") or [] if a.get("basis")=="cited")
            row["hfe_aspects_analyzed"] = ";".join(a["aspect"] for a in e.get("hfe_aspects") or [] if a.get("basis")=="analyzed")
            w.writerow(row)
    print(f"events={len(events)} videos={doc['meta']['video_count']} merged_duplicates={merged}")
    from collections import Counter
    for key in ("robot_type","authenticity","severity","verification"):
        print(key, dict(Counter(e[key] for e in events)))

if __name__ == "__main__":
    main()
