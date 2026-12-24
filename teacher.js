(() => {
  'use strict';
  const papers=window.VEETeacherPapers;
  if(!Array.isArray(papers)||papers.length!==65)return;
  const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const file='https://drive.google.com/file/d/1hH6pfAK-vJ3qjc51iom30wtHNjcGbl_o';
  let unit=1,playback=0,held=[];
  const full=q=>q.english.replace(/[a-z]*_{2,}[a-z]*(?:\s*\([a-z]+\))?/i,q.answerWord).replace(/\bofit\b/g,'of it').replace(/\bofliving\b/g,'of living');
  const title=u=>`Level ${u.level} · Unit ${u.unitNumber}（全書 ${u.id}）`;
  const speechButton=(en,label)=>`<button type="button" class="teacher-speech exam-no-print" data-teacher-speak="${esc(en)}">▶ ${esc(label)}</button>`;
  function stop(){playback++;held=[];if('speechSynthesis' in window)speechSynthesis.cancel();if($('teacherSpeechStatus'))$('teacherSpeechStatus').textContent='已停止朗讀';}
  function speak(lines){
    stop();if(!('speechSynthesis' in window)){$('teacherSpeechStatus').textContent='此瀏覽器不支援語音朗讀';return;}
    const generation=playback;let index=0;const rate=Number($('teacherRate').value);
    function next(){
      if(generation!==playback)return;
      if(index>=lines.length){$('teacherSpeechStatus').textContent='英文朗讀完成';held=[];return;}
      const text=lines[index++],utterance=new SpeechSynthesisUtterance(text);held.push(utterance);utterance.lang='en-US';utterance.rate=rate;
      const voices=speechSynthesis.getVoices();const voice=voices.find(v=>v.lang==='en-US')||voices.find(v=>v.lang.startsWith('en'));if(voice)utterance.voice=voice;
      $('teacherSpeechStatus').textContent=`準備朗讀 ${index} / ${lines.length}`;
      utterance.onstart=()=>{if(generation===playback)$('teacherSpeechStatus').textContent=`朗讀中 ${index} / ${lines.length}`;};
      utterance.onend=next;utterance.onerror=e=>{if(generation===playback)$('teacherSpeechStatus').textContent=`朗讀未完成（${e.error}），請再按播放`;};speechSynthesis.speak(utterance);
    }next();
  }
  function downloadAll(){
    const text=['VEE101T 原始教用考卷・65單元雙語對照','來源：原始130頁教用PDF；原題順序、選項及答案均依原卷。中文為輔助翻譯。',...papers.flatMap(u=>[title(u),...u.questions.map(q=>[`${q.number}. ${q.english}`,`中文：${q.chinese}`,...q.options.map(o=>`(${o.letter}) ${o.english}：${o.chinese}`),`教用答案：${q.answer} ${q.kind==='spelling'?'':q.answerWord}`,`完整句：${full(q)}`,`原卷第 ${q.page} 頁`].join('\n'))])].join('\n\n');
    const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='VEE101T-65單元教用原卷-雙語對照.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function renderQuestions(){
    stop();const u=papers[unit-1];$('originalPdfUnit').value=String(unit);$('teacherUnitHeading').textContent=title(u);$('originalPdfPages').textContent=`原卷第 ${u.pages[0]}–${u.pages[1]} 頁 · 本單元 25 題 · 全書 1,625 題`;
    $('teacherPrev').disabled=unit===1;$('teacherNext').disabled=unit===65;
    $('teacherQuestions').innerHTML=u.questions.map(q=>`${[1,16,21].includes(q.number)?`<h3 class="teacher-section">${q.number===1?'I. 配合題 Matching':q.number===16?'II. 選擇題 Multiple Choice':'III. 拼字題 Spelling'} · 每題 4 分</h3>`:''}<article class="teacher-question" data-question="${q.number}"><div class="teacher-qheading"><strong>第 ${q.number} 題</strong><small>原卷第 ${q.page} 頁</small></div><p class="teacher-en" lang="en">${esc(q.english)}</p><div class="teacher-actions">${speechButton(q.english.replace(/[a-z]*_{2,}[a-z]*/ig,' blank '),'朗讀原題')}${speechButton(full(q),'朗讀完整句')}</div><p class="teacher-zh" lang="zh-Hant"><strong>中文：</strong>${esc(q.chinese)}</p>${q.options.length?`<div class="teacher-options">${q.options.map(o=>`<div class="teacher-option"><span><strong>(${o.letter}) ${esc(o.english)}</strong><br>${esc(o.chinese)}</span>${speechButton(o.english,`選項 ${o.letter}`)}</div>`).join('')}</div>`:''}<div class="teacher-answer"><strong>教用答案：</strong>${q.kind==='spelling'?esc(q.answer):`(${esc(q.answer)}) ${esc(q.answerWord)}`}</div><details><summary>完整原句與解析</summary><p lang="en">${esc(full(q))}</p><p>依教用原卷答案，將 <strong>${esc(q.answerWord)}</strong> 填回第 ${q.number} 題。${esc(q.chinese)}</p></details></article>`).join('');
  }
  function open(id=1){
    unit=Math.max(1,Math.min(65,Number(id)||1));const target=$('originalPdfView');
    for(const id of ['wordView','exampleView','lookupResults','examView','originalPaperView'])$(id).hidden=true;
    const directory=$('unitDirectory');if(directory)directory.closest('section').hidden=true;target.hidden=false;
    if(!$('teacherQuestions')){
      target.innerHTML=`<div class="exam-panel teacher-panel"><div class="exam-heading"><h2>原始教用考卷 · 雙語與英文朗讀</h2><a href="${file}/view" target="_blank" rel="noopener">開啟／列印原 PDF ↗</a></div><p class="exam-muted">以 VEE101T.pdf 教用卷為準。左側保留全部 130 頁原貌，右側逐題呈現原題、原選項、教用答案、中文翻譯與英文朗讀。65 單元共 1,625 題；中文為輔助翻譯，原文與答案以原卷為準。</p><div class="teacher-toolbar exam-no-print"><label>原教用卷單元<select id="originalPdfUnit">${papers.map(u=>`<option value="${u.id}">${title(u)}</option>`).join('')}</select></label><div class="teacher-actions"><button type="button" id="teacherPrev">上一單元</button><button type="button" id="teacherNext">下一單元</button><button type="button" id="teacherDownload">下載全書雙語</button></div><label>英文語速<select id="teacherRate"><option value="0.7">慢速</option><option value="0.85" selected>適中</option><option value="1">正常</option></select></label><div class="teacher-actions"><button type="button" id="teacherReadUnit">▶ 朗讀本單元完整句</button><button type="button" id="teacherStop">停止朗讀</button></div></div><p id="originalPdfPages" role="status"></p><p id="teacherSpeechStatus" role="status" aria-live="polite" class="exam-no-print"></p><div class="teacher-layout"><div class="teacher-pdf"><p class="exam-muted">原 PDF 保留原有 Drive 存取權限。請在檢視器頁碼欄輸入上方原卷頁碼；若無法預覽，請用上方連結開啟。</p><iframe id="originalPdfFrame" title="VEE101T原始教用PDF，130頁" src="${file}/preview" allow="fullscreen" allowfullscreen></iframe></div><section class="teacher-bilingual" aria-label="教用原卷逐題雙語"><h2 id="teacherUnitHeading"></h2><div id="teacherQuestions"></div></section></div></div>`;
      $('originalPdfUnit').onchange=e=>{unit=Number(e.target.value);renderQuestions();};$('teacherPrev').onclick=()=>{unit--;renderQuestions();};$('teacherNext').onclick=()=>{unit++;renderQuestions();};$('teacherDownload').onclick=downloadAll;$('teacherStop').onclick=stop;
      $('teacherReadUnit').onclick=()=>speak(papers[unit-1].questions.map(q=>`Question ${q.number}. ${full(q)}`));
      target.addEventListener('click',e=>{const b=e.target.closest('[data-teacher-speak]');if(b)speak([b.dataset.teacherSpeak]);});
    }renderQuestions();document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('active',b.id==='tabOriginalPdf'));
  }
  $('tabOriginalPdf').textContent='教用原卷・雙語朗讀';$('tabOriginalPaper').textContent='教用卷中英對照';
  $('tabOriginalPdf').onclick=null;$('tabOriginalPaper').onclick=null;
  const quizKey = 'vee101t-instant-quiz-v1';
  const normalize = value => value.normalize('NFKC').trim().toLowerCase();
  function readStorage(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; }
    catch { return fallback; }
  }
  const attemptPrefix='vee101t-teacher-run-v2:';
  const attemptKey=(uid,id)=>attemptPrefix+encodeURIComponent(uid)+':'+id;
  const currentUid=()=>window.LifeOSGrades?.getProfile()?.uid||null;
  function getRun(uid,id){const x=readStorage(attemptKey(uid,id),null);return x?.uid===uid&&x.unit===id&&typeof x.id==='string'&&x.answers?x:null}
  function writeRun(x){try{localStorage.setItem(attemptKey(x.uid,x.unit),JSON.stringify(x));return true}catch{return false}}
  function localPoints(uid){let n=0;try{const prefix=attemptPrefix+encodeURIComponent(uid)+':';for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(prefix)){const x=readStorage(k,null);if(x?.uid===uid)n+=(x.pastPoints||0)+Object.values(x.answers||{}).filter(a=>a.correct).length*4}}}catch{}return n}
  let currentUnit=1,onGradeUpdate=null;
  function openQuiz(id) {
    const selected = papers[Number(id)-1] || papers[0];currentUnit=selected.id;
    const view = $('examView');
    stop();
    for (const name of ['originalPdfView','originalPaperView','wordView','exampleView','lookupResults']) $(name).hidden = true;
    $('unitDirectory')?.closest('section').setAttribute('hidden','');
    view.hidden = false;
    document.querySelectorAll('.tabs button').forEach(button => button.classList.toggle('active', button.id === 'tabExam'));
    const uid=currentUid();
    if(!uid){view.innerHTML='<div class="exam-panel"><h2>教用原卷測驗</h2><p>請先確認已綁定身分，再開始正式作答。</p><button id="instantBind">確認學生身分</button></div>';$('instantBind').onclick=()=>{if(window.LifeOSGrades?.require())openQuiz(selected.id)};return}
    let run=getRun(uid,selected.id);
    if(!run){run={uid,unit:selected.id,id:crypto.randomUUID(),answers:{},pastPoints:0,startedAt:new Date().toISOString()};if(!writeRun(run)){view.innerHTML='<p>瀏覽器無法保存測驗進度，請允許本機儲存後再作答。</p>';return}}
    const lgId=run.id,answers=run.answers;
    const sameRun=()=>currentUid()===uid&&getRun(uid,selected.id)?.id===lgId;
    view.innerHTML = `<div class="exam-panel"><h2>教用原卷測驗 · ${title(selected)}</h2>
      <label>測驗單元<select id="instantUnit">${papers.map(p => `<option value="${p.id}" ${p.id===selected.id?'selected':''}>${title(p)}</option>`).join('')}</select></label>
      <p>每次依原卷順序作答 25 題，包含 15 題配合題、5 題選擇題、5 題拼字題。每題 4 分。</p>
      <div class="instant-score" id="instantScore" role="status"></div>
      <p id="instantStorage" role="status"></p><button type="button" id="instantRetry" hidden>重試提交</button><button type="button" id="instantRestart" hidden>再做一次完整考卷</button>
      <details><summary>舊版未上傳成績如何處理</summary><p>舊版本機紀錄未保存身分、首次作答時間或交卷查核碼，不能直接當作正式成績補傳。請保留原手機紀錄與截圖，請老師私下核對舊紀錄；勿為補傳而重做考卷。</p><button type="button" id="instantLegacy">查看本單元舊版紀錄（未驗證）</button><p id="instantLegacyResult"></p></details>
      ${selected.questions.map(q => `<form class="teacher-question" data-number="${q.number}">
        ${[1,16,21].includes(q.number)?`<h3>${{1:'I. 配合題',16:'II. 選擇題',21:'III. 拼字題'}[q.number]}</h3>`:''}
        <p lang="en"><strong>${q.number}.</strong> ${esc(q.english)}</p>${VeeSpeech.button(q.english,"朗讀題目")}
        ${q.options.length ? `<fieldset><legend>選擇答案</legend>${q.options.map(o => `<div class="vee-option"><label class="instant-choice"><input type="radio" name="answer" value="${o.letter}" required> (${o.letter}) ${esc(o.english)}</label>${VeeSpeech.button(o.english,"朗讀 "+o.letter)}</div>`).join('')}</fieldset>` : '<label>輸入完整英文單字<input name="answer" required autocomplete="off" autocapitalize="none" spellcheck="false"></label>'}
        <button type="submit">確認答案</button><div class="instant-feedback" role="status"></div></form>`).join('')}</div>`;
    function updateScore(submit=false) {
      const complete=selected.questions.every(q=>Object.hasOwn(answers,q.number)),results=selected.questions.map(q=>answers[q.number]).filter(Boolean),correct=results.filter(a=>a.correct).length;
      $('instantScore').setAttribute('data-lg-score','');
      $('instantScore').textContent = `已作答 ${results.length} / 25 題 · 本次 ${correct*4} / 100 分 · 此身分本機累積 ${localPoints(uid)} 分`;
      const grade=window.LifeOSGrades;
      if(complete&&sameRun()&&submit&&grade?.submissionState(lgId)!=='confirmed'){
        grade?.record({id:lgId,unit:'教用原卷 '+title(selected),correct,total:25,points:correct*4,maxPoints:100,selfAssessed:false});
      }
      const state=complete?grade?.submissionState(lgId):'incomplete';
      $('instantStorage').textContent=state==='confirmed'?'雲端已確認收件，請至有日期的累積成績查看查核碼。':state==='pending'?'本卷25題已完成；待傳紀錄已保存。本機完成不代表雲端收到，連網後可重試。':complete?'本卷已完成但尚未確認待傳，請按重試提交。':'作答進度已保存，本卷未完成不計入正式成績。';
      if(state==='pending'&&grade?.attemptNote(lgId))$('instantStorage').textContent=grade.attemptNote(lgId);
      $('instantRestart').hidden=!complete||!['confirmed','pending'].includes(state);
      $('instantRetry').hidden=!complete||state==='confirmed';
    }
    function showResult(form, question, result) {
      const correctAnswer = question.options.length ? `(${question.answer}) ${question.answerWord}` : question.answerWord;
      form.querySelector('.instant-feedback').innerHTML = `<p><strong>${result.correct?'答對｜本題得分 4／4 分':'答錯｜本題得分 0／4 分'}</strong> · 你的答案 ${esc(result.value)} · 正確答案 ${esc(correctAnswer)}</p><p lang="en">${esc(full(question))}</p>${VeeSpeech.button(full(question),"朗讀完整解答")} ${VeeSpeech.button(question.answerWord,"朗讀答案單字")}<p><strong>解析：</strong>${esc(question.chinese)}</p>`;
      form.querySelectorAll('input, button[type=submit]').forEach(control => { control.disabled = true; });
    }
    for (const form of view.querySelectorAll('form[data-number]')) {
      const question = selected.questions[Number(form.dataset.number)-1];
      if (answers[question.number]) showResult(form, question, answers[question.number]);
      form.onsubmit = event => {
        event.preventDefault();
        if(!window.LifeOSGrades?.require()||!sameRun())return;
        const latest=getRun(uid,selected.id);
        if(!latest||latest.id!==lgId)return;
        if (latest.answers[question.number]) {openQuiz(selected.id);return;}
        const value = String(new FormData(form).get('answer') || '').trim();
        if (!value) return;
        const result = {value, correct: normalize(value) === normalize(question.answer)};
        latest.answers[question.number]=result;
        if(selected.questions.every(q=>Object.hasOwn(latest.answers,q.number)))latest.completedAt=new Date().toISOString();
        if(!writeRun(latest)){$('instantStorage').textContent='無法儲存本題，請確認瀏覽器空間後重新提交本題。';return}
        Object.assign(answers,latest.answers);
        showResult(form, question, result);
        updateScore(true);
      };
      if(question.options.length) form.onchange=event=>{if(event.target.matches('input[type=radio]')&&!event.target.disabled)form.requestSubmit();};
    }
    $('instantRestart').onclick = () => {
      if(!sameRun())return;const latest=getRun(uid,selected.id);const state=window.LifeOSGrades?.submissionState(lgId);
      if(!['confirmed','pending'].includes(state)||!selected.questions.every(q=>Object.hasOwn(latest.answers,q.number)))return;
      const next={uid,unit:selected.id,id:crypto.randomUUID(),answers:{},pastPoints:(latest.pastPoints||0)+Object.values(latest.answers).filter(a=>a.correct).length*4,startedAt:new Date().toISOString()};
      if(!writeRun(next))return;
      openQuiz(selected.id);view.scrollIntoView({block:'start'});
    };
    $('instantRetry').onclick=()=>{if(sameRun()){updateScore(true);window.LifeOSGrades?.retry()}};
    $('instantLegacy').onclick=()=>{const legacy=readStorage(quizKey,{units:{}}).units?.[selected.id]||{}, old=selected.questions.map(q=>legacy[q.number]).filter(Boolean);$('instantLegacyResult').textContent=old.length?`舊版未驗證本機紀錄：${old.length}/25題、${old.filter(a=>a.correct).length*4}/100分。無可信身分與交卷日期；不得自動補傳。請老師核對。`:'找不到本機舊版紀錄。請保留原截圖並聯絡老師。'};
    $('instantUnit').onchange = event => openQuiz(event.target.value);
    onGradeUpdate=()=>{if(!view.hidden&&$('instantScore')&&sameRun())updateScore(false)};
    updateScore(true);
  }
  window.addEventListener('lifeos-grade-outbox',()=>onGradeUpdate?.());
  window.addEventListener('lifeos-quiz-identity',()=>{if(!$('examView').hidden&&$('tabExam').classList.contains('active'))openQuiz(currentUnit)});
  window.addEventListener('storage',e=>{if(e.key===attemptKey(currentUid(),currentUnit)&&!$('examView').hidden&&$('tabExam').classList.contains('active'))openQuiz(currentUnit)});
  $('tabExam').onclick = () => openQuiz($('unit').value);
  document.addEventListener('click', event => {
    const button = event.target.closest('#unitDirectory [data-exam-unit]');
    if (!button) return;
    event.stopPropagation();
    openQuiz(button.dataset.examUnit);
  }, true);
  document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&['tabOriginalPdf','tabOriginalPaper'].includes(b.id))open($('unit').value==='all'?1:$('unit').value);else if(b)stop();});
  document.addEventListener('click',e=>{const b=e.target.closest('#unitDirectory button');if(b&&b.textContent==='原始考卷'){const card=b.closest('article'),selector=card.querySelector('[data-exam-unit]');if(selector){e.preventDefault();e.stopPropagation();open(selector.dataset.examUnit);}}},true);
})();
