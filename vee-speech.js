(() => {
  'use strict';
  let active=null, utterance=null, generation=0;
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const english = s => String(s ?? '').replace(/[A-Za-z]*_{2,}[A-Za-z]*/g,' blank ').replace(/[\u3400-\u9fff\u3000-\u303f\uff00-\uffef]+/g,' ').replace(/\s+/g,' ').trim();
  function button(text,label='英文朗讀') {
    const t=english(text);
    return /[A-Za-z]/.test(t)?'<button type="button" class="vee-speak exam-no-print" data-vee-speak="'+esc(t)+'" aria-label="'+esc(label)+'">🔊 '+esc(label)+'</button>':'';
  }
  function restore(b){if(b && b.dataset.veeOldLabel!==undefined){b.innerHTML=b.dataset.veeOldLabel;delete b.dataset.veeOldLabel;delete b.dataset.veeSpeaking;}}
  function stop(){
    generation++;
    restore(active);active=null;utterance=null;
    if(window.speechSynthesis)window.speechSynthesis.cancel();
  }
  function play(b,text){
    const t=english(text); if(!/[A-Za-z]/.test(t))return;
    if(active===b){stop();return;}
    stop();
    if(b.dataset.veeOldLabel===undefined)b.dataset.veeOldLabel=b.innerHTML;
    if(!window.speechSynthesis||typeof window.SpeechSynthesisUtterance!=='function'){b.textContent='無法朗讀，請用 Safari／Chrome';return;}
    const id=generation;
    active=b;b.dataset.veeSpeaking='true';b.textContent='■ 停止';
    try{
      const u=new SpeechSynthesisUtterance(t);utterance=u;u.lang='en-US';
      const rate=document.getElementById('teacherRate');
      u.rate=b.hasAttribute('data-teacher-speak')&&rate?Number(rate.value):b.dataset.kind==='sentence'?0.82:0.85;
      const voices=speechSynthesis.getVoices();
      const v=voices.find(x=>x.lang==='en-US')||voices.find(x=>/^en\b/i.test(x.lang));if(v)u.voice=v;
      u.onend=()=>{if(id===generation){restore(b);active=null;utterance=null;}};
      u.onerror=e=>{if(id===generation){restore(b);active=null;utterance=null;if(!['canceled','interrupted'].includes(e.error)){b.dataset.veeOldLabel=b.innerHTML;b.textContent='朗讀失敗，請再按或用 Safari／Chrome';}}};
      speechSynthesis.speak(u);
    }catch{restore(b);active=null;utterance=null;b.dataset.veeOldLabel=b.innerHTML;b.textContent='朗讀失敗，請再按';}
  }
  window.VeeSpeech={button,english,stop};
  document.addEventListener('click',e=>{
    const b=e.target.closest('button[data-vee-speak],button[data-speak]');
    if(b){e.preventDefault();e.stopImmediatePropagation();if(!b.disabled)play(b,b.dataset.veeSpeak??b.dataset.speak??b.dataset.teacherSpeak);return;}
    if(e.target.closest('button[data-teacher-speak],.tabs button,#teacherStop,#originalStop,#teacherPrev,#teacherNext,#teacherReadUnit,#examBack,#instantRestart'))stop();
  },true);
  document.addEventListener('change',e=>{if(e.target.matches('#unit,#instantUnit,#originalPdfUnit,#originalUnit'))stop();});
  window.addEventListener('pagehide',stop);
})();