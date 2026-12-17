# Exam assets

[Documentation index](./README.md) · [Exam format](./exam-format.md) · [Object storage](./infrastructure.md#object-storage)

## Match the release to the exam data

Use the [GitHub release](https://github.com/RashadAnsari/examklaar/releases) that matches the
version in [`package.json`](../package.json). A correction can keep the same UUID. An old file can
therefore load successfully while showing a different scene from the one the grader describes.

[ExamKlaar v1.0.1](https://github.com/RashadAnsari/examklaar/releases/tag/v1.0.1) contains
25 exams and 265 references to 185 distinct files. Several listening questions share a recording.

| Component             |     Files | Path inside the ZIP                |
| --------------------- | --------: | ---------------------------------- |
| Listening             |   45 MP3s | `listening/a2/exam-<n>/<uuid>.mp3` |
| Speaking Part 1       |   20 MP4s | `speaking/a2/exam-<n>/<uuid>.mp4`  |
| Speaking Parts 2 to 4 | 120 JPEGs | `speaking/a2/exam-<n>/<uuid>.jpg`  |

## Install v1.0.1

Run from the repository root with Bash, curl, shasum and unzip. The commands create a fresh
directory under the ignored `exam-export/` folder and check the published SHA-256 before extraction.

```bash
(
  set -eu
  mkdir -p exam-export
  cd "$(mktemp -d exam-export/v1.0.1.XXXXXX)"
  curl -fL -o exam-assets.zip https://github.com/RashadAnsari/examklaar/releases/download/v1.0.1/exam-assets.zip
  echo '296ed75f668b6597393da60d38becd9be30c3d7373be23acd9a89a8eaa176131  exam-assets.zip' | shasum -a 256 -c -
  unzip -q exam-assets.zip -d assets
  echo "$PWD/assets"
)
```

Upload the two directories **inside** the printed folder to the public bucket root. The first
path segments must be `listening/` and `speaking/`. Replace revised files at existing paths.
Keep the previous archive with its matching exam data for rollback.

Set `EXAM_ASSETS_BASE_URL` to the URL immediately before `/listening` or `/speaking`. For a
path-style bucket this can be `https://storage.example.com/exam-assets`. For a domain mapped
directly to the bucket it can be `https://cdn.example.com`. Use the same value at build time and
runtime. See [Infrastructure](./infrastructure.md#environment).

## Review the media

- **Listening**. Play the entire recording against every linked question. Check speaker changes,
  names, numbers, times, negations and corrections. Confirm that exactly one option fits what is
  audible. Check the actual recording even when its script or automatic transcript looks right.
- **Speaking video**. Watch with sound. Check that the presenter matches the voice throughout the
  exam and that the spoken words match `data-transcription`. Check lip movement, pauses and the
  last word.
- **Speaking images**. Inspect the saved JPEGs together in question order. Confirm that each
  requested action is visible, the alternatives are distinct and the people and objects are
  consistent across a sequence. Compare every `data-description` with its own image. The grader
  reads the description.

Keep scripts, prompts and working files outside the media tree. Run `make local` for the JSON
and grading checks. These tests do not fetch or play media.

## Package a complete release

Stage the full set in `exam-export/assets/`, including unchanged files. Keep the two component
directories at its root. To work from the extracted release instead, set `ASSETS_DIR` to the
printed folder in the same shell. Use a fresh archive so deleted entries cannot survive from an
older ZIP.

```bash
(
  set -eu
  out=$(mktemp -d "$PWD/exam-export/release.XXXXXX")
  cd "${ASSETS_DIR:-exam-export/assets}"
  zip -q -r -X -D "$out/exam-assets.zip" listening speaking
  echo "$out/exam-assets.zip"
)
```

### Verify the archive and live files

Run this check from the repository root with Python 3 and FFmpeg. Set `ARCHIVE` to the printed
ZIP path. For a local check leave `LIVE_ASSETS_URL` unset. To check a deployment, export
`LIVE_ASSETS_URL` with the public bucket root. This compares the bytes served at each URL with
the ZIP, including files that kept their UUID.

```bash
python3 - "${ARCHIVE:?Set ARCHIVE to the ZIP path}" <<'PY'
import hashlib, json, os, re, subprocess, sys, tempfile, zipfile
from pathlib import Path
from urllib.request import urlopen

refs = []
for path in Path("src/data/exams").rglob("*.json"):
    for q in json.loads(path.read_text())["questions"]:
        refs.extend(re.findall(r'{{EXAM_ASSETS_BASE_URL}}/([^"]+)', q["content"]))

base = os.environ.get("LIVE_ASSETS_URL", "").rstrip("/")
with zipfile.ZipFile(sys.argv[1]) as archive:
    names = archive.namelist()
    missing = set(refs) - set(names)
    extra = set(names) - set(refs)
    if not refs or missing or extra or len(names) != len(set(names)):
        sys.exit(f"Check empty or duplicate entries, missing={missing}, extra={extra}")
    for name in names:
        if not re.fullmatch(r'(listening|speaking)/a2/exam-[1-9]\d*/[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}\.(jpg|mp3|mp4)', name):
            sys.exit(f"Unexpected path: {name}")
        data = archive.read(name)
        # MP4 files can require seeking. Decode from a regular file.
        with tempfile.NamedTemporaryFile(suffix=Path(name).suffix) as media:
            media.write(data)
            media.flush()
            subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-i", media.name,
                            "-map", "0", "-f", "null", "-"], check=True)
        if base:
            with urlopen(f"{base}/{name}", timeout=30) as response:
                if response.read() != data:
                    sys.exit(f"Live file differs: {name}")
    print(len(refs), "references,", len(names), "files verified")
print("ZIP SHA-256", hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest())
PY
```

For a downloaded ZIP, compare the digest with the matching release notes. Repacking identical
media can change the ZIP digest because timestamps, compression or entry order can differ.
For a new release, record the digest of the exact archive attached to the tag. If a live file
differs, check the uploaded object and any cached copy at that URL.
