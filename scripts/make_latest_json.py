#!/usr/bin/env python3
"""Build the Tauri updater's latest.json from CI build artifacts.

Tauri (createUpdaterArtifacts) emits signed updater bundles next to the
installers: AppImage (Linux), .app.tar.gz (macOS), .nsis.zip (Windows),
each with a sibling `.sig` file. This script maps them to updater platform
keys and writes latest.json to be attached to the GitHub release, where the
app's updater endpoint (.../releases/latest/download/latest.json) finds it.

Usage:
  python3 scripts/make_latest_json.py --tag v0.3.0 --dir installers --out installers/latest.json
"""
import argparse
import json
import os
import sys
from datetime import datetime, timezone


def platform_for(name: str) -> str | None:
    n = name.lower()
    if n.endswith(".appimage"):
        return "linux-x86_64"
    if n.endswith(".tar.gz"):
        return "darwin-aarch64"
    if n.endswith(".nsis.zip") or n.endswith("-setup.exe"):
        return "windows-x86_64"
    return None


# The updater looks up {os}-{arch}-{bundle_type} first, then {os}-{arch};
# publish both keys pointing at the same signed bundle.
ALIASES = {
    "linux-x86_64": "linux-x86_64-appimage",
    "darwin-aarch64": "darwin-aarch64-app",
    "windows-x86_64": "windows-x86_64-nsis",
}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--tag", required=True)
    ap.add_argument("--dir", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--repo", default="saiphanindra1010/muster")
    args = ap.parse_args()

    version = args.tag.lstrip("v")
    platforms = {}
    for root, _dirs, files in os.walk(args.dir):
        for name in sorted(files):
            plat = platform_for(name)
            if not plat:
                continue
            sig_path = os.path.join(root, name + ".sig")
            if not os.path.exists(sig_path):
                print(f"warning: {name} has no .sig sibling, skipping", file=sys.stderr)
                continue
            signature = open(sig_path).read().strip()
            url = f"https://github.com/{args.repo}/releases/download/{args.tag}/{name}"
            entry = {"signature": signature, "url": url}
            platforms[plat] = entry
            if plat in ALIASES:
                platforms[ALIASES[plat]] = entry
            print(f"{plat}: {name}")

    if not platforms:
        print("error: no signed updater bundles found", file=sys.stderr)
        return 1

    doc = {
        "version": version,
        "notes": "",
        "pub_date": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "platforms": platforms,
    }
    with open(args.out, "w") as f:
        json.dump(doc, f, indent=2)
    print(f"wrote {args.out} with platforms: {', '.join(sorted(platforms))}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
