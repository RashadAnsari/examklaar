# Generating exam images from the scene text

[Documentation index](./README.md)

Turns Dutch scene text into realistic images with Codex's built-in `image_gen` tool, for the
speaking Part 2-4 scenes and the Part 1 presenter portraits.

## Building the prompt

Write every prompt in English, in two steps:

1. **Translate and fully expand** the scene into a complete prompt. Include the details a candidate
   needs to answer the question. Keep the main action visible at the size used in the exam.
2. **Append the fixed style suffix**, identical on every image, so the whole set looks consistent.

**Completeness checklist.** Every prompt must specify all of these:

- **Subject(s):** who, approximate age, clothing, expression or posture.
- **Action:** exactly what they are doing, with which object.
- **Objects:** every item the scene or question relies on, by name, with color or size when it
  matters. If a question will ask about a detail, that detail must be named in the prompt.
- **Setting:** the kind of place, indoor or outdoor, everyday Dutch context.
- **Background:** what is visible behind the subject; keep it plausible and uncluttered.
- **Composition:** camera distance and angle, and what is in frame (for example "seen from chest
  height", "head and shoulders", "whole person visible"). Underspecified framing is the most common
  failure: portrait-style prompts drift to tight, angled beauty-shot crops.

Realistic style suffix:

```
square 1:1 image, realistic photograph, natural lighting, candid everyday scene, shallow depth of
field, 35mm lens, photorealistic, high detail, no text, no watermark
```

For example, the Dutch scene _Een man scant een pak melk bij de zelfscankassa_ needs a
visible scanner and barcode. A man standing among groceries could be shopping or unpacking.

```
A man in his forties in a dark jacket holds a carton of milk at a supermarket self-checkout.
He aims a handheld scanner at the barcode on the side of the carton. Both hands, the scanner
and the barcode are clearly visible. A checkout screen and a basket of vegetables sit beside
him. Chest-height view with the man and checkout in frame. square 1:1 image, realistic photograph,
natural lighting, candid everyday scene, shallow depth of field, 35mm lens, photorealistic,
high detail, no text, no watermark
```

## Generating and saving

1. Call `image_gen` once per image with the full prompt. Distinct scenes need distinct calls; never
   use variants of one prompt to stand in for different scenes.
2. Check the result against the review list below. If it is wrong, call again with one targeted
   change to the prompt.
3. For a scene, save a square 1024 × 1024 JPEG. On macOS, set `SOURCE` to the generated image
   path and `DEST` to its full staging path, such as `exam-export/assets/speaking/a2/exam-1/<uuid>.jpg`.
   Inspect the framing before conversion. Keep presenter portraits as separate video inputs.

   ```bash
   mkdir -p "$(dirname "${DEST:?Set DEST to the target JPG path}")"
   sips -s format jpeg "${SOURCE:?Set SOURCE to the generated image path}" --out "$DEST"
   sips -g format -g pixelWidth -g pixelHeight "$DEST"
   ```

4. Look at the saved JPEG and write its `data-description` in English using at least 25 words.
   The grader sees this text. Include the action, visible people, objects and setting. If a
   person is holding laundry outside, describe that action. Whether the laundry is dry or what
   the person intends to do with it may be impossible to tell.

## Conventions

- **File names are UUIDs:** `<uuid>.jpg`, matching the reference in the exam JSON.
- **One fixed style suffix** on every prompt, so the exam looks like one set.
- **Keep the final prompts.** Report the prompt used for each UUID so a bad image can be
  regenerated.

## Review every image

- **People.** Check faces and hands, and that the person does the named action with the named
  object.
- **Counts and details.** Object counts, colors, and any detail a question asks about must match
  the prompt.
- **Text.** No stray signs, labels, or watermarks unless the scene needs them.
- **Two images.** The choices should be easy to distinguish at a glance. Daylight and darkness
  are clearer than two different sunsets.
- **Three images.** Review the sequence in order. Use the first panel as a reference when
  generating the others. Keep the same people, clothes and key objects visible across panels,
  and check that the named person performs each requested action.

Questions must also follow the renderability rule in
[a2-exam-generation.md](./a2-exam-generation.md).
