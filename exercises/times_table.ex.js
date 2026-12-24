/* ── "לוּחַ עִם חוֹרִים" — a piece of the TIMES TABLE with four holes (🔲) ──────
   Asked for by the user on 2026-12-24 (times-table practice, idea 1 of 2; the
   other is near_fact.ex.js). Three rows × four columns of the multiplication
   table; four products are missing and six numbers wait in the tray (four right
   ones + two near misses). She fills the holes (drag, tap number → tap hole, or
   tap hole → tap number) and presses ✓.

   The table reads LEFT TO RIGHT like every × exercise of the game: the first
   factor (orange) names the row, the second (blue) names the column.

   THE HELP grows with the mistakes and never writes the missing product:
   • ALWAYS — the CROSSING (as in sort_table): pointing at a square lights its
     row number and its column number, and the caption reads "4 × 6 = ?".
   • AFTER THE 1ST MISTAKE — the NEIGHBOUR: the square before it in the table
     lights up: "4 × 5 = 20, and one more jump of 4". Wrong numbers stay red.
   • AFTER THE 2ND — the whole SKIP COUNT of the row: 4, 8, 12, 16, 20, ?

   One mistake per ✓ however many are wrong; right ones lock green. ✓ with a
   hole still empty or a red number not moved only nudges.

   Problem shape: { t:TTB, rows:[3], cols:[4], holes:[4 squares, row*4+col],
   nums:[6 shuffled], a:4 }. Two holes may hold the same product (3×4 / 4×3), so
   numbers are tracked by their INDEX in nums and judged by their value. */
