/* ── "אַלּוּפָה" multiplication — product FIRST, chain only AFTER a mistake ────
   The אַלּוּפָה game (mode 'mulc'), the sole game in the "קָשֶׁה" (hard) tier.
   Unlike the plain multiplication-chain exercise (mult_chain.ex.js — which shows
   the repeated-addition scaffold from the start), here the child first meets the
   BARE product:

        3 × 4 = □

   She types the answer. Correct → solved (full points). WRONG → the host
   penalty fires AND the game's existing "זֶה כְּמוֹ" repeated-addition scaffold
   opens beneath the (now greyed) product. "זֶה כְּמוֹ" is ALWAYS followed by the
   CURRENT orientation — the one that matches what the aid is counting:

        ─────────────              ┌──────┐
        זֶה כְּמוֹ  4 + 4 + 4        │  🔁  │  ← FLOATS separately; hover
        (line jumps of 4)          └──────┘     previews "3 + 3 + 3 + 3"

   The 🔁 SWITCH button flips WHICH number is repeated: 3×4 shown as
   3+3+3+3 (four 3s) ↔ 4+4+4 (three 4s). Both equal the same product, so the
   final answer box never changes; only the visualisation does. The button is a
   FLOATING, SEPARATE 🔁 at the top-right (user request) — it PREVIEWS the OTHER
   orientation only in its HOVER tooltip, so the always-visible "זֶה כְּמוֹ" chain
   never contradicts the number line. Middle terms of the interactive chain carry
   the optional running-sum helper boxes + diagonal guide (like chain/mult_chain);
   only the FINAL box scores.

   MISTAKE AIDS ALTERNATE (user request): each mistake-card reveals ONE aid, in
   strict turns across cards (window.__mkAidTurn) — the SKIP-COUNTING NUMBER
   LINE (jumps of the repeated number, 0..rep·5; the product box itself retries)
   or the repeated-addition CHAIN above. The 🔁 switch follows the shown aid:
   on a line card it RE-CONFIGURES the line to the other factor's jumps AND
   updates the "זֶה כְּמוֹ" chain to match, so both always agree.

   Problem shape: { t:TMK, a:base, b:count } → `a` repeated `b` times by default
   (a = the small multiplicand). ANY factor pair whose PRODUCT is ≤ 16 (e.g. 2×7,
   2×8, 3×5 as well as the 2×/3×/4× facts), PLUS the ×1 (identity) and ×0 (zero)
   facts — for those the aid is always the count-chain (which states the rule),
   never the skip-counting line (0/1 copies is degenerate on a line).
   Interactive: mounted by core.js _colxMount into #colx-root; self-checks via
   api.solved()/api.wrong() exactly like the other interactive modules. */
