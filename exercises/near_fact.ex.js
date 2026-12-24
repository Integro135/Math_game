/* ── "עֻבְדָּה שֶׁעוֹזֶרֶת" — from a fact she KNOWS to one she does not (🪜) ──────
   Asked for by the user on 2026-12-24 (times-table practice, idea 2 of 2; the
   other is times_table.ex.js). An easy product is given, solved, and the next
   one is asked:

        5 × 6 = 30
        6 × 6 = □

   Three kinds of step: 'up' (one row more), 'down' (one row less, from ×10 or
   ×5) and 'dbl' (twice the rows: 2×6 → 4×6). a × b is drawn as a ROWS of b.

   • Before a mistake only the two exercises are shown (try first).
   • AFTER THE 1ST MISTAKE — the PICTURE: the known rows of dots, and the row
     that is added (green) / taken away (crossed out) / the second copy (green),
     with a line in words: "one more row of 6".
   • AFTER THE 2ND — the step as a plain exercise: "30 + 6 = ?".

   Typed answer, Enter submits (the game's number pad on touch). Problem shape:
   { t:TNF, k:'up'|'down'|'dbl', from, to, by, a } — from×by is given, to×by is
   asked, a = to×by. */
window.EXERCISES=window.EXERCISES||{};window.EXERCISES.types=window.EXERCISES.types||{};
window.EXERCISES.types.near_fact=(()=>{

  const sh=a=>{for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
  const card=(k,from,to,by)=>({t:TNF,k,from,to,by,a:to*by});
  /* [kind, from, to, by-min, by-max] — אַלּוּפָה: tables 2..5 and ×9; אַלּוּפָה 2: 3..9 */
  const STEPS={
    easy:[['up',2,3,3,6],['up',3,4,3,5],['up',5,6,2,5],['down',5,4,3,6],['down',10,9,2,5],['dbl',2,4,3,6]],
    hard:[['up',5,6,6,9],['up',6,7,3,7],['up',2,3,6,9],['down',10,9,6,9],['down',5,4,6,9],['dbl',2,4,6,9],['dbl',3,6,4,8],['dbl',4,8,3,7]],
  };
  // one card per STEP, the steps in a no-repeat queue
  const q={easy:[],hard:[]};
  function makeCard(lv){
    if(!q[lv].length)q[lv]=sh(STEPS[lv].slice());
    const [k,f,t,lo,hi]=q[lv].pop();
    return card(k,f,t,lo+((Math.random()*(hi-lo+1))|0));
  }

  const CSS=`
  .nf-root{display:flex;flex-direction:column;align-items:center;gap:12px;width:100%;font-family:'Fredoka One',cursive;color:var(--skin-text,#fff)}
  .nf-q{font-size:1.15rem;line-height:1.5;direction:rtl;text-align:center}
  .nf-eq{direction:ltr;display:flex;align-items:center;justify-content:center;gap:9px;font-size:2.3rem;line-height:1.1}
  .nf-known{background:rgba(255,247,207,.92);color:#2a2050;border-radius:16px;padding:7px 20px;font-size:1.9rem}
  .nf-eq b{font-weight:400;color:var(--skin-accent,#ffd27d)}
  .nf-known b{color:#8a3ffc}
  #colx-root .ans-inp.nf-inp{width:82px;height:58px;font-size:2rem;border-radius:12px;text-align:center;padding:0}
  .nf-help{display:none;flex-direction:column;align-items:center;gap:8px;background:rgba(255,255,255,.86);color:#2a2050;border-radius:16px;padding:10px 16px}
  .nf-help.nf-open{display:flex;animation:nfIn .35s ease-out}
  @keyframes nfIn{from{opacity:0;transform:translateY(-8px)}}
  .nf-dots{display:flex;flex-direction:column;gap:3px;direction:ltr}
  .nf-row{display:flex;gap:4px;padding:1px 5px;border-radius:8px}
  .nf-row i{width:13px;height:13px;border-radius:50%;background:#7c8cff}
  .nf-row.nf-add{background:#c9f5d6}.nf-row.nf-add i{background:#2fa257}
  .nf-row.nf-cut{background:linear-gradient(#ff4d6d,#ff4d6d) center/100% 3px no-repeat,#ffdbe2}.nf-row.nf-cut i{background:#ffa3b3}
  .nf-say{direction:rtl;font-size:1.05rem;line-height:1.5;text-align:center}
  .nf-step{direction:ltr;font-size:1.6rem;display:none}
  .nf-step.nf-open{display:block}
  @media(max-width:480px){.nf-eq{font-size:1.9rem}.nf-known{font-size:1.6rem}.nf-row i{width:11px;height:11px}}`;
  function injectStyle(){
    if(document.getElementById('nf-style'))return;
    const st=document.createElement('style');st.id='nf-style';st.textContent=CSS;document.head.appendChild(st);
  }

  const SAY={
    up:p=>'עוֹד שׁוּרָה אַחַת שֶׁל '+p.by,
    down:p=>'שׁוּרָה אַחַת שֶׁל '+p.by+' פָּחוֹת',
    dbl:p=>p.to+' שׁוּרוֹת הֵן פַּעֲמַיִם '+p.from+' שׁוּרוֹת',
  };
  const step=p=>p.from*p.by+(p.k==='down'?' − '+p.by:' + '+(p.k==='dbl'?p.from*p.by:p.by));

  function mount({root,p,api}){
    injectStyle();
    let done=false, mistakes=0;
    const timers=[];const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
    const hint=m=>{const h=document.getElementById('hint');if(h)h.textContent=m;};
    const rowsN=Math.max(p.from,p.to), lo=Math.min(p.from,p.to);
    let dots='';
    for(let r=0;r<rowsN;r++)dots+='<div class="nf-row'+(r<lo?'':p.k==='down'?' nf-cut':' nf-add')+'">'+'<i></i>'.repeat(p.by)+'</div>';
    root.innerHTML='<div class="nf-root">'+
      '<div class="nf-q">הַתַּרְגִּיל הָרִאשׁוֹן עוֹזֵר לִפְתֹּר אֶת הַשֵּׁנִי</div>'+
      '<div class="nf-eq nf-known"><b>'+p.from+'</b>×<span>'+p.by+'</span>=<span>'+p.from*p.by+'</span></div>'+
      '<div class="nf-eq"><b>'+p.to+'</b>×<span>'+p.by+'</span>=<input class="ans-inp nf-inp" id="nf-ans" type="text" inputmode="numeric" maxlength="2" aria-label="הַתְּשׁוּבָה"></div>'+
      '<div class="nf-help"><div class="nf-dots">'+dots+'</div><div class="nf-say">'+SAY[p.k](p)+'</div>'+
        '<div class="nf-step">'+step(p)+' = ?</div></div></div>';
    const inp=root.querySelector('.nf-inp'), help=root.querySelector('.nf-help'), stepEl=root.querySelector('.nf-step');
    const ASK='🪜 '+p.from+' × '+p.by+' זֶה '+p.from*p.by+' — אָז כַּמָּה זֶה '+p.to+' × '+p.by+'?';
    hint(ASK);

    inp.addEventListener('input',()=>{inp.value=inp.value.replace(/\D/g,'').slice(0,2);inp.classList.remove('ans-err');});
    inp.addEventListener('keydown',e=>{
      if(e.key!=='Enter'||done)return;e.preventDefault();
      if(inp.value===''){hint('כִּתְבִי אֶת הַתְּשׁוּבָה 💗');return;}
      const v=+inp.value;
      if(v===p.a){
        done=true;inp.classList.remove('ans-err');inp.classList.add('ans-ok');inp.disabled=true;
        help.classList.add('nf-open');stepEl.classList.add('nf-open');stepEl.textContent=step(p)+' = '+p.a;   // why it works, also on a first-try success
        api.solved();return;
      }
      mistakes++;inp.classList.add('ans-err');
      help.classList.add('nf-open');if(mistakes>1)stepEl.classList.add('nf-open');
      hint(mistakes>1?'פִּתְרִי אֶת הַתַּרְגִּיל הַקָּטָן שֶׁמִּתַּחַת לַצִּיּוּר 💗':'הִסְתַּכְּלִי עַל הַצִּיּוּר: '+SAY[p.k](p)+' 💗');
      api.wrong(v);
      later(()=>{if(!done){inp.value='';inp.classList.remove('ans-err');try{inp.focus();}catch(_){}}},1000);
    });
    requestAnimationFrame(()=>{try{inp.focus();}catch(e){}});
    return function cleanup(){timers.forEach(clearTimeout);root.innerHTML='';};
  }

  return{
    t:TNF,
    modes:['nfct','mulc','mulc2'],
    aidsReveal:'always',            // no host aid — the picture is the card's own help
    make(mode){
      if(mode==='mulc')return[makeCard('easy')];
      if(mode==='mulc2')return[makeCard('hard')];
      if(mode==='nfct')return STEPS.easy.map(()=>makeCard('easy')).concat(STEPS.hard.map(()=>makeCard('hard')));
      return[];
    },
    mount,
  };
})();
