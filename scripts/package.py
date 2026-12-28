"""Build two deterministic ZIPs from a reviewed list. No Git or network required."""
import hashlib
import json
import re
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
PREFIX = "skills/web-reframe/"
MANIFEST = json.loads((ROOT / "scripts/skill.json").read_text("utf-8"))
VERSION = MANIFEST["version"]


def require(ok, message):
    if not ok:
        raise SystemExit(message)


def digest(content):
    return hashlib.sha256(content).hexdigest()


def collect():
    paths = (ROOT / "scripts/repository.txt").read_text("utf-8").splitlines()
    paths += [PREFIX + key for key in MANIFEST["files"]]
    files = {}
    for name in sorted(paths):
        src = ROOT / name
        require(name and name not in files and src.resolve().is_relative_to(ROOT)
                and src.resolve() == src and src.relative_to(ROOT).as_posix() == name
                and src.is_file(), "Check release path " + name)
        content = src.read_bytes()
        if name.startswith(PREFIX):
            require(digest(content) == MANIFEST["files"][name[len(PREFIX):]],
                    "Review the changed skill file and refresh its checksum in scripts/skill.json: " + name)
        files[name] = content
    entry = files[PREFIX + "SKILL.md"].decode()
    require(entry.startswith("---\nname: web-reframe\ndescription: ") and
            "license: MIT\n---" in entry and "# Web Reframe · " + VERSION in entry, "Check skill metadata")
    require(files["LICENSE"] == files[PREFIX + "LICENSE"], "License copies differ")
    require("## " + VERSION in files["CHANGELOG.md"].decode(), "Check version notes")
    for name, data in files.items():
        if not name.endswith(".md"):
            continue
        for url in re.findall(r"\]\(([^)]+)\)", data.decode()):
            if url.startswith(("http:", "https:", "#")):
                continue
            link, _, anchor = url.partition("#")
            dest = ((ROOT / name).parent / link).resolve().relative_to(ROOT).as_posix()
            require(dest in files or any(path.startswith(dest + "/") for path in files), name + " → " + url)
            if name.startswith(PREFIX):
                require(dest.startswith(PREFIX), "Skill link escapes the installation")
            if anchor:
                headings = re.findall(r"^#+ (.*)$", files[dest].decode(), re.M)
                require(anchor in [h.lower().replace(" ", "-") for h in headings], "Check anchor " + url)
    return files


def package(out):
    files = collect()
    out.mkdir(parents=True, exist_ok=False)
    hashes = []
    for kind, prefix in [("skill", PREFIX), ("repository", "")]:
        target = out / f"web-reframe-{kind}-{VERSION}.zip"
        tree = {"web-reframe/" + name[len(prefix):]: data for name, data in files.items()
                if name.startswith(prefix)}
        with ZipFile(target, "x") as archive:
            for name, data in tree.items():
                entry = ZipInfo(name)
                entry.create_system = 3
                entry.external_attr = 0o100644 << 16
                archive.writestr(entry, data, compress_type=ZIP_DEFLATED, compresslevel=9)
        with ZipFile(target) as archive:
            require(archive.testzip() is None and set(archive.namelist()) == set(tree)
                    and all(archive.read(name) == data for name, data in tree.items()), "Archive verification failed")
        hashes.append(digest(target.read_bytes()) + "  " + target.name)
        print(target.name, len(tree), "files")
    (out / "SHA256SUMS.txt").write_text("\n".join(hashes) + "\n", encoding="ascii", newline="\n")


if __name__ == "__main__":
    require(len(sys.argv) == 2, "Usage: python scripts/package.py NEW_DIRECTORY")
    package(Path(sys.argv[1]))