window.EXERCISES=window.EXERCISES||{};window.EXERCISES.types=window.EXERCISES.types||{};
window.EXERCISES.types.mult_champ=(()=>{

  const sh=a=>{for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]];}return a;};

  // Hebrew number WORDS (feminine, NIQQUD) — factors are 2..4; a few extra for safety.
  const NUM={0:'אֶפֶס',1:'אַחַת',2:'שְׁתַּיִם',3:'שָׁלוֹשׁ',4:'אַרְבַּע',5:'חָמֵשׁ',6:'שֵׁשׁ',7:'שֶׁבַע',8:'שְׁמוֹנֶה',9:'תֵּשַׁע',10:'עֶשֶׂר'};
  const timesW=n=>n===1?'פַּעַם':n===2?'פַּעֲמַיִם':(NUM[n]||n)+' פְּעָמִים';   // "<n> times"
  // spoken form of the displayed product a×b → "<a-times> <b>" (4×3 → "אַרְבַּע פְּעָמִים שָׁלוֹשׁ")
  const spoken=(a,b)=>timesW(a)+' '+(NUM[b]||b);

  /* champion grid: EVERY factor pair (both ≥ 2) whose PRODUCT is ≤ 16 — so beyond
     the 2×/3×/4× facts it also covers 2×5, 2×6, 2×7, 2×8, 3×5, 5×3 … (user: "כפל
     עד תוצאה של 16", expand the factors). `a` is repeated `b` times by default;
     the 🔁 switch flips the orientation and the skip-counting number line always
     ends exactly ONE jump past the product (renderNlAid), so a long count like
     2×8 still fits. Both orders are generated (2×3 AND 3×2) for commutativity. */
  function makePool(n){
    n=n||12;
    const core=[];
    for(let a=2;a<=8;a++)for(let b=2;b<=8;b++)if(a*b<=16)core.push({t:TMK,a,b});
    // ×1 (the number itself) and ×0 (zero) facts, both orders — the identity and
    // zero rules (user request). A COUPLE of each are woven into the deck so they
    // surface without flooding it; their aid is the count-based chain, never the
    // skip-counting line (0/1 copies is degenerate on a line — see reveal()).
    const ones=[],zeros=[];
    for(let x=2;x<=9;x++){
      ones.push({t:TMK,a:x,b:1});ones.push({t:TMK,a:1,b:x});
      zeros.push({t:TMK,a:x,b:0});zeros.push({t:TMK,a:0,b:x});
    }
    return sh(sh(core).slice(0,Math.max(1,n-4)).concat(sh(ones).slice(0,2),sh(zeros).slice(0,2))).slice(0,n);
  }
  /* אַלּוּפָה 2 (mulc2): the NEXT facts — every pair (both 2..8) whose product is
     18..30: 3×6, 3×7, 3×8, 4×5, 4×6, 4×7, 5×5, 5×6 and their turn-arounds. Both
     factors stay ≤ 8 so the repeated-addition chain revealed after a mistake is
     never longer than the 8 terms the easier game already shows (2×8). One ×1 and
     one ×0 fact are still woven in. */
  function makePoolHard(n){
    n=n||12;
    const core=[];
    for(let a=2;a<=8;a++)for(let b=2;b<=8;b++)if(a*b>=18&&a*b<=30)core.push({t:TMK,a,b});
    const ones=[],zeros=[];
    for(let x=6;x<=9;x++){
      ones.push({t:TMK,a:x,b:1});ones.push({t:TMK,a:1,b:x});
      zeros.push({t:TMK,a:x,b:0});zeros.push({t:TMK,a:0,b:x});
    }
    return sh(sh(core).slice(0,Math.max(1,n-2)).concat(sh(ones).slice(0,1),sh(zeros).slice(0,1))).slice(0,n);
  }

  const CSS=`
  .mk-root{position:relative;display:flex;flex-direction:column;align-items:center;gap:12px;width:100%}
  .mk-title{font-family:'Fredoka One',cursive;font-size:2.4rem;color:var(--skin-text,#fff);
    direction:ltr;letter-spacing:.03em;display:flex;align-items:center;justify-content:center;gap:6px;
    text-shadow:0 0 12px rgba(160,190,255,.3);transition:opacity .3s}
  .mk-title b{color:var(--skin-accent,#ffd27d)}
  .mk-title .mk-x{color:var(--skin-primary,#c77dff);margin:0 2px}
  .mk-title .mk-eq{color:var(--skin-accent,#ffd27d);margin:0 4px}
  .mk-title.mk-answered{opacity:.7}
  #colx-root .ans-inp.mk-ans{width:78px;height:60px;font-size:2rem;border-radius:12px;text-align:center;padding:0}
  /* the revealed repeated-addition scaffold */
  .mk-chain{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;animation:mkFade .35s ease}
  @keyframes mkFade{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
  .mk-sep{width:60%;max-width:340px;height:0;border-top:2px solid var(--skin-accent,#ffd27d);opacity:.55;border-radius:2px}
  /* direction:rtl → the Hebrew "זֶה כְּמוֹ" (first child) sits to the RIGHT of the
     CURRENT-orientation read-only chain (second child), which lands to its left */
  .mk-like-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:center;direction:rtl}
  .mk-like{font-family:'Fredoka One',cursive;font-size:1.15rem;color:var(--skin-text,#fff);opacity:.92}
  /* the CURRENT-orientation chain shown beside "זֶה כְּמוֹ" — matches the number
     line's jumps (jumps of 4 → "4 + 4 + 4"); hidden (empty) on a chain card,
     where the interactive chain below already IS the current display */
  .mk-like-chain{font-family:'Fredoka One',cursive;font-size:1.4rem;display:inline-flex;align-items:center;gap:7px;direction:ltr;line-height:1}
  .mk-like-chain .mk-lc-num{color:var(--skin-accent,#ffd27d)}
  .mk-like-chain .mk-lc-op{color:var(--skin-primary,#c77dff)}
  .mk-like-chain:empty{display:none}
  /* the SWITCH button — a FLOATING, SEPARATE round pill on its own line (an
     elevated 🔁 detached from the "זֶה כְּמוֹ" chain); position:relative anchors
     its hover tooltip, which previews the OTHER orientation just below it */
  .mk-switch{position:relative;margin-top:2px;cursor:pointer;line-height:1;
    color:var(--skin-text,#fff);background:rgba(199,125,255,.24);
    border:2px solid var(--skin-primary,#c77dff);border-radius:999px;
    width:48px;height:48px;font-size:1.5rem;display:flex;align-items:center;justify-content:center;
    box-shadow:0 5px 14px rgba(0,0,0,.3);transition:transform .12s,background .12s;z-index:3}
  .mk-switch:hover{background:rgba(199,125,255,.42);transform:translateY(-2px)}
  .mk-switch:active{transform:scale(.94)}
  .mk-switch-ico{pointer-events:none}
  /* the hover PREVIEW — the exercise it will swap TO — drops BELOW the button.
     FIXED light ink (#fff) + accent numbers: the pill is a fixed dark colour on
     every skin, so a skin's dark --skin-text (e.g. unicorns' deep plum) must NOT
     leak in or it goes invisible on the dark background. */
  .mk-switch-tip{position:absolute;top:calc(100% + 8px);left:50%;
    font-family:'Fredoka One',cursive;font-size:1.2rem;direction:ltr;white-space:nowrap;letter-spacing:.02em;
    color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.5);background:rgba(28,18,46,.96);
    border:1.5px solid var(--skin-primary,#c77dff);border-radius:12px;padding:6px 14px;
    box-shadow:0 4px 16px rgba(0,0,0,.4);opacity:0;visibility:hidden;
    transform:translate(-50%,-4px);transition:opacity .14s,transform .14s;pointer-events:none;z-index:4}
  .mk-switch:hover .mk-switch-tip,.mk-switch:focus .mk-switch-tip,.mk-switch:focus-visible .mk-switch-tip{opacity:1;visibility:visible;transform:translate(-50%,0)}
  /* PHASE-1 commutativity flip — available BEFORE any mistake. A labelled pill
     "🔁 כְּמוֹ 2 × 8" under the bare product: tapping swaps the shown order
     (8×2 ↔ 2×8); the label always previews the OTHER order, so it teaches
     "8×2 זה כמו 2×8" at a glance and works on touch (no hover needed). */
  .mk-flip1{margin-top:2px;cursor:pointer;line-height:1;direction:ltr;
    font-family:'Fredoka One',cursive;font-size:1.2rem;color:var(--skin-text,#fff);
    background:rgba(199,125,255,.20);border:2px solid var(--skin-primary,#c77dff);border-radius:999px;
    padding:7px 16px;display:inline-flex;align-items:center;gap:8px;
    box-shadow:0 4px 12px rgba(0,0,0,.28);transition:transform .12s,background .12s}
  .mk-flip1:hover{background:rgba(199,125,255,.36);transform:translateY(-2px)}
  .mk-flip1:active{transform:scale(.95)}
  .mk-flip1 .mk-switch-ico{pointer-events:none}
  .mk-flip1 .mk-f1-like{opacity:.9}
  .mk-f1-eq{color:var(--skin-accent,#ffd27d)}
  .mk-f1-eq .mk-f1-x{color:var(--skin-primary,#c77dff);margin:0 3px}
  /* the chain fits on ONE line — the inner row auto-scales down when it would overflow */
  .mk-scroll{width:100%;overflow:hidden;display:flex;justify-content:center}
  .mk-row{display:flex;flex-wrap:nowrap;align-items:flex-start;gap:5px;direction:ltr;
    transform-origin:center top;white-space:nowrap;padding-top:2px}
  .mk-grp{display:flex;align-items:center;height:46px;font-family:'Fredoka One',cursive;
    font-size:1.8rem;line-height:1;color:var(--skin-text,#fff);gap:3px}
  .mk-op{color:var(--skin-accent,#ffd27d)}
  .mk-eq{color:var(--skin-accent,#ffd27d);margin:0 2px}
  .mk-cell{display:flex;flex-direction:column;align-items:center;gap:4px;position:relative;overflow:visible}
  .mk-sub-row{display:flex;align-items:center;gap:3px;position:relative}
  .mk-sub-row .mk-seq{font-family:'Fredoka One',cursive;font-size:1rem;color:rgba(255,215,0,.6)}
  /* diagonal GUIDE — from this running-sum box up-and-right toward the NEXT "+"
     (the same helper the chain exercise draws) */
  .mk-sub-row::after{content:'';position:absolute;left:100%;top:30%;
    width:61px;height:2px;border-radius:2px;transform-origin:0% 50%;transform:rotate(-58deg);
    background:linear-gradient(90deg,rgba(255,215,0,.9),rgba(255,215,0,.08));
    animation:tzPulse 1.5s ease-in-out infinite;pointer-events:none}
  #colx-root .tx-sub-inp.mk-box{width:40px;height:42px;font-size:1.3rem;border-radius:10px;padding:0}
  #colx-root .ans-inp.mk-final{width:48px;height:46px;font-size:1.5rem;border-radius:11px;text-align:center;padding:0}
  #colx-root .mk-final.blink,#colx-root .mk-ans.blink{animation:mkBlink 1.1s ease-in-out infinite alternate}
  @keyframes mkBlink{
    from{border-color:var(--skin-primary,#c77dff);box-shadow:0 0 6px rgba(157,78,221,.6)}
    to{border-color:var(--skin-accent,#ffe28a);box-shadow:0 0 20px var(--skin-accent,#ffd27d)}}
  `;

  function injectStyle(){
    if(document.getElementById('mk-style'))return;
    const st=document.createElement('style');st.id='mk-style';st.textContent=CSS;
    document.head.appendChild(st);
  }

  function mount({root,a,b,api}){
    injectStyle();
    // use the given factors verbatim (0 and 1 are valid — the ×0/×1 facts);
    // default to 2 only when a factor is genuinely missing
    const A=(typeof a==='number'?a:2), B=(typeof b==='number'?b:2), product=A*B;
    let done=false, revealed=false, flip=false, aidKind=null;
    const timers=[]; const later=(fn,ms)=>{timers.push(setTimeout(fn,ms));};
    const H=()=>document.getElementById('hint');
    const fb=msg=>{const h=H();if(h)h.textContent=msg;};

    root.innerHTML=
      '<div class="mk-root">'+
        '<div class="mk-title" id="mk-title"><b class="mk-fa">'+A+'</b><span class="mk-x">×</span><b class="mk-fb">'+B+'</b>'+
          '<span class="mk-eq">=</span>'+
          '<input class="ans-inp mk-ans blink" id="mk-ans" type="text" inputmode="numeric" maxlength="2" aria-label="הַתְּשׁוּבָה"></div>'+
        /* commutativity flip available FROM THE START (before any mistake): tap 🔁
           to swap 8×2 ↔ 2×8 (same product). Omitted for a×a (a no-op flip). */
        (A===B?'':'<button class="mk-flip1" id="mk-flip1" type="button" aria-label="הָפְכִי אֶת סֵדֶר הַמִּסְפָּרִים">'+
          '<span class="mk-switch-ico">🔁</span><span class="mk-f1-like">כְּמוֹ</span>'+
          '<span class="mk-f1-eq" id="mk-flip1-lbl"></span></button>')+
        '<div class="mk-chain" id="mk-chain" style="display:none">'+
          '<div class="mk-sep"></div>'+
          /* "זֶה כְּמוֹ" + the CURRENT-orientation chain (matches the number line;
             empty on a chain card, where the interactive chain below is shown) */
          '<div class="mk-like-row"><span class="mk-like">זֶה כְּמוֹ</span>'+
            '<span class="mk-like-chain" id="mk-like-chain"></span></div>'+
          /* the 🔁 switch flips WHICH factor repeats — pointless when both are
             equal (3+3+3 flips to the same 3+3+3), so omit it for a×a. It's a
             FLOATING, SEPARATE pill on its own line; the swap target shows only
             in its hover tooltip, so the visible "זֶה כְּמוֹ" chain never lies. */
          (A===B?'':'<button class="mk-switch" id="mk-switch" type="button" title="הַחְלִיפִי אֶת הַמִּסְפָּר שֶׁחוֹזֵר">'+
            '<span class="mk-switch-ico">🔁</span><span class="mk-switch-tip" id="mk-switch-tip"></span></button>')+
          '<div class="mk-scroll"><div class="mk-row" id="mk-row"></div></div>'+
        '</div>'+
      '</div>';

    const titleEl=root.querySelector('#mk-title');
    const ansInp=root.querySelector('#mk-ans');
    const chainWrap=root.querySelector('#mk-chain');
    const scroll=root.querySelector('.mk-scroll');
    const switchBtn=root.querySelector('#mk-switch');
    const rowEl=root.querySelector('#mk-row');
    const likeChainEl=root.querySelector('#mk-like-chain');
    const flip1Btn=root.querySelector('#mk-flip1');
    const flip1Lbl=root.querySelector('#mk-flip1-lbl');
    const titleFaEl=root.querySelector('.mk-fa');
    const titleFbEl=root.querySelector('.mk-fb');

    // a read-only "rep + rep + …" chain string (styled numbers + operators),
    // used both beside "זֶה כְּמוֹ" (current orientation) and, as plain text, in
    // the 🔁 switch's hover tooltip (the orientation it will swap TO).
    function likeChainHtml(rep,times){
      let s='';
      for(let i=0;i<times;i++)s+=(i?'<span class="mk-lc-op">+</span>':'')+'<span class="mk-lc-num">'+rep+'</span>';
      return s;
    }
    // refresh the floating switch's hover preview to the OTHER orientation
    function updateSwitchTip(){
      if(!switchBtn)return;
      const oRep=flip?A:B, oTimes=flip?B:A;
      const tip=switchBtn.querySelector('.mk-switch-tip');
      if(tip)tip.textContent=oTimes<=0?'0':oTimes===1?String(oRep):new Array(oTimes).fill(oRep).join(' + ');
    }

    // ── phase-1 commutativity flip: swap the DISPLAYED factor order (8×2 ↔ 2×8)
    // before any mistake. The product/answer never change; `flip` is shared with
    // the mistake aid so a flip chosen here also orients the chain / number line. ──
    function renderTitle(){
      if(titleFaEl)titleFaEl.textContent=flip?B:A;
      if(titleFbEl)titleFbEl.textContent=flip?A:B;
    }
    function p1Hint(){return '✖️ כַּמָּה זֶה '+spoken(flip?B:A,flip?A:B)+'? כִּתְבִי אֶת הַתְּשׁוּבָה 💗';}
    // the pill always previews the OTHER order (what a tap swaps TO) → "כמו 2 × 8"
    function updateFlip1(){
      if(!flip1Lbl)return;
      flip1Lbl.innerHTML=(flip?A:B)+'<span class="mk-f1-x">×</span>'+(flip?B:A);
    }
    updateFlip1();

    fb(p1Hint());   // e.g. 4×3 → "אַרְבַּע פְּעָמִים שָׁלוֹשׁ"

    // keep the chain on ONE line — scale the row down if it overflows
    function fit(){
      if(!rowEl)return;
      rowEl.style.transform='';
      const cw=scroll.clientWidth, rw=rowEl.scrollWidth;
      if(rw>cw+1){const s=Math.max(0.4,cw/rw);rowEl.style.transform='scale('+s+')';}
    }

    // build the repeated-addition chain: `rep` added `times` times.
    // The first term, then middle terms 2..times-1 (each "+rep" over an optional
    // running-sum helper box + diagonal guide), then the FINAL "+rep = □".
    function chainHtml(rep,times){
      // ×0 (zero copies → 0) and ×1 (one copy → the number) are degenerate: show a
      // single term + the answer box, no "+" chain (the normal loop assumes ≥2).
      if(times<=0)
        return '<span class="mk-grp"><span class="mk-term">0</span><span class="mk-eq">=</span>'+
          '<input class="ans-inp mk-final" data-exp="'+product+'" type="text" inputmode="numeric" maxlength="2" aria-label="הַתְּשׁוּבָה"></span>';
      if(times===1)
        return '<span class="mk-grp"><span class="mk-term">'+rep+'</span><span class="mk-eq">=</span>'+
          '<input class="ans-inp mk-final" data-exp="'+product+'" type="text" inputmode="numeric" maxlength="2" aria-label="הַתְּשׁוּבָה"></span>';
      let row='<span class="mk-grp"><span class="mk-term">'+rep+'</span></span>';
      for(let i=2;i<=times-1;i++){
        row+='<div class="mk-cell">'+
          '<span class="mk-grp"><span class="mk-op">+</span><span class="mk-term">'+rep+'</span></span>'+
          '<div class="mk-sub-row"><span class="mk-seq">=</span>'+
            '<input class="tx-sub-inp mk-box" data-exp="'+(i*rep)+'" type="text" inputmode="numeric" maxlength="2" aria-label="תּוֹצָאַת בֵּינַיִם"></div>'+
        '</div>';
      }
      row+='<span class="mk-grp"><span class="mk-op">+</span><span class="mk-term">'+rep+'</span>'+
        '<span class="mk-eq">=</span>'+
        '<input class="ans-inp mk-final" data-exp="'+product+'" type="text" inputmode="numeric" maxlength="2" aria-label="הַתְּשׁוּבָה"></span>';
      return row;
    }

    // wire the freshly-rendered chain: optional helpers (green/red, NEVER a
    // penalty, never required) + the FINAL box (the real answer → api).
    function wireChain(){
      const subs=Array.prototype.slice.call(rowEl.querySelectorAll('.mk-box'));
      const finalInp=rowEl.querySelector('.mk-final');
      subs.forEach((box,k)=>{
        const exp=+box.getAttribute('data-exp');
        box.addEventListener('input',function(){
          this.value=this.value.replace(/\D/g,'').slice(0,2);
          this.classList.remove('sub-ok','sub-err');
          if(this.value!==''&&parseInt(this.value,10)===exp)this.classList.add('sub-ok');
        });
        box.addEventListener('blur',function(){
          if(this.value!==''&&parseInt(this.value,10)!==exp)this.classList.add('sub-err');
        });
        box.addEventListener('keydown',function(e){
          if(e.key!=='Enter')return;e.preventDefault();
          (subs[k+1]||finalInp).focus();
        });
      });
      finalInp.addEventListener('input',function(){
        this.value=this.value.replace(/\D/g,'').slice(0,2);
        this.classList.remove('ans-err');
      });
      finalInp.addEventListener('keydown',function(e){
        if(e.key!=='Enter'||done)return;e.preventDefault();
        const v=parseInt(this.value,10);
        if(this.value===''||isNaN(v)){fb('כִּתְבִי אֶת הַתְּשׁוּבָה 💗');return;}
        if(v===product)solve(finalInp); else wrongFinal(finalInp,v);
      });
      finalInp.classList.add('blink');
      return finalInp;
    }

    // render (or re-render, on switch) the chain in the CURRENT orientation
    function renderChain(){
      const rep=flip?B:A, times=flip?A:B;
      rowEl.innerHTML=chainHtml(rep,times);
      // the interactive chain below IS the current display — leave the read-only
      // "זֶה כְּמוֹ" chain empty (it's only for the number-line card)
      if(likeChainEl)likeChainEl.innerHTML='';
      updateSwitchTip();   // the floating 🔁 previews the OTHER orientation on hover
      // the hint follows the orientation — a clear RULE for the ×0 / ×1 cases
      if(times<=0)      fb('✖️ כֶּפֶל בְּ-0 = אֶפֶס פְּעָמִים = 0! כָּל מִסְפָּר כָּפוּל 0 הוּא 0 💗');
      else if(times===1)fb('✖️ כֶּפֶל בְּ-1 = פַּעַם אַחַת = הַמִּסְפָּר עַצְמוֹ ('+rep+')! 💗');
      else              fb('✖️ כֶּפֶל זֶה חִבּוּר חוֹזֵר! סְפְרִי אֶת הַחִבּוּר — אוֹ לַחֲצִי 🔁 לְהַחְלִיף 💗');
      const finalInp=wireChain();
      requestAnimationFrame(()=>{fit();try{finalInp.focus();}catch(e){}});
    }

    // the skip-counting NUMBER-LINE aid: jumps of `rep` (the repeated number)
    // over 0..(times+1)·rep — exactly ONE jump beyond the product, so the line's
    // right edge never spells out the answer for ANY factor pair (incl. the wider
    // 2×7 / 2×8 facts). Re-configured on every 🔁 switch (the line must follow the
    // factor swap).
    function renderNlAid(){
      const rep=flip?B:A, times=flip?A:B;
      // show the CURRENT orientation beside "זֶה כְּמוֹ" so it MATCHES the line's
      // jumps (jumps of `rep` → "rep + rep + …"); the floating 🔁 previews the other
      if(likeChainEl)likeChainEl.innerHTML=likeChainHtml(rep,times);
      updateSwitchTip();
      const nlp=document.getElementById('nl-panel');if(nlp)nlp.style.display='';
      if(typeof NL!=='undefined'){NL.configure((times+1)*rep,rep);NL.init(0);}
      fb('✖️ כֶּפֶל זֶה קְפִיצוֹת שָׁווֹת! קִפְצִי '+times+' קְפִיצוֹת שֶׁל '+rep+' עַל הַיָּשָׁר 💗');
    }

    // open ONE aid (once) after the first wrong product — the skip-counting
    // number line OR the repeated-addition chain, strictly ALTERNATING across
    // mistake-exercises (user request: one aid per exercise, taking turns).
    // window.__mkAidTurn carries the turn across cards (and lets tests pin it).
    function reveal(){
      if(revealed)return;revealed=true;
      if(flip1Btn)flip1Btn.style.display='none';   // the aid's own 🔁 takes over now
      renderTitle();                                // keep the greyed title in the chosen order
      // ×0 / ×1 (a factor ≤ 1): the skip-counting line is degenerate (jumps of 0, or
      // 0 jumps) — always use the count-based CHAIN aid, which states the rule.
      if(A<=1||B<=1){ aidKind='chain'; }
      else {
        if(typeof window.__mkAidTurn!=='number')window.__mkAidTurn=0;
        aidKind=(window.__mkAidTurn++%2===0)?'nl':'chain';
      }
      chainWrap.style.display='';
      titleEl.classList.add('mk-answered');
      if(aidKind==='nl'){
        scroll.style.display='none';   // the chain row stays hidden — the LINE is this card's aid
        renderNlAid();
      }else{
        renderChain();   // renderChain sets the (orientation-aware) hint
      }
    }

    function solve(box){
      if(done)return;done=true;
      if(box){box.classList.remove('blink','ans-err');box.classList.add('ans-ok');}
      root.querySelectorAll('input').forEach(el=>{el.classList.remove('blink');el.disabled=true;});
      api.solved();
    }
    function wrongFinal(box,v){
      box.classList.remove('blink');box.classList.add('ans-err');
      fb('כִּמְעַט! סְפְרִי אֶת הַכֹּל שׁוּב 💗');
      api.wrong(v);
      later(()=>{if(!done){box.value='';box.classList.remove('ans-err');box.classList.add('blink');try{box.focus();}catch(e){}}},1000);
    }

    // ── Phase 1: the bare product — SUBMITTED only on Enter ──
    ansInp.addEventListener('input',function(){
      this.value=this.value.replace(/\D/g,'').slice(0,2);
      this.classList.remove('ans-err');
    });
    ansInp.addEventListener('keydown',function(e){
      if(e.key!=='Enter'||done)return;e.preventDefault();
      if(revealed&&aidKind==='chain')return;   // the chain's FINAL box owns the answer now
      const v=parseInt(this.value,10);
      if(this.value===''||isNaN(v)){fb('כִּתְבִי אֶת הַתְּשׁוּבָה 💗');return;}
      if(v===product){this.classList.remove('blink');solve(this);}
      else{
        this.classList.remove('blink');this.classList.add('ans-err');
        api.wrong(v);          // host: penalty + sad modal
        const first=!revealed;
        reveal();              // 1st mistake opens this card's aid (line OR chain, in turn)
        if(aidKind==='chain'){this.disabled=true;return;}   // chain: its final box takes over
        // line aid: the SAME product box retries (there is no other box)
        if(!first)fb('כִּמְעַט! קִפְצִי עַל הַיָּשָׁר בִּקְפִיצוֹת שֶׁל '+(flip?B:A)+' וְסִפְרִי 💗');
        later(()=>{if(!done){this.value='';this.classList.remove('ans-err');this.classList.add('blink');try{this.focus();}catch(e){}}},1000);
      }
    });

    // phase-1 🔁 — flip the SHOWN order before any mistake (commutativity strategy)
    if(flip1Btn)flip1Btn.addEventListener('click',function(){
      if(done||revealed)return;
      flip=!flip;
      renderTitle();updateFlip1();updateSwitchTip();
      fb(p1Hint());
      try{ansInp.focus();}catch(e){}
    });

    // 🔁 re-renders whichever aid this card revealed (chain re-built / LINE re-configured)
    if(switchBtn)switchBtn.addEventListener('click',function(){
      flip=!flip;
      renderTitle();
      if(aidKind==='nl')renderNlAid(); else renderChain();
    });

    requestAnimationFrame(()=>{try{ansInp.focus();}catch(e){}});
    window.addEventListener('resize',fit);

    return function cleanup(){window.removeEventListener('resize',fit);timers.forEach(clearTimeout);root.innerHTML='';};
  }

  return{
    t:TMK,
    modes:['mulc','mulc2'],   // the אַלּוּפָה category's multiplication game (+ אַלּוּפָה 2: products 18..30)
    aidsReveal:'always',      // the exercise reveals its OWN aid on a mistake (line/chain, alternating) — no try-first lock
    make(mode){ return mode==='mulc'?makePool(12):mode==='mulc2'?makePoolHard(12):[]; },
    mount,
  };
})();
