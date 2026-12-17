# ExamKlaar documentation

[Project overview](../README.md) · [Local setup](../README.md#quick-start) · [Contributing](../CONTRIBUTING.md) · [Security reports](../SECURITY.md)

## Run the app

- [Infrastructure](./infrastructure.md) covers configuration, database migrations, email, Netlify and Docker.
- [Exam assets](./exam-assets.md) explains how to match a ZIP to the exam data, check the files and verify a deployment.

## Author and grade exams

- [Exam JSON format](./exam-format.md) defines file paths, question fields, HTML, media references and practice scores.
- [A2 exam generation](./a2-exam-generation.md) covers the structure and examples for each component.
- [Grading models](../src/data/grading/README.md) links the three DUO PDFs to the tasks they assess.
- [Project skills](../README.md#project-skills) describe the exam generation and grading workflows.

## Generate media

Listening uses one [Dutch MP3](./dutch-text-to-speech.md) per fragment. Speaking Part 1 combines a
[portrait](./image-generation.md) and a spoken prompt into a [presenter video](./video-generation.md).
Parts 2 to 4 use [scene images](./image-generation.md). Reading, writing and KNM use no external media.

Review the final files against the questions [before packaging](./exam-assets.md#review-the-media).
The app loads published files and does no media generation during an exam.
