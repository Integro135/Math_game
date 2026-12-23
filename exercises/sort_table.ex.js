/* ── "טַבְלַת מִיּוּן" — sort numbers into a table of CROSSING rules (🗂️) ─────────
   The sorting table of the 2nd-grade workbook, asked for by the user on
   2026-12-23 for אַלּוּפָה 2 (mulc2), and the same day for אַלּוּפָה (mulc) too: two rules across the top (סִפְרַת הָעֲשָׂרוֹת
   הִיא 6 / סִפְרַת הַיְחִידוֹת הִיא 6), two rules down the right side (מִסְפָּרִים
   קְטַנִּים מִ-65 / גְּדוֹלִים מִ-65), and eight numbers to drag into the four
   places — two each. A place takes a number that obeys BOTH its column rule
   AND its row rule; reading that crossing is the hard part of the exercise,
   so the card's help is built around it:

   • ALWAYS (it explains the table, it gives no answer) — the CROSSING: point
     at a place (drag a number over it, hover it, or tap it) and its column
     rule (blue) and its row rule (orange) light up, a blue band runs down the
     column and an orange band along the row, the place where they meet turns
     half blue / half orange, and the caption under the table reads
     "כָּאן צָרִיךְ גַּם [blue rule] וְגַם [orange rule]". Tapping a rule lights its whole
     column / row. 💡 in the corner walks the four places one by one; it plays
     by itself the first time the card is ever seen (localStorage stDemoSeen).
   • AFTER THE 1ST MISTAKE — which rule broke: the numbers in a wrong place
     turn red and stay there; the first one is explained at once and a tap on
     any red number explains that one — ✓ / ✗ on each of the two rules of its
     place, and the reason ("בְּ-56 סִפְרַת הָעֲשָׂרוֹת הִיא 5"). A number picked up
     from the tray shows its two digits by name.
   • AFTER THE 2ND MISTAKE — number → place: picking any number lights ITS
     column rule and ITS row rule, and the place where they meet glows; a
     number held over a place gets ✓ / ✗ on both rules.

   She places ALL the numbers and presses ✓ (the place-all-then-check rhythm
   of the workbook). A wrong ✓ logs ONE mistake however many numbers are
   wrong; the right ones lock green. ✓ while a number is still in the tray, or
   while a red number has not been moved, only nudges (no penalty). Scoring is
   the host's try-first ladder (100 / 67 / 0).

   Moving a number: DRAG it (pointer-drag + ghost, the word_match pattern), or
   tap it and then tap a place. A placed number can be dragged / tapped to
   another place or back to the tray; a full place refuses a third number.

   Generator: one digit D (3..7) for the two digit rules and a bound N inside
   D's own ten (D2..D7, never DD) for the two size rules. Two numbers per
   place; a number with BOTH digits D is never offered (it would fit two
   columns), nor is the bound itself. Where it can, a place holds the REVERSED
   digits of a number from the place beside it (67 ↔ 76, 63 ↔ 36) — the trap
   of the workbook page. Half the cards are TRANSPOSED (the size rules on top,
   the digit rules at the side) and the order of each pair of rules is
   shuffled, so the headers have to be read every time.

   Self-contained interactive type, mounted by core.js _colxMount into
   #colx-root; self-checks via api.solved()/api.wrong(). Problem shape:
   { t:TST, cols:[rule,rule], rows:[rule,rule], nums:[…shuffled], a: how many }
   with rule = { k:'tens'|'units'|'lt'|'gt', n }. 'tbl' is the manual-tester
   handle (and the direct setMode handle). */