window.EXERCISES=window.EXERCISES||{};window.EXERCISES.types=window.EXERCISES.types||{};
window.EXERCISES.types.times_table=(()=>{

  const sh=a=>{for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
  const span=(a,b)=>{const o=[];for(let v=a;v<=b;v++)o.push(v);return o;};
  const W=4;
  const prod=(p,c)=>p.rows[(c/W)|0]*p.cols[c%W];

  /* the square that explains a hole: the one BEFORE it in the row (one jump of
     the row's number less), else the one above it when the rows are consecutive */
  function nearOf(p,c,shown){
    const r=(c/W)|0,k=c%W;
    if(k>0&&shown(c-1))return{cell:c-1,step:p.rows[r]};
    if(r>0&&p.rows[r]-p.rows[r-1]===1&&shown(c-W))return{cell:c-W,step:p.cols[k]};
    return null;
  }

  /* THE GENERATOR. אַלּוּפָה: the tables of 2..5 and 10; אַלּוּפָה 2: up to 9.
     The row sets rotate through a no-repeat queue. */
  const ROWS={easy:[[2,3,4],[3,4,5],[2,5,10]],hard:[[4,5,6],[5,6,7],[6,7,8],[7,8,9]]};
  const q={easy:[],hard:[]};
  function makeCard(lv){
    if(!q[lv].length)q[lv]=sh(ROWS[lv].slice());
    const rows=q[lv].pop(), c0=lv==='hard'?3+((Math.random()*4)|0):1+((Math.random()*3)|0);
    const p={t:TTB,rows,cols:span(c0,c0+W-1),holes:[],nums:[],a:4};
    do{p.holes=sh(span(0,rows.length*W-1)).slice(0,4).sort((a,b)=>a-b);}
    while(!p.holes.every(c=>nearOf(p,c,x=>!p.holes.includes(x)))||new Set(p.holes.map(c=>(c/W)|0)).size<3);
    const right=p.holes.map(c=>prod(p,c));
    // near misses: a jump too many / too few, or one off
    const miss=[...new Set(p.holes.flatMap(c=>{const v=prod(p,c),r=p.rows[(c/W)|0],k=p.cols[c%W];return[v+r,v-r,v+k,v-k,v+1,v-1];}))]
      .filter(v=>v>1&&v<100&&!right.includes(v));
    p.nums=sh(right.concat(sh(miss).slice(0,2)));
    return p;
  }

  const CSS=`
  .mt-root{position:relative;display:flex;flex-direction:column;align-items:center;gap:12px;width:100%;--mt-c:#6ec6ff;--mt-r:#ffb35c}
  .mt-root *{box-sizing:border-box}
  .mt-q{font-family:'Fredoka One',cursive;font-size:1.2rem;color:var(--skin-text,#fff);text-align:center;line-height:1.5;direction:rtl}
  .mt-grid{display:grid;direction:ltr;grid-template-columns:repeat(5,64px);grid-auto-rows:52px;gap:6px}
  .mt-grid>div{display:flex;align-items:center;justify-content:center;border-radius:12px;font-family:'Fredoka One',cursive;font-size:1.4rem;
    line-height:1;user-select:none;-webkit-user-select:none;transition:box-shadow .2s,background .2s,opacity .2s}
  .mt-corner{color:var(--skin-text,#fff);opacity:.8}
  .mt-ch{background:linear-gradient(160deg,#d9f0ff,var(--mt-c));color:#0b2a4a}
  .mt-rh{background:linear-gradient(160deg,#ffe9c9,var(--mt-r));color:#4a2c00}
  .mt-on .mt-ch:not(.mt-lit),.mt-on .mt-rh:not(.mt-lit){opacity:.45}
  .mt-ch.mt-lit{box-shadow:0 0 0 3px #fff,0 0 16px 4px var(--mt-c)}
  .mt-rh.mt-lit{box-shadow:0 0 0 3px #fff,0 0 16px 4px var(--mt-r)}
  .mt-cell{background:rgba(255,255,255,.82);color:#2a2050;border:2px solid rgba(255,255,255,.6);cursor:pointer}
  .mt-cell.mt-hole{background:rgba(70,50,130,.28);border:2px dashed #fff}
  .mt-cell.mt-colband{box-shadow:inset 0 0 0 3px var(--mt-c)}
  .mt-cell.mt-rowband{box-shadow:inset 0 0 0 3px var(--mt-r)}
  .mt-cell.mt-cross{box-shadow:0 0 0 3px #fff,0 0 16px 3px rgba(255,255,255,.7);
    background:linear-gradient(135deg,var(--mt-c) 0 50%,var(--mt-r) 50% 100%)}
  .mt-cell.mt-near{box-shadow:0 0 0 3px #ffe066,0 0 16px 5px rgba(255,224,102,.9);background:#fff7cf}
  .mt-home{width:58px;height:46px;border-radius:12px;border:2px dashed rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center}
  .mt-tray{display:grid;grid-template-columns:repeat(6,58px);gap:8px;direction:ltr;padding:9px 12px;border-radius:16px;
    background:rgba(0,0,0,.18);border:2px solid rgba(255,255,255,.12)}
  .mt-nudge{animation:mtShake .36s 2}
  .mt-tile{position:relative;width:54px;height:42px;flex:none;padding:0;border-radius:11px;cursor:grab;font-family:'Fredoka One',cursive;
    font-size:1.4rem;line-height:1;color:#2a2050;background:linear-gradient(170deg,#fff,#e6e9ff);border:2px solid #c3caf5;
    box-shadow:0 3px 0 rgba(0,0,0,.25);touch-action:none;user-select:none;-webkit-user-select:none}
  .mt-tile::after{position:absolute;top:-9px;right:-9px;width:21px;height:21px;border-radius:50%;font:900 .8rem/21px Arial,sans-serif;color:#fff}
  .mt-tile.mt-sel{border-color:var(--skin-accent,#ffd27d);box-shadow:0 0 0 3px var(--skin-accent,#ffd27d),0 0 16px 2px rgba(255,210,125,.8)}
  .mt-tile.mt-lift{opacity:.28}
  .mt-tile.mt-ok{background:linear-gradient(170deg,#effff3,#bdf0cd);border-color:#2fa257;color:#145c2e;cursor:default;box-shadow:none}
  .mt-tile.mt-ok::after{content:'✓';background:#2fa257}
  .mt-tile.mt-bad{background:linear-gradient(170deg,#fff3f5,#ffcdd6);border-color:#ff4d6d;color:#a3122c;animation:mtShake .36s 2}
  .mt-tile.mt-bad::after{content:'✗';background:#ff4d6d}
  @keyframes mtShake{0%,100%{translate:0}25%{translate:-6px 0}75%{translate:6px 0}}
  .mt-ghost{position:fixed;z-index:9999;pointer-events:none;width:58px;height:46px;display:flex;align-items:center;justify-content:center;
    transform:translate(-50%,-50%) rotate(-5deg) scale(1.14);border-radius:12px;font-family:'Fredoka One',cursive;font-size:1.45rem;
    color:#2a2050;background:#fff;border:2px solid var(--skin-accent,#ffd27d);box-shadow:0 12px 26px rgba(0,0,0,.45)}
  .mt-cap{min-height:4.6em;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;
    font-family:'Fredoka One',cursive;font-size:1rem;line-height:1.4;color:var(--skin-text,#fff);text-align:center;direction:rtl}
  .mt-idle{opacity:.8;font-size:.92rem}
  .mt-eq{direction:ltr;display:inline-flex;align-items:center;gap:6px;font-size:1.2rem}
  .mt-chip{display:inline-block;padding:1px 11px;border-radius:999px;border:2px solid rgba(255,255,255,.8)}
  .mt-chip.mt-cc{background:var(--mt-c);color:#0b2a4a}.mt-chip.mt-rc{background:var(--mt-r);color:#4a2c00}
  .mt-num{display:inline-block;background:#fff7cf;color:#2a2050;border-radius:9px;padding:0 8px;direction:ltr;unicode-bidi:isolate}
  .mt-skip{direction:ltr;display:flex;flex-wrap:wrap;justify-content:center;gap:4px}
  .mt-btn{font-family:'Fredoka One',cursive;font-size:1.2rem;border-radius:14px;padding:11px 26px;cursor:pointer;color:#fff;
    background:linear-gradient(160deg,#86E29B,#2FA257 85%);border:2px solid rgba(255,255,255,.5);box-shadow:0 3px 0 rgba(0,0,0,.28)}
  .mt-btn:disabled{opacity:.4;cursor:default}
  .mt-btn.mt-go{animation:mtGo 1s ease-in-out infinite}
  @keyframes mtGo{50%{box-shadow:0 3px 0 rgba(0,0,0,.28),0 0 18px 6px rgba(134,226,155,.95)}}
  @media(max-width:480px){
    .mt-q{font-size:1.05rem}.mt-root{gap:9px}
    .mt-grid{grid-template-columns:repeat(5,52px);grid-auto-rows:44px;gap:5px}.mt-grid>div{font-size:1.2rem}
    .mt-tray{grid-template-columns:repeat(3,58px);gap:6px;padding:7px 10px}
    .mt-tile{width:46px;height:36px;font-size:1.2rem}.mt-home{height:40px}.mt-cap{font-size:.92rem}
  }`;
  function injectStyle(){
    if(document.getElementById('mt-style'))return;
    const st=document.createElement('style');st.id='mt-style';st.textContent=CSS;document.head.appendChild(st);
  }

  function mount({root,p,api}){
    injectStyle();
    const nums=p.nums, holes=p.holes, isHole=c=>holes.includes(c);
    const timers=[];const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
    const hint=m=>{const h=document.getElementById('hint');if(h)h.textContent=m;};
    const HINT0='🔲 מַלְּאִי אֶת הַחוֹרִים בְּלוּחַ הַכֶּפֶל — וְלַחֲצִי ✓';

    root.innerHTML='<div class="mt-root">'+
      '<div class="mt-q">אֵילוּ מִסְפָּרִים חֲסֵרִים בְּלוּחַ הַכֶּפֶל?</div>'+
      '<div class="mt-grid"><div class="mt-corner">×</div>'+
        p.cols.map(v=>'<div class="mt-ch">'+v+'</div>').join('')+
        p.rows.map((v,r)=>'<div class="mt-rh">'+v+'</div>'+span(r*W,r*W+W-1).map(c=>
          '<div class="mt-cell'+(isHole(c)?' mt-hole':'')+'" data-cell="'+c+'">'+(isHole(c)?'':prod(p,c))+'</div>').join('')).join('')+
      '</div><div class="mt-cap" aria-live="polite"></div>'+
      '<div class="mt-tray">'+nums.map((v,i)=>'<span class="mt-home"><button class="mt-tile" type="button" data-i="'+i+'">'+v+'</button></span>').join('')+'</div>'+
      '<button class="mt-btn" type="button" aria-label="בְּדִיקָה">✓</button></div>';
    const $=s=>root.querySelector(s), $$=s=>[...root.querySelectorAll(s)];
    const box=$('.mt-root'), grid=$('.mt-grid'), cap=$('.mt-cap'), tray=$('.mt-tray'), chk=$('.mt-btn');
    const cells=$$('.mt-cell'), ch=$$('.mt-ch'), rh=$$('.mt-rh'), tiles=$$('.mt-tile'), homes=$$('.mt-home');

    // at[i] = the hole number i sits in (−1 = the tray)
    const at=nums.map(()=>-1), ok=new Set(), bad=new Set();
    let sel=null, pin=null, mistakes=0, done=false, swallowClick=false, drag=null, ghost=null;
    const inHole=c=>at.indexOf(c);
    const known=c=>!isHole(c)||ok.has(inHole(c));          // squares whose product may be shown

    /* paint one square's crossing + the help of the current level (null = clear) */
    function paint(c){
      [...ch,...rh].forEach(e=>e.classList.remove('mt-lit'));
      cells.forEach(e=>e.classList.remove('mt-colband','mt-rowband','mt-cross','mt-near'));
      grid.classList.toggle('mt-on',c!=null);
      if(c==null){cap.innerHTML='<span class="mt-idle">💡 לַחֲצִי עַל מִשְׁבֶּצֶת כְּדֵי לִרְאוֹת אֵיזֶה תַּרְגִּיל מִסְתַּתֵּר בָּהּ</span>';return;}
      const r=(c/W)|0,k=c%W,R=p.rows[r],C=p.cols[k];
      rh[r].classList.add('mt-lit');ch[k].classList.add('mt-lit');
      cells.forEach((e,i)=>{if(i===c)e.classList.add('mt-cross');else if(((i/W)|0)===r&&i%W<k)e.classList.add('mt-rowband');else if(i%W===k&&i<c)e.classList.add('mt-colband');});
      let h='<span class="mt-eq"><span class="mt-chip mt-rc">'+R+'</span>×<span class="mt-chip mt-cc">'+C+'</span>= '+(known(c)?prod(p,c):'?')+'</span>';
      if(mistakes&&!known(c)){
        const n=nearOf(p,c,known);
        if(n){
          cells[n.cell].classList.add('mt-near');
          h+='<span>לְיַד: <span class="mt-num">'+p.rows[(n.cell/W)|0]+' × '+p.cols[n.cell%W]+' = '+prod(p,n.cell)+'</span> וְעוֹד קְפִיצָה אַחַת שֶׁל '+n.step+'</span>';
        }
        if(mistakes>1)h+='<span class="mt-skip">'+span(1,C).map(x=>'<span class="mt-num">'+(x<C?x*R:'?')+'</span>').join('')+'</span>';
      }
      cap.innerHTML=h;
    }
    paint(null);hint(HINT0);

    function setSel(i){
      if(sel!=null)tiles[sel].classList.remove('mt-sel');
      sel=i;if(i!=null)tiles[i].classList.add('mt-sel');
    }
    function unmark(i){bad.delete(i);tiles[i].classList.remove('mt-bad');}
    function goHome(i){homes[i].appendChild(tiles[i]);at[i]=-1;unmark(i);}
    const emptyN=()=>holes.filter(c=>inHole(c)<0).length;
    function progress(){
      const n=emptyN();
      chk.classList.toggle('mt-go',!n&&!bad.size);
      hint(n?HINT0:bad.size?'הַחְלִיפִי גַּם אֶת שְׁאָר הַמִּסְפָּרִים הָאֲדֻמִּים 💗':'הַלּוּחַ מָלֵא — לַחֲצִי ✓ לִבְדִיקָה!');
    }
    // into a hole; whoever sat there goes back to the tray (a green one stays)
    function drop(i,c){
      if(!isHole(c)||ok.has(inHole(c)))return false;
      if(at[i]===c)return true;
      const old=inHole(c);if(old>=0)goHome(old);
      cells[c].appendChild(tiles[i]);at[i]=c;unmark(i);
      progress();return true;
    }

    function check(){
      const n=emptyN();
      if(n){
        tray.classList.remove('mt-nudge');void tray.offsetWidth;tray.classList.add('mt-nudge');
        hint(n===1?'נִשְׁאַר עוֹד חוֹר אֶחָד — מַלְּאִי גַּם אוֹתוֹ, וְאָז ✓ 💗':'נִשְׁאֲרוּ עוֹד '+n+' חוֹרִים — מַלְּאִי אֶת כֻּלָּם, וְאָז ✓ 💗');
        return;
      }
      if(bad.size){hint('הַמִּסְפָּרִים הָאֲדֻמִּים עֲדַיִן לֹא מַתְאִימִים — הַחְלִיפִי אוֹתָם קֹדֶם 💗');return;}
      setSel(null);chk.classList.remove('mt-go');
      const wrong=[];
      holes.forEach(c=>{const i=inHole(c);
        if(nums[i]===prod(p,c)){ok.add(i);tiles[i].classList.add('mt-ok');}
        else{wrong.push(i);bad.add(i);tiles[i].classList.add('mt-bad');}});
      if(!wrong.length){
        done=true;chk.disabled=true;paint(null);
        cap.innerHTML='<span>🎉 לוּחַ הַכֶּפֶל שָׁלֵם!</span>';hint('🎉 נָכוֹן! כָּל הַחוֹרִים מְלֵאִים');
        api.solved();return;
      }
      mistakes++;
      api.wrong(wrong.map(i=>p.rows[(at[i]/W)|0]+'×'+p.cols[at[i]%W]+'='+nums[i]).join(', '));
      pin=at[wrong[0]];paint(pin);
      hint(mistakes===1?'הַמִּסְפָּרִים הָאֲדֻמִּים לֹא מַתְאִימִים. הַמִּשְׁבֶּצֶת הַצְּהֻבָּה עוֹזֶרֶת — הוֹסִיפִי עוֹד קְפִיצָה אַחַת 💗'
                       :'סִפְרִי בִּקְפִיצוֹת לְאֹרֶךְ הַשּׁוּרָה עַד סִימַן הַשְּׁאֵלָה 💗');
    }

    function onClick(e){
      if(done||swallowClick)return;
      const T=e.target,f=s=>T.closest(s);
      if(f('.mt-btn')){check();return;}
      const tile=f('.mt-tile'), i=tile?+tile.dataset.i:null, cellEl=f('.mt-cell');
      if(sel!=null&&cellEl){                                // a number is picked up → this hole
        const c=+cellEl.dataset.cell;
        if(i===sel){setSel(null);return;}
        if(isHole(c)&&drop(sel,c)){setSel(null);pin=null;paint(null);}
        else{pin=c;paint(c);}
        return;
      }
      if(tile&&!ok.has(i)){
        if(at[i]<0&&pin!=null&&isHole(pin)&&inHole(pin)<0&&sel==null){drop(i,pin);pin=null;paint(null);return;}   // hole first, then the number
        if(sel===i){setSel(null);return;}
        setSel(i);pin=at[i]>=0?at[i]:null;paint(pin);return;
      }
      if(cellEl){const c=+cellEl.dataset.cell;pin=pin===c?null:c;paint(pin);return;}
      if(f('.mt-tray')&&sel!=null&&at[sel]>=0){goHome(sel);setSel(null);pin=null;paint(null);progress();}
    }
    box.addEventListener('click',onClick);
    cells.forEach((c,i)=>{                                  // desktop hover; touch gets it from a tap or a drag
      c.addEventListener('mouseenter',()=>{if(!done&&!drag)paint(i);});
      c.addEventListener('mouseleave',()=>{if(!done&&!drag)paint(pin);});
    });

    /* DRAG — the sort_table / word_match pattern: window-level move / up, one ghost */
    function endDrag(){
      const d=drag;drag=null;ghost=null;document.querySelectorAll('.mt-ghost').forEach(g=>g.remove());
      if(d)tiles[d.i].classList.remove('mt-lift');
      return d;
    }
    const inRect=(el,x,y,m)=>{const r=el.getBoundingClientRect();return x>=r.left-m&&x<=r.right+m&&y>=r.top-m&&y<=r.bottom+m;};
    const over=e=>cells.findIndex(c=>inRect(c,e.clientX,e.clientY,2));
    const mine=e=>drag&&e.pointerId===drag.id;
    function onDown(e){
      if(done||drag)return;
      const t=e.target.closest('.mt-tile');
      if(!t||ok.has(+t.dataset.i))return;
      drag={id:e.pointerId,i:+t.dataset.i,sx:e.clientX,sy:e.clientY,moved:false,over:-2};
    }
    function onMove(e){
      if(!mine(e))return;
      if(!drag.moved){
        if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<6)return;
        drag.moved=true;setSel(null);pin=null;
        ghost=document.createElement('div');ghost.className='mt-ghost';ghost.textContent=nums[drag.i];document.body.appendChild(ghost);
        tiles[drag.i].classList.add('mt-lift');
      }
      ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
      const c=over(e);
      if(c!==drag.over){drag.over=c;paint(c>=0?c:null);}
      e.preventDefault();
    }
    function onUp(e){
      if(!mine(e))return;
      const d=endDrag();
      if(!d.moved)return;                                   // a tap — the click listener takes it
      swallowClick=true;later(()=>{swallowClick=false;},0); // the click a mouse drag ends in
      const c=over(e);
      if(c>=0)drop(d.i,c);
      else if(at[d.i]>=0&&inRect(tray,e.clientX,e.clientY,8)){goHome(d.i);progress();}
      paint(null);
    }
    const onCancel=e=>{if(mine(e)){endDrag();paint(pin);}}, onBlur=()=>{if(drag){endDrag();paint(pin);}};
    box.addEventListener('pointerdown',onDown);
    window.addEventListener('pointermove',onMove);
    window.addEventListener('pointerup',onUp);
    window.addEventListener('pointercancel',onCancel);
    window.addEventListener('blur',onBlur);

    return function cleanup(){
      window.removeEventListener('pointermove',onMove);
      window.removeEventListener('pointerup',onUp);
      window.removeEventListener('pointercancel',onCancel);
      window.removeEventListener('blur',onBlur);
      endDrag();timers.forEach(clearTimeout);root.innerHTML='';
    };
  }

  return{
    t:TTB,
    modes:['mtab','mulc','mulc2'],
    aidsReveal:'always',            // no host aid — the card's own help is the table itself
    make(mode){
      if(mode==='mulc')return[makeCard('easy')];
      if(mode==='mulc2')return[makeCard('hard')];
      if(mode==='mtab')return['easy','easy','easy','hard','hard','hard','hard'].map(makeCard);   // tester: every row set
      return[];
    },
    _prod:prod,                     // report row + tests
    _nearOf:nearOf,
    mount,
  };
})();
