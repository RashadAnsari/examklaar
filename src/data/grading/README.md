# Grading models

The [grader](../../lib/exam/grader.ts) uses `rubricFor` to select one of three A2 assessment
models. A writing question uses the form model only when `"form": true`. Speaking scores use
the candidate's transcript, so pronunciation and fluency are estimates.

The [DUO source page](https://duo.nl/zakelijk/inburgering-ketenpartners/wet-inburgering-2021/examens-wi2021/examen-doen-wi2021.jsp#beoordelingsmodellen-en-eindtermen)
lists the original PDFs. The files below match those downloads.

| File                                                                                                                                                   | Used for                                  | Max points |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- | ---------- |
| [duo-beoordelingsmodel-schrijven-a2-vrij-schrijven-en-correspondentie.pdf](./duo-beoordelingsmodel-schrijven-a2-vrij-schrijven-en-correspondentie.pdf) | Writing: messages, letters and open texts | 10         |
| [duo-beoordelingsmodel-schrijven-a2-formulier.pdf](./duo-beoordelingsmodel-schrijven-a2-formulier.pdf)                                                 | Writing: the form task (`"form": true`)   | 7          |
| [duo-beoordelingsmodel-spreken-a2.pdf](./duo-beoordelingsmodel-spreken-a2.pdf)                                                                         | Speaking, every answer                    | 12         |

## Updating the rubrics

Compare the source PDFs with the local copies before changing a rubric. Keep the assessment,
scoring and correction text identical in the grader and the
[standalone grading skill](../../../.agents/skills/grade-a2-exam/SKILL.md).
[Grader tests](../../lib/exam/grader.test.ts) check that text, the form flag and media annotations.
Run `make local` after edits.

Practice pass marks are separate from the rubric. See [scoring](../../../docs/exam-format.md#per-skill-conventions).

## Not used

`beoordelingsmodel_schrijven_a2-b1.pdf` and `beoordelingsmodel_spreken_a2-b1.pdf` are the
_Driepunts-beoordelingsmodel MVT_ (moderne vreemde talen): the model Dutch schools use to grade
foreign-language exams, not the inburgeringsexamen. It differs from DUO's models: every aspect is
scored 0 to 2, and the speaking model fails a candidate for speaking Dutch. The grader does not
follow it.
