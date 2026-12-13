# Odia Learning Bridge — Class 6 starter

A free, static bilingual learning website. It uses HTML, CSS and vanilla JavaScript. There is no paid API, database, server, account system or build step.

## Folder structure

```text
odia-learning-bridge/
├── index.html
├── README.md
├── assets/
│   ├── app.js
│   └── styles.css
└── data/
    └── lessons.js
```

## Run locally

1. Extract the ZIP.
2. Open `index.html` in a modern browser.
3. For best results, use a local static server or the VS Code Live Server extension. No compilation is needed.

## Publish free with GitHub Pages

1. Sign in at https://github.com/ and create a new **public** repository named `odia-learning-bridge`.
2. Upload the contents of this folder to the repository root. `index.html` must be at the top level, not inside another nested folder.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose branch `main` and folder `/ (root)`, then click **Save**.
6. Wait for GitHub Pages to publish. Your site address will be:
   `https://YOUR-GITHUB-USERNAME.github.io/odia-learning-bridge/`

GitHub may take a few minutes to publish the first time.

## Add a lesson

Open `data/lessons.js`. Add another object inside the `window.LESSONS` array. Use this template:

```js
{
  id: "science-water-cycle",
  subject: "Science",
  title: "The Water Cycle",
  odiaTitle: "ଜଳଚକ୍ର",
  level: "Beginner",
  duration: "15 min",
  tags: ["water", "evaporation", "condensation"],
  concept_en: "Write the simple English explanation here.",
  concept_or: "ଏଠାରେ ସରଳ ଓଡ଼ିଆ ବ୍ୟାଖ୍ୟା ଲେଖ।",
  terms: [["Evaporation", "ବାଷ୍ପୀଭବନ"]],
  example_en: "Give a familiar real-life example.",
  example_or: "ପରିଚିତ ଦୈନନ୍ଦିନ ଉଦାହରଣ ଦିଅ।",
  activity_en: "Describe a safe activity.",
  activity_or: "ଏକ ସୁରକ୍ଷିତ କାର୍ଯ୍ୟକଳାପ ବର୍ଣ୍ଣନା କର।",
  exam_en: "Write revision points.",
  exam_or: "ପୁନରାବୃତ୍ତି ପାଇଁ ମୁଖ୍ୟ ବିନ୍ଦୁ ଲେଖ।",
  questions: [
    {
      q: "Sample question?",
      qo: "ନମୁନା ପ୍ରଶ୍ନ?",
      options: ["Option A", "Option B", "Option C"],
      answer: 1,
      why: "Explain why the answer is correct."
    }
  ]
}
```

Important:
- `id` must be unique.
- `subject` must exactly match one of: `Mathematics`, `Science`, `Social Science`, `English`, `Odia`.
- `answer` is zero-based: `0` means first option, `1` second, `2` third.
- Keep Odia text in Unicode. Use a Unicode Odia keyboard or paste verified Odia text.
- Test every answer and translation before publishing.

## Progress and privacy

Completed lessons are stored in browser Local Storage on the student's device. There is no login and no central student database. Clearing browser data may erase progress. Progress does not automatically sync between devices.

## Important content note

The included content is original starter material for foundational learning. It is not an official textbook reproduction or an official OAVS/CBSE resource. Confirm the current school textbook and academic-year syllabus before using the lessons as a complete chapter-by-chapter course. Have a subject teacher review translations, facts, activities and exam answers before distributing to students.

## External font

The stylesheet imports Google Fonts for DM Sans and Noto Sans Oriya. If the student is offline or the font service is unavailable, the browser uses its fallback fonts. The lesson text and app functionality do not depend on Google Fonts.
