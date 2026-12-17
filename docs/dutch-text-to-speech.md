# Generating Dutch speech from text

[Documentation index](./README.md)

Turns Dutch text into MP3 audio locally with [Piper](https://github.com/OHF-Voice/piper1-gpl), for
listening fragments and speaking prompts. `ffmpeg` handles silence, concatenation, and encoding.

## One-time setup on macOS

```bash
brew install espeak-ng ffmpeg uv
uv venv --python 3.12 .venv
uv pip install --python .venv/bin/python piper-tts
mkdir -p .venv/voices
.venv/bin/python -m piper.download_voices \
  --download-dir .venv/voices \
  nl_NL-pim-medium nl_NL-ronnie-medium nl_BE-nathalie-medium
```

Run the examples from the directory containing `.venv`. The commands use Homebrew's eSpeak
data path on both Apple Silicon and Intel Macs.

| Voice                   | Accent            | Sound      |
| ----------------------- | ----------------- | ---------- |
| `nl_NL-ronnie-medium`   | Netherlands Dutch | male       |
| `nl_NL-pim-medium`      | Netherlands Dutch | male (alt) |
| `nl_BE-nathalie-medium` | Flemish (nl_BE)   | female     |

## Rendering one piece of text

```bash
export ESPEAK_DATA_PATH="$(brew --prefix espeak-ng)/share/espeak-ng-data"
.venv/bin/python -m piper -m .venv/voices/nl_NL-ronnie-medium.onnx -f line.wav \
  -- "Goedemorgen, waarmee kan ik u helpen?"
ffmpeg -y -i line.wav -codec:a libmp3lame -qscale:a 3 "$(uuidgen).mp3"
```

## Rendering text with multiple speakers

Render each turn with its speaker's voice, put 0.45 s of silence between turns, and concatenate into
one MP3. The script reads `VOICE<TAB>TEXT` lines on stdin:

```bash
#!/usr/bin/env bash
# Usage: bash render.sh "$(uuidgen).mp3" < script.tsv
set -euo pipefail
export ESPEAK_DATA_PATH="$(brew --prefix espeak-ng)/share/espeak-ng-data"
VOICES=.venv/voices
OUT=${1:?usage: render.sh <uuid>.mp3 < script.tsv}

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

ffmpeg -nostdin -y -loglevel error -f lavfi -i anullsrc=r=22050:cl=mono -t 0.45 "$work/sil.wav"

list="$work/list.txt"
i=0
while IFS=$'\t' read -r voice text || [ -n "${voice:-}" ]; do
  [ -z "${voice:-}" ] && continue
  printf -v idx '%03d' "$i"
  .venv/bin/python -m piper -m "$VOICES/$voice.onnx" -f "$work/seg_$idx.wav" -- "$text"
  if [ "$i" -gt 0 ]; then echo "file '$work/sil.wav'" >> "$list"; fi
  echo "file '$work/seg_$idx.wav'" >> "$list"
  i=$((i+1))
done

ffmpeg -nostdin -y -loglevel error -f concat -safe 0 -i "$list" \
  -ar 22050 -ac 1 -codec:a libmp3lame -qscale:a 3 "$OUT"
echo "wrote $OUT ($i segments)"
```

Save the script as `render.sh`. Use a literal tab between each voice and its line in `script.tsv`.

```
nl_BE-nathalie-medium	Goedemorgen, ik kom mijn nieuwe paspoort ophalen.
nl_NL-ronnie-medium	Dat kan. Hebt u uw afspraakbevestiging bij u?
nl_BE-nathalie-medium	Ja, hier is de bevestiging.
```

Run `bash render.sh "$(uuidgen).mp3" < script.tsv`. For one speaker, use the same voice on every line.

## Conventions

- **One voice per speaker**; a male/female pair is clearest for two speakers.
- **0.45 s silence** between turns.
- **Mono, 22050 Hz, `libmp3lame -qscale:a 3`.**
- **File names are UUIDs:** `<uuid>.mp3`, matching the reference in the exam JSON.

## Check the recording

Listen at normal speed with the linked questions and options in front of you. Check each answer
clue, including any correction, against the saved MP3. If a word is unclear, change the wording
and check the options again. For example, `vijftien minuten` can support the answer `een kwartier`.
For a speaking prompt, copy the exact spoken words into `data-transcription`. Keep the script and
voice names with the working files.
