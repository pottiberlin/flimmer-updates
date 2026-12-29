#!/usr/bin/env python3
"""Read public open issues only. No account data or shell evaluation."""
import datetime, json, os, re, sys, urllib.request
from pathlib import Path
base = "https://api.github.com/repos/pottiberlin/flimmer-updates/issues"
dest = Path(__file__).resolve().parent / "OFFENE-FEHLER.txt"
def snapshot():
    issues = []
    for page in range(1, 21):
        req = urllib.request.Request(f"{base}?state=open&per_page=100&page={page}",headers={"User-Agent":"Flimmer-release-review","Accept":"application/vnd.github+json"})
        with urllib.request.urlopen(req,timeout=6) as response:
            rows = json.load(response)
        for row in rows:
            if "pull_request" in row: continue
            title = re.sub(r"[^a-zA-Z0-9ÄÖÜäöüß .,_()\[\]#:/+-]", " ", row["title"])[:115]
            issues.append(f'#{int(row["number"])}  {title}')
        if len(rows)<100: break
    else: raise ValueError("Too many results")
    report = ["Flimmer  ·  Offene GitHub-Meldungen  ·  "+str(len(issues)),datetime.datetime.now().strftime("%d.%m.%Y %H:%M"), "https://github.com/pottiberlin/flimmer-updates/issues"]+issues
    tmp = dest.with_suffix(f".{os.getpid()}.tmp")
    tmp.write_text("\n".join(report)+"\n",encoding="utf-8")
    tmp.replace(dest)
    print(report[0])
    if issues: print("\n".join(issues[:6]),"\nVollständige Liste in",dest)
if __name__=="__main__":
    try: snapshot()
    except Exception:
        print("Flimmer · GitHub nicht erreichbar. Letzter Stand bleibt erhalten.",file=sys.stderr)
        sys.exit(1)
