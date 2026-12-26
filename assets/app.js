
(() => {
  "use strict";

  // ==================================================
  // 1. INITIAL DATA
  // ==================================================

  const D = window.LEARNING_DATA;
  const $ = id => document.getElementById(id);

  if (!D || !Array.isArray(D.subjects)) {
    console.error("LEARNING_DATA not found. Check data/lessons.js.");
    return;
  }

  let subject = null;
  let lesson = null;
  let lang = $("language")?.value || "both";

  const done = new Set(
    JSON.parse(localStorage.getItem("ursClass6Done") || "[]")
  );

  // ==================================================
  // 2. COMMON HELPERS
  // ==================================================

  const esc = value =>
    String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));

  const nl = value =>
    esc(value).replace(/\n/g, "<br>");

  function languageText(en, or) {
    if (lang === "en") return en || "";
    if (lang === "or") return or || "";

    return [
      en || "",
      or || ""
    ].filter(Boolean).join("\n\n");
  }

  function languageHTML(en, or) {
    return nl(languageText(en, or));
  }

  function makeSection(title, content) {
    if (!content) return "";

    return `
      <article class="callout">
        <h3>${esc(title)}</h3>
        ${content}
      </article>
    `;
  }

  // ==================================================
  // 3. SCIENCE DATA INTEGRATION
  // ==================================================

  function convertScienceChapter(ch) {
    const english = [
      ch.introduction?.en || "",
      ...(ch.concepts || []).map(c =>
        `${c.heading || ""}\n${c.en || ""}`
      )
    ].filter(Boolean).join("\n\n");

    const odia = [
      ch.introduction?.or || "",
      ...(ch.concepts || []).map(c =>
        `${c.headingOr || ""}\n${c.or || ""}`
      )
    ].filter(Boolean).join("\n\n");

    const firstQuiz = ch.mcqs?.[0] || {};

    return {
      title: ch.title,
      topic: "Science • Chapter " + ch.chapter,

      en: english,
      or: odia,

      example: (ch.workedExamples || []).map((x, i) =>
        `${i + 1}. ${x.question}\n${x.solution}`
      ).join("\n\n"),

      key: (ch.revisionPoints || []).join("\n"),

      question: firstQuiz.question || "What did you learn?",
      options: firstQuiz.options || [],
      answer: firstQuiz.answer ?? 0,
      why: firstQuiz.explanation || "",

      science: ch
    };
  }

  function addScienceSubject() {
    const scienceData = window.CLASS6_SCIENCE;

    if (!Array.isArray(scienceData) || !scienceData.length) {
      console.error("Science data not loaded. Check data/science.js.");
      return;
    }

    // Avoid duplicate Science subjects.
    const existing = D.subjects.find(s => s.id === "science");

    const chapters = scienceData.map(convertScienceChapter);

    if (existing) {
      existing.chapters = chapters;
      existing.description =
        "Detailed Science lessons, experiments and examination practice.";
      existing.icon = "🔬";
      return;
    }

    D.subjects.push({
      id: "science",
      name: "Science",
      odia: "ବିଜ୍ଞାନ",
      icon: "🔬",
      description:
        "Detailed Science lessons, experiments and examination practice.",
      chapters
    });

    console.log(
      "Science successfully integrated:",
      chapters.length,
      "chapter(s)"
    );
  }

  addScienceSubject();

  // ==================================================
  // 4. ALL LESSONS AND PROGRESS
  // ==================================================

  function allLessons() {
    return D.subjects.flatMap(s =>
      s.chapters.map((l, i) => ({
        subject: s,
        lesson: l,
        index: i,
        key: s.id + "-" + i
      }))
    );
  }

  function updateProgress() {
    const lessons = allLessons();
    const completed = lessons.filter(x => done.has(x.key)).length;

    $("progress").textContent =
      completed + " / " + lessons.length;

    $("bar").style.width =
      (lessons.length
        ? completed / lessons.length * 100
        : 0) + "%";

    $("caption").textContent = completed
      ? Math.round(completed / lessons.length * 100) +
        "% of lessons completed."
      : "Complete a lesson to begin.";
  }

  // ==================================================
  // 5. SUBJECT CARDS
  // ==================================================

  function renderSubjects(searchText = "") {
    const container = $("subjects");
    container.innerHTML = "";

    const query = searchText.toLowerCase();

    D.subjects
      .filter(s => {
        const text = [
          s.name,
          s.odia,
          s.description,
          ...s.chapters.map(c => c.title + " " + c.topic)
        ].join(" ").toLowerCase();

        return text.includes(query);
      })
      .forEach(s => {
        const button = document.createElement("button");

        button.className = "subject";

        button.innerHTML = `
          <i>${esc(s.icon)}</i>
          <b>${esc(s.name)} · ${esc(s.odia)}</b>
          <small>
            ${s.chapters.length} lessons<br>
            ${esc(s.description)}
          </small>
        `;

        button.onclick = () => openSubject(s.id);

        container.appendChild(button);
      });
  }

  // ==================================================
  // 6. OPEN SUBJECT
  // ==================================================

  function openSubject(id) {
    subject = D.subjects.find(s => s.id === id);

    if (!subject) return;

    $("reader").classList.add("hidden");
    $("lessons").classList.remove("hidden");

    $("subheading").textContent =
      subject.name.toUpperCase() + " • " + subject.odia;

    $("subname").textContent = subject.name + " lessons";
    $("subdesc").textContent = subject.description;

    renderLessonList();

    $("lessons").scrollIntoView({ behavior: "smooth" });
  }

  // ==================================================
  // 7. LESSON LIST
  // ==================================================

  function renderLessonList() {
    if (!subject) return;

    const container = $("lessonlist");
    container.innerHTML = "";

    subject.chapters.forEach((l, i) => {
      const button = document.createElement("button");
      const key = subject.id + "-" + i;

      button.className = "lesson";

      button.innerHTML = `
        <span class="num">${String(i + 1).padStart(2, "0")}</span>
        <span>
          <b>
            ${esc(l.title)}
            ${done.has(key) ? " ✓" : ""}
          </b>
          <small>${esc(l.topic || "")}</small>
        </span>
      `;

      button.onclick = () => openLesson(i);

      container.appendChild(button);
    });
  }

  // ==================================================
  // 8. SCIENCE: LEARNING OBJECTIVES
  // ==================================================

  function renderObjectives(ch) {
    const items = ch.learningObjectives || [];

    if (!items.length) return "";

    return makeSection(
      "🎯 Learning objectives / ଶିକ୍ଷଣ ଉଦ୍ଦେଶ୍ୟ",
      `<ul>${items.map(x => `<li>${nl(x)}</li>`).join("")}</ul>`
    );
  }

  // ==================================================
  // 9. SCIENCE: SCIENTIFIC METHOD
  // ==================================================

  function renderScientificMethod(ch) {
    const items = ch.scientificMethod || [];

    if (!items.length) return "";

    const html = items.map((x, i) => `
      <div class="concept">
        <b>${i + 1}. ${esc(x.step)}</b>
        <p>${languageHTML(x.meaning, x.meaningOr)}</p>
      </div>
    `).join("");

    return makeSection(
      "🔬 Scientific method / ବୈଜ୍ଞାନିକ ପଦ୍ଧତି",
      html
    );
  }

  // ==================================================
  // 10. SCIENCE: WORKED EXAMPLES
  // ==================================================

  function renderWorkedExamples(ch) {
    const items = ch.workedExamples || [];

    if (!items.length) return "";

    const html = items.map((x, i) => `
      <div class="concept">
        <h4>Example ${i + 1}</h4>
        <p><b>${languageHTML(x.question, x.questionOr)}</b></p>
        <p><b>Solution / ସମାଧାନ:</b></p>
        <p>${languageHTML(x.solution, x.solutionOr)}</p>
      </div>
    `).join("");

    return makeSection(
      "🧮 Worked examples / ସମାଧାନ ସହିତ ଉଦାହରଣ",
      html
    );
  }

  // ==================================================
  // 11. SCIENCE: ACTIVITIES
  // ==================================================

  function renderActivities(ch) {
    const items = ch.activities || [];

    if (!items.length) return "";

    const html = items.map((x, i) => {
      const procedures = lang === "en"
        ? x.procedure || []
        : lang === "or"
          ? x.procedureOr || []
          : (x.procedure || []).map((p, j) =>
              p + "\n" + (x.procedureOr?.[j] || "")
            );

      return `
        <div class="concept">
          <h4>${i + 1}. ${esc(languageText(x.title, x.titleOr))}</h4>

          <p>
            <b>Materials / ଆବଶ୍ୟକ ସାମଗ୍ରୀ:</b><br>
            ${languageHTML(x.materials, x.materialsOr)}
          </p>

          <p><b>Procedure / ପ୍ରକ୍ରିୟା:</b></p>

          <ol>
            ${procedures.map(p => `<li>${nl(p)}</li>`).join("")}
          </ol>

          <p>
            <b>Conclusion / ନିଷ୍କର୍ଷ:</b><br>
            ${languageHTML(x.conclusion, x.conclusionOr)}
          </p>
        </div>
      `;
    }).join("");

    return makeSection(
      "🧪 Practical activities / ପ୍ରାୟୋଗିକ କାର୍ଯ୍ୟକଳାପ",
      html
    );
  }

  // ==================================================
  // 12. SCIENCE: SHORT QUESTIONS
  // ==================================================

  function renderShortQuestions(ch) {
    const items = ch.shortQuestions || [];

    if (!items.length) return "";

    const html = items.map((x, i) => `
      <div class="concept">
        <p>
          <b>${i + 1}. ${languageHTML(x.q, x.qOr)}</b>
        </p>
        <p>
          <b>Answer / ଉତ୍ତର:</b><br>
          ${languageHTML(x.a, x.aOr)}
        </p>
      </div>
    `).join("");

    return makeSection(
      "✍️ Short-answer questions / ସଂକ୍ଷିପ୍ତ ପ୍ରଶ୍ନୋତ୍ତର",
      html
    );
  }

  // ==================================================
  // 13. SCIENCE: LONG QUESTIONS
  // ==================================================

  function renderLongQuestions(ch) {
    const items = ch.longQuestions || [];

    if (!items.length) return "";

    const html = items.map((x, i) => `
      <div class="concept">
        <p>
          <b>${i + 1}. ${languageHTML(x.q, x.qOr)}</b>
        </p>
        <p>
          <b>Answer / ଉତ୍ତର:</b><br>
          ${languageHTML(x.a, x.aOr)}
        </p>
      </div>
    `).join("");

    return makeSection(
      "📘 Long-answer questions / ବିସ୍ତୃତ ପ୍ରଶ୍ନୋତ୍ତର",
      html
    );
  }

  // ==================================================
  // 14. SCIENCE: INTERACTIVE MCQ PRACTICE
  // ==================================================

  function renderMCQs(ch) {
    const items = ch.mcqs || [];

    if (!items.length) return "";

    const html = items.map((x, i) => `
      <div class="concept science-mcq" data-mcq="${i}">
        <p><b>${i + 1}. ${esc(x.question)}</b></p>

        <div class="science-mcq-options">
          ${(x.options || []).map((option, j) => `
            <button
              type="button"
              class="science-option"
              data-question="${i}"
              data-answer="${j}"
            >
              ${String.fromCharCode(65 + j)}. ${esc(option)}
            </button>
          `).join("")}
        </div>

        <p class="science-mcq-feedback" aria-live="polite"></p>
      </div>
    `).join("");

    return makeSection(
      "📝 Chapter MCQ practice / ବହୁବିକଳ୍ପୀୟ ପ୍ରଶ୍ନ",
      html
    );
  }

  function attachMCQEvents(ch) {
    document.querySelectorAll(".science-option").forEach(button => {
      button.onclick = () => {
        const questionIndex = Number(button.dataset.question);
        const selected = Number(button.dataset.answer);
        const mcq = ch.mcqs[questionIndex];

        const parent = button.closest(".science-mcq");
        const feedback = parent.querySelector(".science-mcq-feedback");
        const buttons = parent.querySelectorAll(".science-option");

        buttons.forEach(b => {
          b.disabled = true;

          if (Number(b.dataset.answer) === Number(mcq.answer)) {
            b.classList.add("correct");
          }
        });

        if (selected === Number(mcq.answer)) {
          feedback.textContent =
            "Correct! / ସଠିକ୍ ଉତ୍ତର! " + mcq.explanation;
        } else {
          button.classList.add("wrong");

          feedback.textContent =
            "Incorrect. Correct answer: " +
            mcq.options[mcq.answer] +
            ". " + mcq.explanation;
        }
      };
    });
  }

  // ==================================================
  // 15. SCIENCE: REVISION
  // ==================================================

  function renderRevision(ch) {
    const items = ch.revisionPoints || [];

    if (!items.length) return "";

    return makeSection(
      "📌 Important revision points / ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ପୁନରାବୃତ୍ତି",
      `<ul>${items.map(x => `<li>${nl(x)}</li>`).join("")}</ul>`
    );
  }

  // ==================================================
  // 16. SCIENCE: VOCABULARY
  // ==================================================

  function renderVocabulary(ch) {
    const items = ch.vocabulary || [];

    if (!items.length) return "";

    const html = `
      <ul>
        ${items.map(x => `
          <li>
            <b>${esc(x.en || "")}</b>
            — ${esc(x.or || "")}
          </li>
        `).join("")}
      </ul>
    `;

    return makeSection(
      "📖 Science vocabulary / ବିଜ୍ଞାନ ଶବ୍ଦାବଳୀ",
      html
    );
  }

  // ==================================================
  // 17. COMPLETE SCIENCE READER
  // ==================================================

  function renderScienceContent(ch) {
    if (!ch) return "";

    return [
      renderObjectives(ch),
      renderScientificMethod(ch),
      renderWorkedExamples(ch),
      renderActivities(ch),
      renderShortQuestions(ch),
      renderLongQuestions(ch),
      renderMCQs(ch),
      renderRevision(ch),
      renderVocabulary(ch)
    ].join("");
  }

  // ==================================================
  // 18. OPEN LESSON
  // ==================================================

  function openLesson(index) {
    lesson = subject.chapters[index];

    $("lessons").classList.add("hidden");
    $("reader").classList.remove("hidden");

    $("topic").textContent =
      "LESSON " + (index + 1) + " • " + lesson.topic;

    $("title").textContent = lesson.title;

    const en = `
      <article class="concept">
        <h3>English explanation</h3>
        <p>${nl(lesson.en)}</p>
      </article>
    `;

    const od = `
      <article class="concept odia">
        <h3>ଓଡ଼ିଆରେ ବୁଝନ୍ତୁ</h3>
        <p>${nl(lesson.or)}</p>
      </article>
    `;

    $("explanations").innerHTML =
      lang === "en" ? en :
      lang === "or" ? od :
      en + od;

    $("example").textContent = lesson.example || "";
    $("key").textContent = lesson.key || "";

    // Quick check for all subjects.
    $("question").textContent = lesson.question || "";

    $("feedback").textContent = "";
    $("options").innerHTML = "";

    (lesson.options || []).forEach((option, i) => {
      const button = document.createElement("button");

      button.textContent =
        String.fromCharCode(65 + i) + ". " + option;

      button.onclick = () => {
        [...$("options").children].forEach(b => {
          b.disabled = true;
        });

        if (i === lesson.answer) {
          button.classList.add("correct");
        } else {
          button.classList.add("wrong");

          $("options").children[
            lesson.answer
          ]?.classList.add("correct");
        }

        $("feedback").textContent =
          (i === lesson.answer ? "Correct! " : "Try again. ") +
          (lesson.why || "");
      };

      $("options").appendChild(button);
    });

    // Extended Science reader.
    let extra = $("scienceExtra");

    if (!extra) {
      extra = document.createElement("div");
      extra.id = "scienceExtra";

      $("reader").insertBefore(extra, $("complete"));
    }

    extra.innerHTML = renderScienceContent(lesson.science);

    if (lesson.science) {
      attachMCQEvents(lesson.science);
    }

    const key = subject.id + "-" + index;

    $("complete").textContent = done.has(key)
      ? "Lesson completed ✓"
      : "Mark lesson complete ✓";

    $("complete").classList.toggle("done", done.has(key));

    $("reader").scrollIntoView({ behavior: "smooth" });
  }

  // ==================================================
  // 19. LANGUAGE SWITCH
  // ==================================================

  $("language").onchange = event => {
    lang = event.target.value;

    if (subject && lesson) {
      openLesson(subject.chapters.indexOf(lesson));
    }
  };

  // ==================================================
  // 20. SEARCH
  // ==================================================

  $("search").oninput = event => {
    $("lessons").classList.add("hidden");
    $("reader").classList.add("hidden");

    renderSubjects(event.target.value);
  };

  $("all").onclick = () => {
    $("search").value = "";

    renderSubjects();

    $("lessons").classList.add("hidden");
    $("reader").classList.add("hidden");
  };

  // ==================================================
  // 21. NAVIGATION
  // ==================================================

  $("close").onclick = () => {
    $("lessons").classList.add("hidden");
  };

  $("back").onclick = () => {
    $("reader").classList.add("hidden");
    $("lessons").classList.remove("hidden");

    renderLessonList();
  };

  // ==================================================
  // 22. MARK LESSON COMPLETE
  // ==================================================

  $("complete").onclick = () => {
    if (!subject || !lesson) return;

    const index = subject.chapters.indexOf(lesson);
    const key = subject.id + "-" + index;

    done.add(key);

    localStorage.setItem(
      "ursClass6Done",
      JSON.stringify([...done])
    );

    $("complete").textContent = "Lesson completed ✓";
    $("complete").classList.add("done");

    updateProgress();
    renderLessonList();
  };

  // ==================================================
  // 23. INITIALIZE WEBSITE
  // ==================================================

  renderSubjects();
  updateProgress();

  console.log("URS Adarsh Learning Bridge initialized.");
  console.log("Total subjects:", D.subjects.length);
  console.log(
    "Science chapters:",
    D.subjects.find(s => s.id === "science")?.chapters.length || 0
  );

})();
