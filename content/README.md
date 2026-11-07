# Author a curiosity lesson

Add a JSON file to `content/lessons` using [the schema](lesson.schema.json). Match the filename to its `id`. The content registry discovers lesson files when the app builds, so a new lesson is available at `/student/curiosity/<id>` without changing React code.

- Start with an open question and a prediction. Reveal the observation only after the learner chooses to see it.
- Give learners two or three paths that lead to the same takeaway. Keep each regular chunk to about 40 words. Include accurate simpler and deeper versions.
- Use a `reveal` interaction for something a learner can uncover or a `scale` interaction for an ordered series of observations. Label every state and give it a plain-language equivalent. The renderer draws a qualitative comparison, so label measured values in your text when that matters.
- Use short, optional tangents. Give each path, chunk, and tangent a unique ID so My Map can trace it.
- Add analogies keyed by interest label and a `default` analogy. `chooseAnalogy` in `lib/curiosity.ts` provides the current selection interface.
- Give each Try option its own explanatory response. For teach-back, use forgiving phrases and a hint for each idea. Feedback is a local phrase check and should be phrased as a suggestion.
- Link to primary or trustworthy sources. Keep the title and question helpful when read aloud.

Run `npm run validate:lessons` before building.