window.EXERCISES=window.EXERCISES||{};window.EXERCISES.types=window.EXERCISES.types||{};
window.EXERCISES.types.sort_table=(()=>{

  const sh=a=>{for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
  const span=(a,b)=>{const o=[];for(let v=a;v<=b;v++)o.push(v);return o;};
  const asc=a=>a.slice().sort((x,y)=>x-y);
  const nb=(pre,n)=>'<span class="st-nb">'+pre+'<b>'+n+'</b></span>';   // "מִ-65" must never wrap after the hyphen

  /* THE RULES. test = does v obey it; head = the header text; chip = the short
     text of the caption; why = the plain fact about v that decides it. */
  const RULES={
    tens: {test:(v,n)=>((v/10)|0)===n, head:n=>'סִפְרַת הָעֲשָׂרוֹת '+nb('הִיא ',n),  chip:n=>'סִפְרַת הָעֲשָׂרוֹת הִיא '+n,
           why:v=>'בְּ-'+v+' סִפְרַת הָעֲשָׂרוֹת הִיא '+((v/10)|0)},
    units:{test:(v,n)=>v%10===n,       head:n=>'סִפְרַת הַיְחִידוֹת '+nb('הִיא ',n), chip:n=>'סִפְרַת הַיְחִידוֹת הִיא '+n,
           why:v=>'בְּ-'+v+' סִפְרַת הַיְחִידוֹת הִיא '+(v%10)},
    lt:   {test:(v,n)=>v<n,            head:n=>'מִסְפָּרִים קְטַנִּים '+nb('מִ-',n),    chip:n=>'קָטָן מִ-'+n,
           why:(v,n)=>v+(v<n?' קָטָן מִ-':' גָּדוֹל מִ-')+n},
    gt:   {test:(v,n)=>v>n,            head:n=>'מִסְפָּרִים גְּדוֹלִים '+nb('מִ-',n),   chip:n=>'גָּדוֹל מִ-'+n,
           why:(v,n)=>v+(v<n?' קָטָן מִ-':' גָּדוֹל מִ-')+n},
  };
  const obeys=(r,v)=>RULES[r.k].test(v,r.n);
  // the place (row*2 + column) a number belongs to, −1 when it fits no place
  function cellOf(p,v){
    const r=p.rows.findIndex(x=>obeys(x,v)), c=p.cols.findIndex(x=>obeys(x,v));
    return r<0||c<0?-1:r*2+c;
  }

  /* THE GENERATOR — see the header. The digits rotate through a no-repeat queue. */
  let _dq=[];
  function makeCard(){
    if(!_dq.length)_dq=sh([3,4,5,6,7]);
    const D=_dq.pop(), DD=D*11;
    const N=sh(span(D*10+2,D*10+7).filter(v=>v!==DD))[0];
    const rev=v=>(v%10)*10+((v/10)|0);
    // two numbers of the D-ten on one side of N, and two "units digit D" numbers
    // on the same side — one of them, where it exists, a tens-number reversed
    const side=(tensPool,unitsPool)=>{
      const tens=sh(tensPool.slice()).slice(0,2);
      const trap=sh(tens.map(rev).filter(v=>unitsPool.includes(v)))[0];
      const rest=sh(unitsPool.filter(v=>v!==trap));
      return tens.concat(trap!=null?[trap,rest[0]]:rest.slice(0,2));
    };
    const nums=side(span(D*10,N-1).filter(v=>v!==DD),span(1,D-1).map(x=>x*10+D))
       .concat(side(span(N+1,D*10+9).filter(v=>v!==DD),span(D+1,9).map(x=>x*10+D)));
    const digit=sh([{k:'tens',n:D},{k:'units',n:D}]), size=sh([{k:'lt',n:N},{k:'gt',n:N}]);
    const flip=Math.random()<0.5;                    // transposed: the size rules across the top
    return{t:TST,cols:flip?size:digit,rows:flip?digit:size,nums:sh(nums),a:nums.length};
  }

  const CSS=`
  .st-root{position:relative;display:flex;flex-direction:column;align-items:center;gap:11px;width:100%;--st-c:#6ec6ff;--st-r:#ffb35c}
  .st-root *{box-sizing:border-box}
  .st-q{font-family:'Fredoka One',cursive;font-size:1.2rem;color:var(--skin-text,#fff);text-align:center;
    line-height:1.5;direction:rtl;padding:0 8px;text-shadow:0 0 12px rgba(160,190,255,.35)}
  .st-grid{display:grid;direction:rtl;grid-template-columns:minmax(88px,118px) 1fr 1fr;gap:8px;width:100%;max-width:470px}
  .st-corner{align-self:center;justify-self:center;width:46px;height:46px;border-radius:50%;cursor:pointer;font-size:1.45rem;line-height:1;
    background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.5);box-shadow:0 3px 8px rgba(0,0,0,.25);padding:0;
    animation:stGlow 2.2s ease-in-out infinite}
  .st-corner:active{transform:scale(.93)}
  @keyframes stGlow{0%,100%{box-shadow:0 3px 8px rgba(0,0,0,.25)}50%{box-shadow:0 3px 8px rgba(0,0,0,.25),0 0 14px 3px rgba(255,230,120,.75)}}
  .st-head{position:relative;display:flex;align-items:center;justify-content:center;text-align:center;direction:rtl;
    font-family:'Fredoka One',cursive;font-size:1rem;line-height:1.4;padding:8px 8px;border-radius:14px;cursor:pointer;
    user-select:none;-webkit-user-select:none;border:2px solid rgba(255,255,255,.7);box-shadow:0 3px 8px rgba(0,0,0,.22);
    transition:transform .2s,opacity .2s,box-shadow .2s}
  .st-head b{font-weight:400;font-size:1.15em}
  .st-nb{white-space:nowrap}
  .st-ch{background:linear-gradient(160deg,#d9f0ff,#6ec6ff);color:#0b2a4a;min-height:58px}
  .st-rh{background:linear-gradient(160deg,#ffe9c9,#ffb35c);color:#4a2c00}
  .st-grid.st-on .st-head:not(.st-lit){opacity:.45}
  .st-ch.st-lit{transform:scale(1.04);box-shadow:0 0 0 3px #fff,0 0 18px 5px var(--st-c);z-index:2}
  .st-rh.st-lit{transform:scale(1.04);box-shadow:0 0 0 3px #fff,0 0 18px 5px var(--st-r);z-index:2}
  /* the arrow of a lit rule points INTO the table: down from a column rule, left from a row rule */
  .st-head.st-lit::before{content:'';position:absolute;width:0;height:0;filter:drop-shadow(0 0 3px rgba(0,0,0,.45))}
  .st-ch.st-lit::before{bottom:-14px;left:50%;margin-left:-9px;border-left:9px solid transparent;border-right:9px solid transparent;
    border-top:11px solid #fff;animation:stBobY .6s ease-in-out infinite alternate}
  .st-rh.st-lit::before{left:-14px;top:50%;margin-top:-9px;border-top:9px solid transparent;border-bottom:9px solid transparent;
    border-right:11px solid #fff;animation:stBobX .6s ease-in-out infinite alternate}
  @keyframes stBobY{to{translate:0 4px}}
  @keyframes stBobX{to{translate:-4px 0}}
  .st-head.st-yes::after,.st-head.st-no::after{position:absolute;top:-11px;left:-9px;width:27px;height:27px;border-radius:50%;
    line-height:27px;text-align:center;font:900 1rem Arial,sans-serif;color:#fff;box-shadow:0 2px 6px rgba(0,0,0,.35);z-index:3}
  .st-head.st-yes::after{content:'✓';background:#2fa257}
  .st-head.st-no::after{content:'✗';background:#ff4d6d}
  .st-cell{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;min-height:66px;padding:8px 6px;
    border-radius:14px;direction:ltr;cursor:pointer;background:rgba(255,255,255,.10);border:2px solid rgba(255,255,255,.3);
    transition:background .2s,border-color .2s,box-shadow .2s}
  .st-cell.st-colband{background:rgba(110,198,255,.24);border-color:rgba(110,198,255,.75)}
  .st-cell.st-rowband{background:rgba(255,179,92,.24);border-color:rgba(255,179,92,.75)}
  /* where the two bands meet: half the column's blue, half the row's orange */
  .st-cell.st-cross{background:linear-gradient(135deg,rgba(110,198,255,.62) 0 50%,rgba(255,179,92,.62) 50% 100%);
    border-color:#fff;box-shadow:0 0 0 2px #fff,0 0 18px 3px rgba(255,255,255,.55)}
  .st-cell.st-full{animation:stShake .36s 2}
  .st-slot,.st-home{width:58px;height:46px;flex:none;border-radius:12px;display:flex;align-items:center;justify-content:center}
  .st-slot{border:2px dashed rgba(255,255,255,.5)}
  .st-home{border:2px dashed rgba(255,255,255,.2)}
  .st-tray{display:grid;grid-template-columns:repeat(4,58px);gap:8px;direction:ltr;padding:9px 12px;border-radius:16px;
    background:rgba(0,0,0,.18);border:2px solid rgba(255,255,255,.12)}
  .st-tray.st-nudge{animation:stShake .36s 2}
  .st-tile{position:relative;width:58px;height:46px;flex:none;margin:-2px;padding:0;border-radius:12px;cursor:grab;
    font-family:'Fredoka One',cursive;font-size:1.45rem;line-height:1;color:#2a2050;direction:ltr;
    background:linear-gradient(170deg,#fff,#e6e9ff);border:2px solid #c3caf5;box-shadow:0 3px 0 rgba(0,0,0,.25);
    touch-action:none;user-select:none;-webkit-user-select:none;
    transition:transform .15s,box-shadow .2s,border-color .2s,opacity .2s}
  .st-tile::after{position:absolute;top:-9px;right:-9px;width:22px;height:22px;border-radius:50%;
    font:900 .8rem/22px Arial,sans-serif;text-align:center;color:#fff}
  .st-tile.st-sel{border-color:var(--skin-accent,#ffd27d);transform:translateY(-3px);
    box-shadow:0 0 0 3px var(--skin-accent,#ffd27d),0 0 16px 2px rgba(255,210,125,.8)}
  .st-tile.st-lift{opacity:.28}
  .st-tile.st-ok{background:linear-gradient(170deg,#effff3,#bdf0cd);border-color:#2fa257;color:#145c2e;cursor:default;box-shadow:none}
  .st-tile.st-ok::after{content:'✓';background:#2fa257}
  .st-tile.st-bad{background:linear-gradient(170deg,#fff3f5,#ffcdd6);border-color:#ff4d6d;color:#a3122c;animation:stShake .36s 2}
  .st-tile.st-bad::after{content:'✗';background:#ff4d6d}
  @keyframes stShake{0%,100%{translate:0}25%{translate:-6px 0}75%{translate:6px 0}}
  .st-ghost{position:fixed;z-index:9999;pointer-events:none;width:58px;height:46px;display:flex;align-items:center;justify-content:center;
    transform:translate(-50%,-50%) rotate(-5deg) scale(1.14);border-radius:12px;direction:ltr;
    font-family:'Fredoka One',cursive;font-size:1.45rem;line-height:1;color:#2a2050;background:#fff;
    border:2px solid var(--skin-accent,#ffd27d);box-shadow:0 12px 26px rgba(0,0,0,.45)}
  .st-cap{min-height:3.5em;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:5px 7px;direction:rtl;
    font-family:'Fredoka One',cursive;font-size:1rem;line-height:1.45;color:var(--skin-text,#fff);text-align:center;padding:0 6px;max-width:500px}
  .st-idle{opacity:.72;font-size:.9rem}
  .st-chip{display:inline-block;padding:2px 11px;border-radius:999px;font-size:.95rem;white-space:nowrap;border:2px solid rgba(255,255,255,.8)}
  .st-chip.st-cc{background:#6ec6ff;color:#0b2a4a}
  .st-chip.st-rc{background:#ffb35c;color:#4a2c00}
  .st-chip i{font-style:normal;font-family:Arial,sans-serif;font-weight:900;margin-inline-start:5px}
  .st-chip.st-y i{color:#0b6b2c}
  .st-chip.st-x i{color:#b3122c}
  .st-and{color:var(--skin-accent,#ffd27d);font-size:1.12rem}
  .st-capn{display:inline-block;background:#fff;color:#2a2050;border-radius:10px;padding:0 9px;font-size:1.12rem;direction:ltr}
  .st-why{flex-basis:100%;font-size:.93rem}
  .st-btn{font-family:'Fredoka One',cursive;font-size:1.2rem;border-radius:14px;padding:11px 26px;cursor:pointer;color:#fff;
    background:linear-gradient(160deg,#86E29B,#2FA257 85%);border:2px solid rgba(255,255,255,.5);box-shadow:0 3px 0 rgba(0,0,0,.28)}
  .st-btn:active{transform:translateY(2px);box-shadow:0 1px 0 rgba(0,0,0,.28)}
  .st-btn:disabled{opacity:.4;cursor:default;box-shadow:none}
  .st-btn.st-go{animation:stGo 1s ease-in-out infinite}
  @keyframes stGo{50%{box-shadow:0 3px 0 rgba(0,0,0,.28),0 0 18px 6px rgba(134,226,155,.95)}}   /* a glow, not a size change: the button must stay put under her finger */
  @media(min-width:700px){ .st-tray{grid-template-columns:repeat(8,58px)} }
  @media(max-width:480px){
    .st-q{font-size:1.05rem} .st-grid{gap:6px;grid-template-columns:minmax(74px,92px) 1fr 1fr}
    .st-head{font-size:.84rem;padding:6px 5px} .st-ch{min-height:50px} .st-cell{min-height:56px;gap:6px;padding:6px 4px}
    .st-slot,.st-home,.st-tile,.st-ghost{width:48px;height:40px} .st-tile,.st-ghost{font-size:1.2rem}
    .st-tray{grid-template-columns:repeat(4,48px);gap:7px;padding:8px 10px}
    .st-cap{font-size:.9rem} .st-chip{font-size:.85rem;padding:1px 8px} .st-corner{width:40px;height:40px;font-size:1.25rem}
  }`;
  function injectStyle(){
    if(document.getElementById('st-style'))return;
    const st=document.createElement('style');st.id='st-style';st.textContent=CSS;document.head.appendChild(st);
  }

  const DEMO_STEP=1500;      // ms a place stays lit while 💡 walks the table
  let _uid=0;
  function mount(ctx){
    injectStyle();
    const {root,api}=ctx, p0=ctx.p||{};
    const p={cols:(p0.cols&&p0.cols.length===2)?p0.cols:[{k:'tens',n:6},{k:'units',n:6}],
             rows:(p0.rows&&p0.rows.length===2)?p0.rows:[{k:'lt',n:65},{k:'gt',n:65}]};
    const nums=(p0.nums&&p0.nums.length)?p0.nums.slice():[96,64,56,63,26,67,69,76];
    const want=v=>cellOf(p,v);
    const perCell=[0,1,2,3].map(c=>nums.filter(v=>want(v)===c).length), slotsN=Math.max(1,...perCell);
    const uid=++_uid;
    const timers=[];const later=(fn,ms)=>{const t=setTimeout(fn,ms);timers.push(t);return t;};
    const hint=msg=>{const h=document.getElementById('hint');if(h)h.textContent=msg;};
    const HINT0='🗂️ גִּרְרִי כָּל מִסְפָּר לַמָּקוֹם שֶׁלּוֹ בַּטַּבְלָה — וְלַחֲצִי ✓';

    const headHtml=r=>'<span>'+RULES[r.k].head(r.n)+'</span>';   // ONE child: .st-head is a flex box, and loose text beside the number-span would lose its space
    const cellHtml=i=>'<div class="st-cell" data-cell="'+i+'" data-r="'+(i>>1)+'" data-c="'+(i&1)+'">'+
      span(1,slotsN).map(()=>'<span class="st-slot"></span>').join('')+'</div>';
    root.innerHTML=
      '<div class="st-root" id="st-root-'+uid+'">'+
        '<div class="st-q">גִּרְרִי אֶת הַמִּסְפָּרִים לַמְּקוֹמוֹת הַמַּתְאִימִים בַּטַּבְלָה</div>'+
        '<div class="st-grid">'+
          '<button class="st-corner" type="button" aria-label="אֵיךְ קוֹרְאִים אֶת הַטַּבְלָה?" title="אֵיךְ קוֹרְאִים אֶת הַטַּבְלָה?">💡</button>'+
          '<div class="st-head st-ch" data-c="0">'+headHtml(p.cols[0])+'</div>'+
          '<div class="st-head st-ch" data-c="1">'+headHtml(p.cols[1])+'</div>'+
          '<div class="st-head st-rh" data-r="0">'+headHtml(p.rows[0])+'</div>'+cellHtml(0)+cellHtml(1)+
          '<div class="st-head st-rh" data-r="1">'+headHtml(p.rows[1])+'</div>'+cellHtml(2)+cellHtml(3)+
        '</div>'+
        '<div class="st-cap" aria-live="polite"></div>'+
        '<div class="st-tray">'+nums.map(v=>
          '<span class="st-home" data-v="'+v+'"><button class="st-tile" type="button" data-v="'+v+'">'+v+'</button></span>').join('')+'</div>'+
        '<button class="st-btn" type="button" aria-label="בְּדִיקָה">✓</button>'+
      '</div>';
    const $=s=>root.querySelector(s), $$=s=>[...root.querySelectorAll(s)];
    const box=$('.st-root'), grid=$('.st-grid'), capEl=$('.st-cap'), tray=$('.st-tray'), chk=$('.st-btn');
    const cells=$$('.st-cell'), colHead=$$('.st-ch'), rowHead=$$('.st-rh'), heads=colHead.concat(rowHead);
    const tileOf=v=>root.querySelector('.st-tile[data-v="'+v+'"]'), homeOf=v=>root.querySelector('.st-home[data-v="'+v+'"]');
    hint(HINT0);

    /* STATE — at: the place of every number (−1 = the tray); ok: locked green
       after a check; bad: in a wrong place since the last check (red until moved) */
    const at=new Map(nums.map(v=>[v,-1])), ok=new Set(), bad=new Set();
    let sel=null, pin=null, mistakes=0, done=false, demoOn=false, demoT=[], swallowClick=false;

    /* THE CROSSING — paint one "view" of the table:
         {cell}             a place: its two rules lit, the bands, the meeting place
         {cell,v,verdict}   …and ✓ / ✗ for the number v on each of the two rules
         {c} / {r}          one rule: its whole column / row
         {num:v}            a number: ITS column rule and ITS row rule, and where they meet
         {digits:v}         a number: its two digits by name (caption only)
       null clears the table and puts the standing tip in the caption. */
    const chip=(rule,isCol,yes)=>'<span class="st-chip '+(isCol?'st-cc':'st-rc')+(yes==null?'':yes?' st-y':' st-x')+'">'+
      RULES[rule.k].chip(rule.n)+(yes==null?'':'<i>'+(yes?'✓':'✗')+'</i>')+'</span>';
    const capN=v=>'<span class="st-capn">'+v+'</span>';
    const AND='<span class="st-and">וְגַם</span>';
    function paint(vw){
      heads.forEach(h=>h.classList.remove('st-lit','st-yes','st-no'));
      cells.forEach(c=>c.classList.remove('st-colband','st-rowband','st-cross'));
      grid.classList.toggle('st-on',!!vw&&vw.digits==null);
      if(!vw){capEl.innerHTML='<span class="st-idle">💡 לַחֲצִי עַל מָקוֹם בַּטַּבְלָה כְּדֵי לִרְאוֹת מָה נִכְנָס בּוֹ</span>';return;}
      if(vw.digits!=null){
        capEl.innerHTML=capN(vw.digits)+'<span>'+RULES.tens.why(vw.digits)+' · '+RULES.units.why(vw.digits).replace('בְּ-'+vw.digits+' ','')+'</span>';
        return;
      }
      let c=vw.c!=null?vw.c:-1, r=vw.r!=null?vw.r:-1;
      if(vw.cell!=null){r=vw.cell>>1;c=vw.cell&1;}
      if(vw.num!=null){const w=want(vw.num);r=w>>1;c=w&1;}
      if(c>=0){colHead[c].classList.add('st-lit');cells.forEach(x=>{if(+x.dataset.c===c)x.classList.add('st-colband');});}
      if(r>=0){rowHead[r].classList.add('st-lit');cells.forEach(x=>{if(+x.dataset.r===r)x.classList.add('st-rowband');});}
      if(c>=0&&r>=0)cells[r*2+c].classList.add('st-cross');
      if(vw.num!=null){
        capEl.innerHTML=capN(vw.num)+chip(p.cols[c],true)+AND+chip(p.rows[r],false)+'<span class="st-why">שִׂימִי אוֹתוֹ בַּמָּקוֹם שֶׁבּוֹ הַטּוּר וְהַשּׁוּרָה נִפְגָּשִׁים</span>';
      }else if(vw.verdict){
        const cy=obeys(p.cols[c],vw.v), ry=obeys(p.rows[r],vw.v);
        colHead[c].classList.add(cy?'st-yes':'st-no');rowHead[r].classList.add(ry?'st-yes':'st-no');
        const why=[];
        if(!cy)why.push(RULES[p.cols[c].k].why(vw.v,p.cols[c].n));
        if(!ry)why.push(RULES[p.rows[r].k].why(vw.v,p.rows[r].n));
        capEl.innerHTML=capN(vw.v)+'<span>כָּאן:</span>'+chip(p.cols[c],true,cy)+chip(p.rows[r],false,ry)+
          '<span class="st-why">'+(why.length?why.join(' · '):'מַתְאִים לִשְׁנֵיהֶם — זֶה הַמָּקוֹם שֶׁלּוֹ!')+'</span>';
      }else if(c>=0&&r>=0){
        capEl.innerHTML='<span>כָּאן צָרִיךְ <span class="st-and">גַּם</span></span>'+chip(p.cols[c],true)+AND+chip(p.rows[r],false);
      }else if(c>=0){
        capEl.innerHTML='<span>כָּל הַטּוּר הַזֶּה:</span>'+chip(p.cols[c],true);
      }else{
        capEl.innerHTML='<span>כָּל הַשּׁוּרָה הַזֹּאת:</span>'+chip(p.rows[r],false);
      }
    }
    paint(null);

    /* 💡 the walk through the four places — each lights its two rules in turn.
       Any touch of the card stops it. */
    function stopDemo(){
      if(!demoOn)return;
      demoOn=false;demoT.forEach(clearTimeout);demoT=[];paint(pin);
    }
    function playDemo(){
      stopDemo();demoOn=true;
      [0,1,2,3].forEach((c,i)=>demoT.push(setTimeout(()=>{if(demoOn)paint({cell:c});},i*DEMO_STEP)));
      demoT.push(setTimeout(()=>{demoOn=false;demoT=[];paint(pin);},4*DEMO_STEP));
      try{localStorage.setItem('stDemoSeen','1');}catch(e){}
    }

    /* MOVING a number */
    const freeSlot=cell=>[...cells[cell].querySelectorAll('.st-slot')].find(s=>!s.firstElementChild)||null;
    function setSel(v){
      if(sel!=null){const t=tileOf(sel);if(t)t.classList.remove('st-sel');}
      sel=v;
      if(v!=null)tileOf(v).classList.add('st-sel');
    }
    function unmark(v){bad.delete(v);tileOf(v).classList.remove('st-bad');}
    // into a place; false when the place is full
    function place(v,cell){
      if(at.get(v)===cell)return true;
      const s=freeSlot(cell);
      if(!s)return false;
      s.appendChild(tileOf(v));at.set(v,cell);unmark(v);
      return true;
    }
    function goHome(v){homeOf(v).appendChild(tileOf(v));at.set(v,-1);unmark(v);}
    function progress(){
      const left=nums.filter(v=>at.get(v)<0).length;
      chk.classList.toggle('st-go',!left&&!bad.size);
      hint(left?HINT0:bad.size?'הַעֲבִירִי גַּם אֶת שְׁאָר הַמִּסְפָּרִים הָאֲדֻמִּים 💗':'כָּל הַמִּסְפָּרִים בַּטַּבְלָה — לַחֲצִי ✓ לִבְדִיקָה!');
    }
    function drop(v,cell){
      if(at.get(v)!==cell&&!place(v,cell)){
        const c=cells[cell];c.classList.remove('st-full');void c.offsetWidth;c.classList.add('st-full');
        hint('אֵין כָּאן מָקוֹם פָּנוּי — הוֹצִיאִי קֹדֶם מִסְפָּר אַחֵר 💗');
        return false;
      }
      progress();return true;
    }
    // what picking a number up shows — the help grows with the mistakes (see the header)
    function viewOf(v){
      const cell=at.get(v);
      if(cell>=0&&bad.has(v))return{cell,v,verdict:true};
      if(mistakes>=2)return{num:v};
      if(cell>=0)return{cell};
      return mistakes>=1?{digits:v}:null;
    }
    // what pointing at a place shows while the number v is held (v may be null)
    const hoverView=(cell,v)=>v!=null&&mistakes>=2?{cell,v,verdict:true}:{cell};

    function check(){
      const left=nums.filter(v=>at.get(v)<0).length;
      if(left){
        tray.classList.remove('st-nudge');void tray.offsetWidth;tray.classList.add('st-nudge');
        hint(left===1?'נִשְׁאַר עוֹד מִסְפָּר אֶחָד — הַנִּיחִי גַּם אוֹתוֹ בַּטַּבְלָה, וְאָז ✓ 💗'
                     :'נִשְׁאֲרוּ עוֹד '+left+' מִסְפָּרִים — הַנִּיחִי אֶת כֻּלָּם בַּטַּבְלָה, וְאָז ✓ 💗');
        return;
      }
      if(bad.size){hint('הַמִּסְפָּרִים הָאֲדֻמִּים עֲדַיִן לֹא בַּמָּקוֹם שֶׁלָּהֶם — הַעֲבִירִי אוֹתָם קֹדֶם 💗');return;}
      setSel(null);chk.classList.remove('st-go');
      const wrong=nums.filter(v=>at.get(v)!==want(v));
      nums.forEach(v=>{if(at.get(v)===want(v)){ok.add(v);tileOf(v).classList.add('st-ok');}});
      if(!wrong.length){
        done=true;chk.disabled=true;pin=null;paint(null);
        capEl.innerHTML='<span>🎉 כָּל מִסְפָּר בַּמָּקוֹם שֶׁלּוֹ — גַּם לְפִי הַטּוּר וְגַם לְפִי הַשּׁוּרָה!</span>';
        hint('🎉 נָכוֹן! כָּל הַמִּסְפָּרִים בַּמָּקוֹם שֶׁלָּהֶם בַּטַּבְלָה');
        api.solved();
        return;
      }
      mistakes++;
      wrong.forEach(v=>{bad.add(v);tileOf(v).classList.add('st-bad');});
      api.wrong(asc(wrong).join(', '));
      // explain the first red number (reading order) straight away
      const first=wrong.slice().sort((x,y)=>at.get(x)-at.get(y))[0];
      pin={cell:at.get(first),v:first,verdict:true};paint(pin);
      hint(mistakes===1
        ?'הַמִּסְפָּרִים הָאֲדֻמִּים לֹא בַּמָּקוֹם שֶׁלָּהֶם. לַחֲצִי עַל מִסְפָּר אָדֹם כְּדֵי לִרְאוֹת לָמָּה — וְהַעֲבִירִי אוֹתוֹ 💗'
        :'עַכְשָׁו לְחִיצָה עַל מִסְפָּר מַרְאָה אֶת הַטּוּר וְאֶת הַשּׁוּרָה שֶׁלּוֹ — שִׂימִי אוֹתוֹ בַּמָּקוֹם שֶׁבּוֹ הֵם נִפְגָּשִׁים 💗');
    }

    /* TAPS — one delegated listener. A tap on a number picks it up (again: puts
       it down); with a number picked up, a tap on a place moves it there and a
       tap on the tray sends it back. With nothing picked up, a tap on a place /
       a rule shows its crossing (again: hides it). */
    function onClick(e){
      if(done)return;
      if(swallowClick)return;                       // the click the browser fires as a real drag ends
      const T=e.target, q=s=>T.closest&&T.closest(s);
      if(q('.st-corner')){playDemo();return;}
      stopDemo();
      if(q('.st-btn')){check();return;}
      const tile=q('.st-tile'), v=tile?+tile.dataset.v:null;
      if(tile&&!ok.has(v)){
        if(sel===v){setSel(null);pin=null;}
        else{setSel(v);pin=viewOf(v);}
        paint(pin);return;
      }
      const cellEl=q('.st-cell');
      if(cellEl){
        const cell=+cellEl.dataset.cell;
        if(sel!=null){const mv=sel;if(drop(mv,cell)){setSel(null);pin=null;paint(null);}return;}
        pin=pin&&pin.cell===cell&&pin.v==null?null:{cell};paint(pin);return;
      }
      const head=q('.st-head');
      if(head){
        const vw=head.dataset.c!=null?{c:+head.dataset.c}:{r:+head.dataset.r};
        pin=pin&&pin.cell==null&&pin.c===vw.c&&pin.r===vw.r?null:vw;paint(pin);return;
      }
      if(q('.st-tray')&&sel!=null&&at.get(sel)>=0){goHome(sel);setSel(null);pin=null;paint(null);progress();}
    }
    box.addEventListener('click',onClick);
    // desktop: hovering a place shows its crossing (touch gets it from a tap or a drag)
    cells.forEach((c,i)=>{
      c.addEventListener('mouseenter',()=>{if(!done&&!demoOn&&!drag)paint(hoverView(i,sel));});
      c.addEventListener('mouseleave',()=>{if(!done&&!demoOn&&!drag)paint(pin);});
    });

    /* DRAG — the word_match pattern: window-level move / up, one owned ghost,
       every exit through endDrag(), the drag pinned to its pointerId. While the
       number is over a place the crossing of that place is lit. */
    let drag=null, ghost=null;
    function killGhost(){
      ghost=null;
      document.querySelectorAll('.st-ghost').forEach(g=>g.remove());
    }
    function endDrag(){
      const d=drag;drag=null;killGhost();
      if(d&&d.el)d.el.classList.remove('st-lift');
      return d||{};
    }
    const inRect=(el,x,y,m)=>{const r=el.getBoundingClientRect();return x>=r.left-m&&x<=r.right+m&&y>=r.top-m&&y<=r.bottom+m;};
    const overCell=(x,y)=>cells.findIndex(c=>inRect(c,x,y,3));
    const mine=e=>drag&&e.pointerId===drag.id;
    function onDown(e){
      if(done||drag)return;
      const t=e.target.closest&&e.target.closest('.st-tile');
      if(!t||!box.contains(t)||ok.has(+t.dataset.v))return;
      const r=t.getBoundingClientRect();
      drag={id:e.pointerId,v:+t.dataset.v,el:t,sx:e.clientX,sy:e.clientY,moved:false,over:-2,
            ox:e.clientX-(r.left+r.width/2),oy:e.clientY-(r.top+r.height/2)};
    }
    function onMove(e){
      if(!mine(e))return;
      if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<6)return;
      if(!drag.moved){
        drag.moved=true;stopDemo();setSel(null);pin=null;
        ghost=document.createElement('div');ghost.className='st-ghost';ghost.textContent=drag.v;
        ghost.dataset.pid=String(drag.id);document.body.appendChild(ghost);
        drag.el.classList.add('st-lift');
      }
      ghost.style.left=(e.clientX-drag.ox)+'px';ghost.style.top=(e.clientY-drag.oy)+'px';
      const c=overCell(e.clientX,e.clientY);
      if(c!==drag.over){drag.over=c;paint(c>=0?hoverView(c,drag.v):mistakes>=2?{num:drag.v}:null);}
      e.preventDefault();
    }
    function onUp(e){
      if(!mine(e))return;
      const d=endDrag();
      if(!d.moved)return;                 // a tap — the click listener takes it
      // a mouse drag ends in a click on whatever both ends share (the place, the
      // card) — it comes before any timer, so swallow exactly that one
      swallowClick=true;later(()=>{swallowClick=false;},0);
      const c=overCell(e.clientX,e.clientY);
      if(c>=0)drop(d.v,c);
      else if(inRect(tray,e.clientX,e.clientY,8)&&at.get(d.v)>=0){goHome(d.v);progress();}
      paint(null);                        // dropped anywhere else: it stays where it was
    }
    function onCancel(e){if(mine(e)){endDrag();paint(pin);}}
    function onBlur(){if(drag){endDrag();paint(pin);}}
    box.addEventListener('pointerdown',onDown);
    window.addEventListener('pointermove',onMove);
    window.addEventListener('pointerup',onUp);
    window.addEventListener('pointercancel',onCancel);
    window.addEventListener('blur',onBlur);
    killGhost();                          // never inherit a stray ghost from a past card

    // the first time this card is ever seen, the table introduces itself
    let seen=true;try{seen=!!localStorage.getItem('stDemoSeen');}catch(e){}
    if(!seen)later(()=>{if(!done&&!drag&&sel==null&&!pin)playDemo();},700);

    return function cleanup(){
      window.removeEventListener('pointermove',onMove);
      window.removeEventListener('pointerup',onUp);
      window.removeEventListener('pointercancel',onCancel);
      window.removeEventListener('blur',onBlur);
      killGhost();demoT.forEach(clearTimeout);timers.forEach(clearTimeout);
      root.innerHTML='';
    };
  }

  return{
    t:TST,
    modes:['tbl','mulc','mulc2'],
    aidsReveal:'always',            // no host aid — the card's own help is the crossing of the two rules
    make(mode){
      if(mode==='mulc'||mode==='mulc2')return[makeCard()];   // the same card in both champion games
      if(mode==='tbl')return span(1,5).map(makeCard);      // tester: one card for every digit
      return[];
    },
    _cellOf:cellOf,                 // test hooks
    _resetRotation(){_dq=[];},
    _obeys:obeys,
    mount,
  };
})();
