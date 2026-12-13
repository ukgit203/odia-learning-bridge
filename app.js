(() => {
  const lessons = window.LESSONS || [];
  const subjects = [
    {name:"Mathematics",odia:"ଗଣିତ",icon:"➗",color:"#e9f3ff",desc:"Numbers, shapes and problem solving"},
    {name:"Science",odia:"ବିଜ୍ଞାନ",icon:"🔬",color:"#e9f8ef",desc:"Explore the world around you"},
    {name:"Social Science",odia:"ସାମାଜିକ ବିଜ୍ଞାନ",icon:"🌏",color:"#fff4e5",desc:"People, places and society"},
    {name:"English",odia:"ଇଂରାଜୀ",icon:"🔤",color:"#f2edff",desc:"Language, reading and grammar"},
    {name:"Odia",odia:"ଓଡ଼ିଆ",icon:"ଓ",color:"#fff0f0",desc:"ଭାଷା, ପଠନ ଓ ଲେଖନ"}
  ];
  const $ = id => document.getElementById(id);
  const storageKey = "olb-class6-completed-v1";
  let completed = loadCompleted();
  let currentSubject = null;

  function loadCompleted(){ try{return JSON.parse(localStorage.getItem(storageKey)||"[]")}catch(e){return []} }
  function saveCompleted(){ localStorage.setItem(storageKey,JSON.stringify(completed)); renderProgress(); }
  function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

  function renderSubjects(){
    $("subjectGrid").innerHTML = subjects.map(s=>{
      const count=lessons.filter(l=>l.subject===s.name).length;
      return `<button class="subject-card" data-subject="${esc(s.name)}" style="background:linear-gradient(145deg,${s.color},#fff)">
        <span class="subject-icon">${s.icon}</span><strong>${esc(s.name)}</strong><small>${esc(s.odia)}</small>
        <span class="unit-count">${count} learning units →</span></button>`;
    }).join("");
    $("lessonCount").textContent=lessons.length;
    document.querySelectorAll("[data-subject]").forEach(b=>b.addEventListener("click",()=>showSubject(b.dataset.subject)));
  }
  function showSubject(name){
    currentSubject=name;
    $("subjectGrid").hidden=true;$("searchResults").hidden=true;$("lessonArea").hidden=false;
    const sub=subjects.find(s=>s.name===name);
    $("subjectLabel").textContent=`${sub.icon} ${name} · ${sub.odia}`;
    const items=lessons.filter(l=>l.subject===name);
    $("lessonList").innerHTML=items.length?items.map(l=>lessonCard(l)).join(""):`<div class="empty-state">Lessons for this subject are being prepared. New units can be added in data/lessons.js.</div>`;
    bindLessonCards();
  }
  function lessonCard(l){
    return `<button class="lesson-item" data-lesson="${esc(l.id)}"><span><strong>${esc(l.title)}</strong><small class="odia">${esc(l.odiaTitle)} · ${esc(l.duration)}</small><small>${esc(l.level)} ${completed.includes(l.id)?" · ✓ Completed":""}</small></span><span class="lesson-arrow">→</span></button>`;
  }
  function bindLessonCards(){document.querySelectorAll("[data-lesson]").forEach(b=>b.addEventListener("click",()=>openLesson(b.dataset.lesson)));}
  function renderSearch(){
    const q=$("searchInput").value.trim().toLowerCase();
    if(!q){$("searchResults").hidden=true;if(currentSubject===null)$("subjectGrid").hidden=false;return;}
    $("lessonArea").hidden=true;$("subjectGrid").hidden=true;$("searchResults").hidden=false;
    const found=lessons.filter(l=>[l.title,l.odiaTitle,l.subject,...l.tags].join(" ").toLowerCase().includes(q));
    $("searchResults").innerHTML=`<h3>Search results (${found.length})</h3>`+(found.length?`<div class="lesson-list">${found.map(lessonCard).join("")}</div>`:`<div class="empty-state">No matching lessons. Try a subject or a different keyword.</div>`);
    bindLessonCards();
  }
  function bilingualBlock(title,en,or){
    return `<section class="learning-block"><h3>${esc(title)}</h3><div class="bilingual"><div class="language-panel"><span class="language-label">English</span><p>${esc(en)}</p></div><div class="language-panel"><span class="language-label">ଓଡ଼ିଆ</span><p class="odia">${esc(or)}</p></div></div></section>`;
  }
  function openLesson(id){
    const l=lessons.find(x=>x.id===id);if(!l)return;
    $("dialogSubject").textContent=l.subject;
    const terms=l.terms.map(t=>`<tr><td><b>${esc(t[0])}</b></td><td class="odia">${esc(t[1])}</td></tr>`).join("");
    const questions=l.questions.map((q,i)=>`<div class="quiz-question" data-question="${i}"><h4>${i+1}. ${esc(q.q)}<br><span class="odia">${esc(q.qo)}</span></h4>${q.options.map((o,j)=>`<label class="quiz-option"><input type="radio" name="q${i}" value="${j}"> ${esc(o)}</label>`).join("")}<div class="quiz-feedback" id="feedback${i}" aria-live="polite"></div></div>`).join("");
    $("dialogContent").innerHTML=`
      <p class="eyebrow">${esc(l.subject.toUpperCase())} · ${esc(l.duration)} · ${esc(l.level.toUpperCase())}</p>
      <h2>${esc(l.title)}</h2><p class="lesson-subtitle odia">${esc(l.odiaTitle)}</p>
      ${bilingualBlock("1. Understand the concept · ଧାରଣା ବୁଝ",l.concept_en,l.concept_or)}
      <section class="learning-block"><h3>2. Important words · ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ଶବ୍ଦ</h3><div style="padding:14px 16px"><table style="width:100%;border-collapse:collapse;font-size:13px"><tbody>${terms}</tbody></table></div></section>
      ${bilingualBlock("3. Real-life example · ଦୈନନ୍ଦିନ ଉଦାହରଣ",l.example_en,l.example_or)}
      ${bilingualBlock("4. Try it yourself · ନିଜେ କର",l.activity_en,l.activity_or)}
      ${bilingualBlock("5. Exam revision · ପରୀକ୍ଷା ପାଇଁ ମନେ ରଖ",l.exam_en,l.exam_or)}
      <section class="learning-block"><h3>6. Check your understanding · ନିଜ ଜ୍ଞାନ ଯାଞ୍ଚ କର</h3><div style="padding:5px 16px 18px">${questions}<button id="checkQuiz" class="quiz-submit">Check answers · ଉତ୍ତର ଯାଞ୍ଚ କର</button><p id="quizScore" class="quiz-feedback" aria-live="polite"></p></div></section>
      <button id="completeLesson" class="complete-button ${completed.includes(id)?"done":""}">${completed.includes(id)?"✓ Completed · ପଢ଼ା ସମ୍ପୂର୍ଣ୍ଣ":"Mark lesson complete · ପାଠ ସମ୍ପୂର୍ଣ୍ଣ କର"}</button>
    `;
    $("lessonDialog").showModal();
    $("checkQuiz").addEventListener("click",()=>checkQuiz(l));
    $("completeLesson").addEventListener("click",()=>{
      if(!completed.includes(id))completed.push(id);saveCompleted();
      $("completeLesson").textContent="✓ Completed · ପଢ଼ା ସମ୍ପୂର୍ଣ୍ଣ";$("completeLesson").classList.add("done");
      if(currentSubject)showSubject(currentSubject);
    });
  }
  function checkQuiz(l){
    let score=0,answered=0;
    l.questions.forEach((q,i)=>{
      const selected=document.querySelector(`input[name="q${i}"]:checked`);
      const box=$(`feedback${i}`);
      if(!selected){box.textContent="Choose an answer · ଗୋଟିଏ ଉତ୍ତର ବାଛ";box.style.color="#a16207";return;}
      answered++;const correct=Number(selected.value)===q.answer;if(correct)score++;
      box.textContent=(correct?"Correct! ":"Not quite. ")+q.why;box.style.color=correct?"#166534":"#b45309";
    });
    $("quizScore").textContent=`Score: ${score}/${l.questions.length} · Answered: ${answered}/${l.questions.length}`;
  }
  function renderProgress(){
    $("completedCount").textContent=completed.length;
    const pct=lessons.length?Math.min(100,Math.round(completed.length/lessons.length*100)):0;
    $("progressBar").style.width=pct+"%";
    $("progressText").textContent=pct?`${pct}% of the available starter lessons completed.`:"Start your first lesson today.";
  }
  $("backToSubjects").addEventListener("click",()=>{$("lessonArea").hidden=true;$("subjectGrid").hidden=false;currentSubject=null;});
  $("searchInput").addEventListener("input",renderSearch);
  $("closeDialog").addEventListener("click",()=>$("lessonDialog").close());
  $("lessonDialog").addEventListener("click",e=>{if(e.target===$("lessonDialog"))$("lessonDialog").close();});
  $("menuToggle").addEventListener("click",()=>{const nav=$("mainNav");nav.classList.toggle("open");$("menuToggle").setAttribute("aria-expanded",nav.classList.contains("open")?"true":"false");});
  document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>$("mainNav").classList.remove("open")));
  renderSubjects();renderProgress();
})();