/* ── Pool recipes ───────────────────────────────────────────────────────────
   Every exercise TYPE lives in its own dynamically-loaded file under
   exercises/ (see EXERCISE_INDEX in data.js). This file only holds the
   per-mode RECIPES — which registered types contribute, how many, and in
   what curriculum order. A recipe runs after bg-loader.loadExercisesFor has
   injected the mode's type files. */

const EX=n=>window.EXERCISES&&window.EXERCISES.types&&window.EXERCISES.types[n];

function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=0|Math.random()*(i+1);[b[i],b[j]]=[b[j],b[i]]}return b}
function sample(a,k){return shuffle(a).slice(0,k)}
// sampleWithTD — ensures a TD problem every 4th slot (positions 4,8,12…)
function sampleWithTD(pool,k){
  const tdArr=shuffle(pool.filter(p=>p.t===TDA||p.t===TDS));
  const regArr=shuffle(pool.filter(p=>p.t!==TDA&&p.t!==TDS));
  const tdCount=Math.floor(k/4),regCount=k-tdCount;
  const tds=tdArr.slice(0,tdCount),regs=regArr.slice(0,regCount);
  const out=[];let ri=0,ti=0;
  for(let i=0;i<k;i++){
    if((i+1)%4===0&&ti<tds.length)out.push(tds[ti++]);
    else if(ri<regs.length)out.push(regs[ri++]);
    else if(ti<tds.length)out.push(tds[ti++]);
  }
  return out;
}

// Weave "unknown" exercises into a curriculum set: EVERY 4th problem (slots 4, 8,
// 12 … → index 3, 7, 11 …) is re-rendered as one, cycling through THREE kinds so
// each recurs across the bridges:
//   0 → ONE unknown   (⃝ = N, then a ± ⃝)
//   1 → TWO unknowns  (△ + ○, each value small above)
//   2 → THREE unknowns (__ + __ + __ = R, R = this slot's own answer) — the x+x+x
// The a/b are kept so the underlying add/sub curriculum is unchanged; only the
// render differs. (b≥1 skips a ⃝=0 slot; r≥6 keeps a three-sum decomposable.)
const _VSHAPES=['circle','triangle','square'];
const _vshape=()=>_VSHAPES[(Math.random()*3)|0];
// pick a shape distinct from `first` (used so two unknowns with DIFFERENT
// values never share the same shape — a shape can't stand for two values)
const _vshape2=(first,distinct)=>{if(!distinct)return _vshape();let s;do{s=_vshape();}while(s===first);return s;};
// `chain` picks the CHAIN slot's kind (the 3rd unknown, index 11): 'add' → a sum
// chain g + __ + __ = r (TRA); 'sub' → a count-back chain g − __ − __ = r (TRS).
// 2026-11-02: the game GIVES one number and the child chooses the other two
// (user: "7 + X + X = 20 — the child fills only the two X's"); the bridges
// alternate the two chains build by build. a/b are kept for the order-check.
function _sprinkleUnknowns(set,chain){
  let c=0;
  for(let i=3;i<set.length;i+=4){
    const p=set[i];
    if(!(p.t===TA||p.t===TS)||p.b<1)continue;
    const kind=c%3;c++;
    if(kind===2){
      if(chain==='sub'){                                 // the two subtrahends make b
        if(p.t===TA){p.g=p.a+p.b;p.r=p.a;}                // (a+b) − __ − __ = a
        else{p.g=p.a;p.r=p.a-p.b;}                        // a − __ − __ = a−b
        p.t=TRS;
      }else{                                             // the two addends make r − g
        if(p.t===TA){p.r=p.a+p.b;p.g=_triGiven(p.r);}     // g + __ + __ = a+b
        else{p.r=p.a;p.g=p.b;}                            // b + __ + __ = a
        p.t=TRA;
      }
      continue;
    }
    p.t=(p.t===TA)?TVA:TVS;
    if(kind===1){p.symA=_vshape();p.sym=_vshape2(p.symA,p.a!==p.b);}  // two-unknown: distinct shapes when values differ
    else p.sym=_vshape();
  }
  return set;
}
// 2026-11-02: EQUATIONS (מִשְׁוָאוֹת) — after the workbook page "6 + __ = 14": in
// גֶּשֶׁר 10 the facts at arithmetic slots 2, 6 and 10 (index 1, 5, 9 — between the
// unknowns at 3, 7, 11) are posed as an equation with a MISSING NUMBER: an
// addition a+b becomes  a + __ = a+b  (TMA, the missing addend) and a count-back
// a−b becomes  a − __ = a−b  (TM, the missing subtrahend). Same facts, same
// order — the child finds the whole and the parts (the part–whole board,
// aids/part_whole.js, is the matching aid).
function _sprinkleEquations(set){
  for(let i=1;i<set.length;i+=4){
    const p=set[i];
    if(p.t===TA){p.t=TMA;p.b=p.a+p.b;}         // a + __ = a+b
    else if(p.t===TS){p.t=TM;p.b=p.a-p.b;}     // a − __ = a−b
  }
  return set;
}

// Cap an arithmetic pool to `target` AND fold in polygon side-counting shapes so
// a shape shows up about ONCE EVERY 9 problems (the 9th, 18th … slot), while the
// run still holds EXACTLY `target` exercises. Room is made by capping the
// arithmetic FIRST (so no type gets wiped out), then the shapes are INSERTED at
// slots 9, 18 … (never slot 0 — the first card must keep a normal #ans input).
// Used by Queen (mx) + Superman (sup); target 20 → 2 shapes at slots 9 & 18.
// Falls back to a plain cap when the polygon type isn't loaded.
function _withPolygons(pool,target,minKeep){
  const ex=EX('polygon');
  if(!ex)return _capPool(pool,target,minKeep);
  let nPoly=0;for(let at=8;at<target;at+=9)nPoly++;   // how many shapes fit at the 9-cadence
  const base=_capPool(pool,target-nPoly,minKeep);     // leave room for the shapes
  const polys=shuffle(ex.make('poly'));
  let k=0;
  for(let at=8;at<=base.length&&k<nPoly;at+=9)base.splice(at,0,polys[k++]);
  return base;
}

// Queen (mx), Superman (sup) and אַלּוּפָה (mulc) present EXACTLY this many exercises
// per run (2026-10: cut from 20/22 to 15 — a shorter, calmer session). Reading and
// logic cards live INSIDE the 15; when a game owns more exercise types than it has
// math slots, the extra types take turns across games (_fitTypes).
const QUEEN_SUPER_COUNT=15;
// Superman's deck keeps ONE column subtraction after the cap (_capPool keeps the
// first of each type) — which one used to be a coin flip, so a run of games could
// miss the no-borrow (or the borrow) kind entirely. Alternate it game by game:
// move a TCS of this game's kind to the first TCS position of the shuffled deck.
let _supCsTurn=0;
function _supCsFirst(deck){
  const borrow=(_supCsTurn++)%2===1;
  const isK=p=>p.t===TCS&&(borrow?(p.a%10)<(p.b%10):(p.a%10)>(p.b%10));
  const first=deck.findIndex(p=>p.t===TCS),want=deck.findIndex(isK);
  if(first>=0&&want>first)[deck[first],deck[want]]=[deck[want],deck[first]];
  return deck;
}

// ── _fitTypes: fit a shuffled pool into n slots. If every type fits, this is just
// the coverage-preserving _capPool. If there are MORE types than slots, the
// `always` types are kept in every game and the remaining slots ROTATE through the
// other types with a per-game cursor persisted in localStorage — so consecutive
// games cover every type (nothing is starved) and a reload doesn't restart it.
// minKeep (type → count) is honoured for every type that is kept.
function _fitTypes(pool,n,key,minKeep,always){
  minKeep=minKeep||{};always=always||[];
  const types=[...new Set(pool.map(p=>p.t))];
  const need=t=>Math.min(minKeep[t]||1,pool.filter(p=>p.t===t).length);
  if(types.reduce((s,t)=>s+need(t),0)<=n)return _capPool(pool,n,minKeep);
  const keep={};let used=0;
  for(const t of always)if(types.includes(t)&&used+need(t)<=n){keep[t]=need(t);used+=need(t);}
  const rest=types.filter(t=>!(t in keep)).map(String).sort();
  const ck='typeCursor_'+key;
  let c=0;try{c=(+localStorage.getItem(ck))||0;}catch(e){}
  let taken=0;
  for(let i=0;i<rest.length&&used<n;i++){
    const t=rest[(c+i)%rest.length],k=need(t);
    if(used+k<=n){keep[t]=k;used+=k;taken=i+1;}
  }
  try{localStorage.setItem(ck,String((c+taken)%Math.max(1,rest.length)));}catch(e){}
  const cnt={};
  return pool.filter(p=>{if(!(p.t in keep))return false;cnt[p.t]=(cnt[p.t]||0)+1;return cnt[p.t]<=keep[p.t];});
}

// ── the two TIMES-TABLE cards of אַלּוּפָה take turns: one game 🔲 times_table, the
// next 🪜 near_fact. The turn is kept per game across visits (localStorage), and
// moves only when both files are loaded.
let _ttTurn={};
function _timesTableTurn(m){
  const A=EX('times_table'),B=EX('near_fact');
  if(!A||!B)return[...(A?A.make(m):[]),...(B?B.make(m):[])];
  const key='timesTurn_'+m;let n=_ttTurn[m]||0;
  try{n=+localStorage.getItem(key)||0;}catch(e){}
  _ttTurn[m]=n?0:1;
  try{localStorage.setItem(key,String(_ttTurn[m]));}catch(e){}
  return(n?B:A).make(m);
}

// ── the READING program (Superman + אַלּוּפָה): ONE reading card per 4 exercises.
// The kinds — story_quiz (סיפור ושאלה), cloze (השלם את המילה), true_false (נכון
// או לא), word_match (התאם מילה לתמונה), sent_order (סדר את המשפט), rhyme (איזו
// מילה מתחרזת). A 20-card deck has exactly READING_SLOTS=5 reading slots (one
// per 4 exercises), so when there are MORE kinds than slots the kinds ROTATE
// across games via _rkCursor — every kind gets its turn, and no single game is
// crowded past the 1-per-4 cadence. Also the WHOLE set of the "שפה" game ('lang').
const READING_KINDS=['story_quiz','cloze','true_false','word_match','sent_order','rhyme'];
const READING_SLOTS=3;   // one per 4 exercises in a 15-card deck (4th/8th/12th question)
let _rkCursor=0;
function _readingCards(m){
  const avail=READING_KINDS.filter(k=>EX(k));
  let pick;
  if(avail.length<=READING_SLOTS)pick=avail.slice();
  else{
    pick=[];
    for(let i=0;i<READING_SLOTS;i++)pick.push(avail[(_rkCursor+i)%avail.length]);
    _rkCursor=(_rkCursor+READING_SLOTS)%avail.length;   // next game starts where this one stopped
  }
  const cards=[];
  shuffle(pick).forEach(k=>{
    const c=EX(k).make(m);if(c&&c.length)cards.push(c[0]);
  });
  return shuffle(cards);
}
// internal handle each reading kind answers to (its make() dispatch key)
const READING_HANDLE={story_quiz:'story',cloze:'clz',true_false:'tf',word_match:'wm',sent_order:'so',rhyme:'rhy'};
// Cap an already-shuffled pool to n problems while PRESERVING TYPE COVERAGE:
// surplus is removed from over-represented types first (walking from the end),
// so every type that appears keeps ≥1 instance and slot 0 stays put. `minKeep`
// (type→floor, default 1) protects curriculum minimums — e.g. Queen keeps ≥2 TT
// (round-tens). Falls back to a plain trim only if there are more distinct types
// than n (never the case for mx/sup).
function _capPool(pool,n,minKeep){
  if(pool.length<=n)return pool;
  minKeep=minKeep||{};
  let excess=pool.length-n;
  const count={};pool.forEach(p=>{count[p.t]=(count[p.t]||0)+1;});
  const drop=new Array(pool.length).fill(false);
  for(let i=pool.length-1;i>=0&&excess>0;i--){
    const floor=minKeep[pool[i].t]||1;
    if(count[pool[i].t]>floor){drop[i]=true;count[pool[i].t]--;excess--;}
  }
  let out=pool.filter((_,i)=>!drop[i]);
  return out.length>n?out.slice(0,n):out;
}

// הִגָּיוֹן 🧠 cards in Superman + אַלּוּפָה: two per game, INSIDE the 15-card deck
// (in אַלּוּפָה the second one — the 14th question — is a logic PUZZLE, dist/seat).
// They are spliced into the arithmetic base at base index 4 and 10 BEFORE the
// reading cards go in at every 4th slot — which lands them at the 6th and 14th
// question (final index 5 and 13), between the reading cards:
// M M M R M L M R M M M R M L M
const LOGIC_BASE_AT=[4,10];
function _weaveLogic(base,lg){
  const out=base.slice();
  lg.forEach((c,i)=>out.splice(Math.min(LOGIC_BASE_AT[i],out.length),0,c));
  return out;
}
// Queen's division card: the next kind in DIV_KINDS whose file is loaded, the
// cursor persisted in localStorage so consecutive games walk through all six
const DIV_KINDS=['half','ice_cream','deal','pack','fair','can_share'];
function _nextDivision(){
  const avail=DIV_KINDS.filter(k=>EX(k));if(!avail.length)return null;
  let c=0;try{c=(+localStorage.getItem('divKind'))||0;}catch(e){}
  const k=avail[c%avail.length];
  try{localStorage.setItem('divKind',String((c+1)%avail.length));}catch(e){}
  return (EX(k).make('mx')||[])[0]||null;
}
function makePool(m){
  if(m===0)return EX('add').make(0);                 // the full 1+1 ladder
  if(m==='mx'){
    // Queen is a SATURATED 20-card pool (17 curated types fill the coverage floor
    // of 18, +2 woven extras). Cap the curated base to 18 (its floor, ≥2 round-tens),
    // then weave ONE polygon + ONE triple_sum (`__+__+__`) POST-cap — at mid-deck
    // slots, never slot 0 — so neither extra crowds a core type out of the cap.
    // 15 cards: the CORE types every Queen game guarantees (13 slots, 2 round-tens)
    // + the `__+__+__` card, and ONE rotating slot that takes turns through the
    // extras (one-unknown, three-unknowns, hundreds, ×-chain, a shape).
    const cand=makeMxPool();
    if(EX('polygon')){const pg=shuffle(EX('polygon').make('poly'))[0];if(pg)cand.push(pg);}
    const CORE=[TZ,TX,TW,TM,TS,TA,TDA,TDS,TT,TC,TBG,TCS];
    const base=_fitTypes(cand,QUEEN_SUPER_COUNT-1,'mx',{[TT]:2},CORE);
    const _noAns=p=>p.t===TCS||p.t===TMC||p.t===TPG||p.t===TTS;   // slot 0 must show a normal input
    if(base.length&&_noAns(base[0]))for(let j=1;j<base.length;j++)if(!_noAns(base[j])){const t=base[0];base[0]=base[j];base[j]=t;break;}
    if(EX('triple_sum')){const ts=EX('triple_sum').make('mx')[0];if(ts)base.splice(Math.min(8,base.length),0,ts);}
    // + ONE balance card (מֹאזְנַיִם: __+15=12+__ or four numbers onto two pans, the kinds take
    // turns) on TOP of the 15 — a 16-card Queen, so no core type or extra loses its slot
    if(EX('balance')){const bl=EX('balance').make('mx')[0];if(bl)base.splice(Math.min(11,base.length),0,bl);}
    // + ONE division card (the 2026-10 request): the six division kinds TAKE TURNS
    // across Queen games — a 17-card Queen
    { const dv=_nextDivision();if(dv)base.splice(Math.min(5,base.length),0,dv); }
    // + ONE range card (🎯 אֵילוּ מִסְפָּרִים בֵּין 65 לְ-75?, the 2026-11-15 request) on TOP —
    // an 18-card Queen; question 15, after every other woven card, so none of them moves
    if(EX('num_range')){const rg=EX('num_range').make('mx')[0];if(rg)base.splice(Math.min(14,base.length),0,rg);}
    // + ONE logic PUZZLE (🧠 חִידַת חֲלֻקָּה / מִי יוֹשֵׁב אֵיפֹה?, the 2026-11-22 request, the two
    // kinds take turns) on TOP — a 19-card Queen; question 17, after every other
    // woven card (so none of them moves) and with two quick cards still after it
    if(EX('logic')){const pz=EX('logic').make('mx')[0];if(pz)base.splice(Math.min(16,base.length),0,pz);}
    return base;
  }
  if(m==='br')return makeBridgePool();               // bridge-10 curriculum
  if(m==='b20')return makeBridge20Pool();            // bridge-20 curriculum (two alternating sets)
  // Superman — an EQUAL 3-per-type mix: column addition + big-number subtraction
  // + coin-multiplication + bagel-cost (×5 in shekels) + column subtraction
  // + whole-hundreds + multiplication chains, shuffled then capped to 20 shown.
  // READING cards are woven in at ONE PER 4 EXERCISES (see _readingCards): the
  // base deck is capped 5 short (coverage-preserving — no arithmetic type is
  // dropped) and a reading card is SPLICED (inserted, never overwriting) at
  // every 4th slot (positions 4/8/12/16/20 → index 3/7/11/15/19). Splice only
  // shifts the other cards right, so nothing "falls through the cracks".
  if(m==='sup'){
    const rd=_readingCards(m), lg=EX('logic')?EX('logic').make(m):[];
    let deck=_withPolygons(_supCsFirst(shuffle([...EX('column_add').make('sup'),...EX('big_step').make('sup'),...EX('coin_mul').make('sup'),...EX('bagel_cost').make('sup'),...EX('column_sub').make('sup'),...(EX('hundreds')?EX('hundreds').make('sup'):[]),...(EX('mult_chain')?EX('mult_chain').make('sup'):[]),...(EX('triple_sum')?EX('triple_sum').make('sup'):[])])),QUEEN_SUPER_COUNT-rd.length-lg.length);
    deck=_weaveLogic(deck,lg);
    rd.forEach((s,k)=>deck.splice(Math.min(3+k*4,deck.length),0,s));
    return deck;
  }
  if(m==='big')return EX('big_step').make('big');    // big number ± step game
  if(m==='poly')return EX('polygon')?EX('polygon').make('poly'):[];   // count-the-sides shapes game
  if(m==='mul')return EX('mult_chain')?EX('mult_chain').make('mul'):[];// multiplication as repeated addition (2×3 → 2+2+2)
  // אַלּוּפָה — the multiplication-champion game MIXED with polygon-PERIMETER
  // (sum of sides) and GRADED column-subtraction (horizontal-first, staged
  // penalties), shuffled then capped to 20 (coverage-preserving).
  // אַלּוּפָה 2 ('mulc2', the 2026-12 request) is the SAME recipe one step harder: every
  // module's make('mulc2') returns its harder cards (two-digit __+__+__ targets, bigger
  // perimeters, × word problems, un-vowelled word_match …); the deck shape, the
  // reading cadence and the logic slots are identical, and its type rotation keeps
  // its own cursor (typeCursor_mulc2).
  if(m==='mulc'||m==='mulc2'){
    // READING cards get ONE PER 4 EXERCISES (like Superman, see _readingCards):
    // cap the arithmetic base 5 short (coverage-preserving — every arithmetic
    // type keeps ≥1, so none is missed), pin TMK at slot 0, then SPLICE (insert,
    // never overwrite) a reading card at every 4th slot (positions 4/8/12/16/20).
    const rd=_readingCards(m), lg=EX('logic')?EX('logic').make(m):[];
    const pool=_fitTypes(shuffle([
      ...(EX('mult_champ')?EX('mult_champ').make(m):[]),
      ...(EX('perimeter')?EX('perimeter').make(m):[]),
      ...(EX('column_sub')?EX('column_sub').make(m):[]),
      ...(EX('column_add')?EX('column_add').make(m):[]),  // חיבור בטור — horizontal-first graded flow
      ...(EX('compare')?EX('compare').make(m):[]),
      ...(EX('word_prob')?EX('word_prob').make(m):[]),   // בעיות מילוליות עד 10
      ...(EX('word_chain')?EX('word_chain').make(m):[]), // בעיות שרשרת (קיבל 2, קיבל עוד 2, נתן 4) — תוצאה עד 12
      ...(EX('triple_sum')?EX('triple_sum').make(m):[]), // __+__+__ = 20 (בלי 0/10)
      ...(EX('half')?EX('half').make(m):[]),             // כמה זה חצי — חלוקה שווה ל-2 (ראשית החילוק)
      ...(EX('plates')?EX('plates').make(m):[]),         // צלחות — קבוצות שוות → סך הכל (סיפור הכפל)
      ...(EX('coin_mul')?EX('coin_mul').make(m):[]),     // כמה מטבעות (₪2/₪5/₪10) נכנסים ב-X — ראשית הכפל (מסופרמן)
      ...(EX('bagel_cost')?EX('bagel_cost').make(m):[]), // כמה עולים X בייגלה (×₪5) — ראשית הכפל בשקלים (מסופרמן)
      ...(EX('ice_cream')?EX('ice_cream').make(m):[]),   // חנות הגלידה — יש לה ₪X, כל גלידה ₪2/5/10; כמה אפשר לקנות (חילוק כ"כמה קבוצות")
      ...(EX('balance')?EX('balance').make(m):[]),       // מאזניים — __+15=12+__ וארבעה מספרים על שתי כפות (שוויון כאיזון)
      ...(EX('deal')?EX('deal').make(m):[]),             // חלוקה בתורות — אחת לכל אחת עד שנגמר
      ...(EX('pack')?EX('pack').make(m):[]),             // אריזה — כמה קופסאות צריכים
      ...(EX('fair')?EX('fair').make(m):[]),             // זה הוגן? — מעבירים עד שלכולן אותו מספר
      ...(EX('can_share')?EX('can_share').make(m):[]),   // אפשר לחלק? — כן/לא, עם השארית
      ...(EX('mult_unknown')?EX('mult_unknown').make(m):[]), // כפל בנעלם — 3×□=9; ישר קפיצות-של-a גלוי מההתחלה
      ...(EX('num_range')?EX('num_range').make(m):[]),   // 🎯 אילו מספרים בין 65 ל-75? — מסמנים את כל המספרים שבטווח
      ...(EX('sort_table')?EX('sort_table').make(m):[]), // 🗂️ טבלת מיון — גוררים 8 מספרים לטבלה של שני כללים × שני כללים
      ..._timesTableTurn(m),                             // 🔲 לוח עם חורים / 🪜 עובדה שעוזרת — אחד מהשניים בכל משחק, לסירוגין
    ]),QUEEN_SUPER_COUNT-rd.length-lg.length,m,{},[TMK,TTS,TRG,TST,TTB,TNF]);   // 10 math slots: ×, __+__+__, the 🎯 range card, the 🗂️ sorting table and ONE times-table card (🔲/🪜) every game, the other 18 types take turns in the remaining 5 (each within four games)
    // the אַלּוּפָה game OPENS on its flagship multiplication card (TMK): keep a
    // mult_champ problem at slot 0 (the rest — perimeter / column-sub / compare /
    // word-problems — stay mixed through the deck).
    const ti=pool.findIndex(p=>p.t===TMK);
    if(ti>0){const tp=pool.splice(ti,1)[0];pool.unshift(tp);}
    const lpool=_weaveLogic(pool,lg);
    rd.forEach((s,k)=>lpool.splice(Math.min(3+k*4,lpool.length),0,s));
    return lpool;
  }
  // "שפה" — the LANGUAGE game (medium tier): a mixed reading session holding ALL
  // the reading kinds (no rotation cursor here — the whole point of this game is
  // full coverage). Three rounds of every kind (one fresh card each, via the
  // modules' own no-repeat rotation) → 3 × READING_KINDS.length cards (6 kinds →
  // 18), shuffled. So every language exercise the app has appears here, and none
  // is arithmetic.
  if(m==='lang'){
    const deck=[];
    for(let round=0;round<3;round++)
      READING_KINDS.forEach(k=>{if(EX(k)){const cs=EX(k).make(READING_HANDLE[k]);if(cs&&cs.length)deck.push(cs[0]);}});
    return shuffle(deck);
  }
  if(m==='wp')return EX('word_prob')?EX('word_prob').make('wp'):[];   // word-problems only (internal handle)
  if(m==='wc')return EX('word_chain')?EX('word_chain').make('wc'):[]; // chain word-problems only (internal handle)
  if(m==='story')return EX('story_quiz')?EX('story_quiz').make('story'):[]; // reading stories only (internal handle)
  if(m==='clz')return EX('cloze')?EX('cloze').make('clz'):[];           // cloze only (internal handle)
  if(m==='tf')return EX('true_false')?EX('true_false').make('tf'):[];   // true/false only (internal handle)
  if(m==='wm')return EX('word_match')?EX('word_match').make('wm'):[];   // word-match only (internal handle)
  if(m==='so')return EX('sent_order')?EX('sent_order').make('so'):[];   // sentence-order only (internal handle)
  if(m==='logic')return EX('logic')?EX('logic').make('logic'):[];      // "הִגָּיוֹן 🧠" — the logic game: 15 cards over every logic kind
  if(m==='rhy')return EX('rhyme')?EX('rhyme').make('rhy'):[];           // rhyme-matching only (internal handle)
  if(m==='ice')return EX('ice_cream')?EX('ice_cream').make('ice'):[]; // ice-cream shop only (internal handle)
  if(m==='deal')return EX('deal')?EX('deal').make('deal'):[];          // dealing in turns only (internal handle)
  if(m==='pack')return EX('pack')?EX('pack').make('pack'):[];          // packing into boxes only (internal handle)
  if(m==='fair')return EX('fair')?EX('fair').make('fair'):[];          // make-it-fair only (internal handle)
  if(m==='cansh')return EX('can_share')?EX('can_share').make('cansh'):[]; // can-it-be-shared only (internal handle)
  if(m==='bal')return EX('balance')?EX('balance').make('bal'):[];     // balance-scale equality only (internal handle)
  if(m==='mulu')return EX('mult_unknown')?EX('mult_unknown').make('mulu'):[]; // mult-with-unknown only (internal handle)
  if(m==='rng')return EX('num_range')?EX('num_range').make('rng'):[];   // range cards only (internal handle)
  if(m==='mtab')return EX('times_table')?EX('times_table').make('mtab'):[];
  if(m==='nfct')return EX('near_fact')?EX('near_fact').make('nfct'):[];
  if(m==='tbl')return EX('sort_table')?EX('sort_table').make('tbl'):[];   // sorting-table cards only (internal handle)
  // standard עד5/עד10/עד20: union of the basic types, TD every 4th slot,
  // then the coins type seeds 1-2 coin problems
  const pool=[
    ...EX('missing').make(m),
    ...EX('sub').make(m),
    ...EX('add').make(m),
    ...EX('double').make(m),
  ];
  return EX('coins').inject(sampleWithTD(pool,GL),m);
}

// makeMxPool — Queen: each loaded type contributes its mx quota
// (chains 6, king-level add/sub/missing 1 each, two-unknowns 1+1,
// round-tens 2, coins 2, big ±1/2 2, no-borrow column-subtraction 2
// → 19 problems), then one shuffle
function makeMxPool(){
  const pool=shuffle([
    ...EX('chain').make('mx'),
    ...EX('missing').make('mx'),
    ...EX('sub').make('mx'),
    ...EX('add').make('mx'),
    ...EX('double').make('mx'),
    ...EX('tens').make('mx'),
    ...EX('coins').make('mx'),
    ...EX('big_step').make('mx'),
    ...EX('column_sub').make('mx'),
    ...(EX('var_one')?EX('var_one').make('mx'):[]),   // one ⃝-unknown add + one sub
    ...(EX('tri_unknown')?EX('tri_unknown').make('mx'):[]),  // one __+__+__ = R (three unknowns)
    ...(EX('hundreds')?EX('hundreds').make('mx'):[]),       // whole-hundreds addition (200+60, 300+300)
    ...(EX('mult_chain')?EX('mult_chain').make('mx'):[]),   // 2 multiplication-as-repeated-addition chains (2×/3×, ≤20)
  ]);
  // Self-mounting modules render their OWN UI (not the #ans box), so never let one
  // sit at slot 0 — the first card must show a normal input. Covers column
  // subtraction (TCS), the multiplication chain (TMC), polygon (TPG) and the
  // three-addends box (TTS, woven post-cap in the makePool('mx') branch).
  const _noAns=p=>p.t===TCS||p.t===TMC||p.t===TPG||p.t===TTS;
  if(pool.length&&_noAns(pool[0])){
    for(let j=1;j<pool.length;j++){if(!_noAns(pool[j])){const t=pool[0];pool[0]=pool[j];pool[j]=t;break;}}
  }
  // polygons are folded in AFTER capping (makePool → _withPolygons), so they land
  // at the exact 9-cadence without being trimmed away by the cap
  return pool;
}

// ── bridging-10 ("גָּשֵׁר 10") — SIX fixed pedagogical sets, served in ROTATION.
//    EVERY time a bridge pool is built — choosing the game, "play again"
//    (restart), or a reload — it advances to the next set (set 1 … set 6, set 1 …).
//    The turn is PERSISTED in localStorage so the rotation survives refreshes.
//    The order INSIDE each set is the curriculum and must NEVER change; each
//    builder returns fresh objects.
//    2026-10-27: made HARDER (like גָּשֵׁר 20) — every problem is a BIG crossing of
//    10: the two single digits make 13–18 (9+8, 8+7, 7+6 …), and every subtraction
//    counts back from 13–18 with a borrow (17−9, 15−8, 13−6 …). No more 9+2 / 11−1.
//    2026-11-01: ONLY THE HARDEST, at most 15 per set — the sum is 14–18 and both
//    digits are 5 or more (9+5 … 9+9, 8+6, 7+7); every count-back starts from 14–18
//    and takes away 5 or more (14−5 … 18−9). The 13s and the 4s (9+4, 13−4) are gone.
//    2026-11-01 (later): TWO BALANCE cards (מֹאזְנַיִם, TSB — four numbers onto two
//    pans, every pan a crossing of 10: 4 9 | 5 8 → 13) are woven into every set at
//    slots 6 and 12 (_withBridgeScales); the arithmetic was trimmed to 13 (set 6: 12)
//    so a set still holds at most 15.
//    2026-11-02: EQUATIONS — the facts at arithmetic slots 2, 6, 10 are posed as
//    6 + __ = 14 (TMA) / 16 − __ = 7 (TM), see _sprinkleEquations; the count and the
//    order are unchanged. The CHAIN slot (the 3rd unknown, index 11) now gives ONE
//    number and asks for two — a sum chain 5 + __ + __ = 16 (TRA) on one build, a
//    count-back chain 16 − __ − __ = 8 (TRS) on the next (_sprinkleUnknowns `chain`). The part–whole board (שָׁלֵם–חֵלֶק + פַּסִּים וְעִגּוּלִים) is
//    the bridges' third aid for them (aids/part_whole.js).
//    2026-11-16: the 🎯 RANGE card (num_range.ex.js, אֵילוּ מִסְפָּרִים בֵּין 7 לְ-13?) is the
//    15th card of every set (_withRangeCard). To keep 15, sets 1–5 each dropped their
//    easiest fact — a 14: 8+6, 14−7, 6+8, 8+6, 5+9 — so the arithmetic is 12 in every set.
//    2026-11-22: + ONE 🧠 logic PUZZLE on top as question 16 (_withLogicPuzzle) — the
//    first card past the 15 cap: the 12 facts can't shrink again without losing the
//    chain slot (the 3rd unknown, arithmetic index 11), so the set grew to 16.
//    SET 1 — the +9 and +8 ladders (9+6 … 9+9, 8+7, 8+8) with −9 / −8 count-backs.
//    SET 2 — COUNT-BACKS from 14 … 18 (14−8 … 18−9), two additions to finish.
//    SET 3 — DOUBLES & near-doubles: 7+7, 8+8, 9+9, 7+8, 8+9 … with inverses.
//    SET 4 — +7 and +6: 7+8, 7+9, 6+8, 6+9, turned around, with inverses.
//    SET 5 — the +9 SHORTCUT: 6+9 … 9+9 (→15–18), −9 count-backs, then 9+6..8.
//    SET 6 — FACT FAMILIES: 9|8|17, 8|7|15, 9|6|15 four ways (a+b, b+a, s−b, s−a).
let _brTurn=0;
try{const _s=localStorage.getItem('brTurn');if(_s!=null)_brTurn=(+_s)||0;}catch(e){}
function _bridgeSet1(){
  const A=(a,b)=>({t:TA,a,b}),S=(a,b)=>({t:TS,a,b});
  return[
    A(9,6),A(9,7),A(9,8),A(9,9),                       // the +9 ladder (→15–18)
    S(15,9),S(16,9),S(17,9),S(18,9),                   // −9 count-backs
    A(8,7),A(8,8),S(16,8),S(17,8),                     // the +8 ladder (→15–16), −8
  ];
}
function _bridgeSet2(){
  const A=(a,b)=>({t:TA,a,b}),S=(a,b)=>({t:TS,a,b});
  return[
    S(14,8),                                           // from 14
    S(15,6),S(15,7),S(15,8),                           // from 15
    S(16,7),S(16,8),S(16,9),                           // from 16
    S(17,8),S(17,9),S(18,9),                           // from 17 / 18
    A(8,7),A(9,6),                                     // two additions to finish
  ];
}
// SET 3 — DOUBLES & near-doubles in the HIGH teens, each with its inverse.
function _bridgeSet3(){
  const A=(a,b)=>({t:TA,a,b}),S=(a,b)=>({t:TS,a,b});
  return[
    A(8,8),S(16,8),A(9,9),S(18,9),                     // doubles + inverses
    A(7,8),A(8,7),S(15,8),S(15,7),                     // 7 | 8 | 15
    A(8,9),A(9,8),S(17,9),S(17,8),                     // 8 | 9 | 17
  ];
}
// SET 4 — +7 and +6 (their splits are less automatic than +9's).
function _bridgeSet4(){
  const A=(a,b)=>({t:TA,a,b}),S=(a,b)=>({t:TS,a,b});
  return[
    A(7,8),A(7,9),S(14,7),S(15,7),S(16,7),             // +7 and −7
    A(6,8),A(6,9),S(14,6),S(15,6),                     // +6 and −6
    A(8,7),A(9,7),A(9,6),                              // turned around (big + 7 / 6)
  ];
}
// SET 5 — the +9 SHORTCUT (make ten and step one more), high end only.
function _bridgeSet5(){
  const A=(a,b)=>({t:TA,a,b}),S=(a,b)=>({t:TS,a,b});
  return[
    A(6,9),A(7,9),A(8,9),A(9,9),                       // → 15–18
    S(14,9),S(15,9),S(16,9),S(17,9),S(18,9),           // −9 count-backs
    A(9,6),A(9,7),A(9,8),                              // 9 first
  ];
}
// SET 6 — FACT FAMILIES (מִשְׁפְּחוֹת מִסְפָּרִים): one fact four ways.
function _bridgeSet6(){
  const A=(a,b)=>({t:TA,a,b}),S=(a,b)=>({t:TS,a,b});
  return[
    A(9,8),A(8,9),S(17,8),S(17,9),                     // 9 | 8 | 17
    A(8,7),A(7,8),S(15,7),S(15,8),                     // 8 | 7 | 15
    A(9,6),A(6,9),S(15,6),S(15,9),                     // 9 | 6 | 15
  ];
}
// The one-unknown (נֶעְלָם) type is no longer a separate set — _sprinkleUnknowns
// weaves it into EVERY set below (~1 in 4), so it recurs throughout the rotation.
const _BRIDGE_SETS=[_bridgeSet1,_bridgeSet2,_bridgeSet3,_bridgeSet4,_bridgeSet5,_bridgeSet6];
// serve the current set, then advance the turn (persisted) for the NEXT build
// + TWO balance-scale cards (מֹאזְנַיִם) whose every pan crosses a ten (balance.ex.js
// makeBridgeScale), INSERTED at slots 6 and 12 after the unknowns are woven — the
// curriculum order around them is untouched
function _withBridgeScales(set,mode){
  const bl=EX('balance')?EX('balance').make(mode):[];
  if(bl[0])set.splice(Math.min(5,set.length),0,bl[0]);
  if(bl[1])set.splice(Math.min(11,set.length),0,bl[1]);
  return set;
}
// 2026-11-02: the WHOLE-AND-PARTS card (🧩 TPW, exercises/part_whole.ex.js) —
// after every two cards of a bridge set, the next fact card (a+b, a−b, a + __ = c,
// a − __ = b) is posed as a part–whole exercise: write the whole and both parts,
// draw the whole in bars of 5 and circles of 1, colour a part. The fact is kept in
// `src` (same facts, same order); unknowns, chains and balance cards are left alone.
function _weavePartWhole(set){
  const ex=EX('part_whole');if(!ex)return set;
  let since=0;   // the first one comes after two cards
  for(let i=0;i<set.length;i++){
    const p=set[i];
    if(since>=2&&(p.t===TA||p.t===TS||p.t===TMA||p.t===TM)){const c=ex.fromFact(p);if(c){set[i]=c;since=0;continue;}}
    since++;
  }
  return set;
}
// 2026-11-16: ONE range card (🎯 num_range.ex.js — which numbers lie between two bounds,
// here a range ACROSS the ten the game bridges: 7–13, 16–23) as question 15, after every
// woven card, so none of them moves: the 15th card of both bridges (the 🧠 puzzle follows it)
function _withRangeCard(set,mode){
  const rg=EX('num_range')?EX('num_range').make(mode)[0]:null;
  if(rg)set.splice(Math.min(14,set.length),0,rg);
  return set;
}
// 2026-11-22: ONE logic PUZZLE (🧠 logic.ex.js — חִידַת חֲלֻקָּה / מִי יוֹשֵׁב אֵיפֹה?, the two kinds
// take turns, like Queen's) ON TOP of every bridge set, as question 16 — right after the
// 🎯 range card, so no other card moves: the last card of גָּשֵׁר 10 (16), the 16th of 19 in
// גָּשֵׁר 20. The curriculum order of the facts is untouched.
function _withLogicPuzzle(set,mode){
  const pz=EX('logic')?EX('logic').make(mode)[0]:null;
  if(pz)set.splice(Math.min(15,set.length),0,pz);
  return set;
}
function makeBridgePool(){
  const set=_withLogicPuzzle(_withRangeCard(_weavePartWhole(_withBridgeScales(_sprinkleEquations(_sprinkleUnknowns(_BRIDGE_SETS[_brTurn%_BRIDGE_SETS.length](),_brTurn%2?'sub':'add')),'br')),'br'),'br');   // 12 + 2 balance + 1 range + 1 logic puzzle = 16
  _brTurn=(_brTurn+1)%_BRIDGE_SETS.length;
  try{localStorage.setItem('brTurn',String(_brTurn));}catch(e){}
  return set;
}

// ── bridging-20 ("גָּשֵׁר 20") — FIVE fixed pedagogical sets of 15, served in
//    ROTATION (set 1 → 2 → 3 → 4 → 5 → 1 …), like גָּשֵׁר 10. The turn is PERSISTED so the
//    rotation survives refreshes. 2026-10-26: made HARDER — every problem is a BIG
//    crossing of a ten (the units alone make 13 or more: 8+7, 9+9, 18+9, 27−9 …), and
//    most cross 20 (results up to 28). The single-digit fact (8+7) sits next to its
//    "one ten higher" twin (18+7), so the child carries the same split up a ten.
//    The order INSIDE each set is the curriculum and must NEVER change; fresh
//    objects each build.
//    SET 1 — TWINS: 8+7 → 18+7, 9+8 → 19+8, 8+9 → 18+9, 7+6 → 17+6, with inverses.
//    SET 2 — the BIG +9: 9+6..8 warm-up, then 19+9 … 14+9 (→23–28) and −9 count-backs.
//    SET 3 — +8 and +7: 8+7, 8+8, 7+7, then 18+8 … 16+7 (→23–26) and inverses.
//    SET 4 — COUNT-BACK twins: 17−9 → 27−9, 16−8 → 26−8, 15−7 → 25−7 … (all borrow).
//    SET 5 — FACT FAMILIES: 18+9, 9+18, 27−9, 27−18 … — one big fact four ways.
let _b20Turn=0;
try{const _s=localStorage.getItem('b20Turn');if(_s!=null)_b20Turn=(+_s)||0;}catch(e){}
function _bridge20Set1(){
  const A=(a,b)=>({t:TA,a,b}),S=(a,b)=>({t:TS,a,b});
  return[
    A(8,7),A(18,7),S(15,7),S(25,7),                    // 8+7=15 → 18+7=25 + inverses
    A(9,8),A(19,8),S(17,8),S(27,8),                    // 9+8=17 → 19+8=27
    A(8,9),A(18,9),S(17,9),S(27,9),                    // 8+9=17 → 18+9=27
    A(7,6),A(17,6),S(23,6),                            // 7+6=13 → 17+6=23 (three to finish)
  ];
}
function _bridge20Set2(){
  const A=(a,b)=>({t:TA,a,b}),S=(a,b)=>({t:TS,a,b});
  return[
    A(9,6),A(9,7),A(9,8),S(16,9),                      // +9 warm-up below 20
    A(19,9),A(18,9),A(17,9),A(16,9),                   // the +9 ladder over 20 (→28–25)
    A(15,9),A(14,9),S(28,9),S(27,9),                   // (→24, 23) + −9 count-backs
    S(26,9),S(25,9),S(24,9),                           // −9 back below 20
  ];
}
function _bridge20Set3(){
  const A=(a,b)=>({t:TA,a,b}),S=(a,b)=>({t:TS,a,b});
  return[
    A(8,7),A(8,8),A(7,7),S(15,8),                      // the hard single-digit bridges
    A(18,8),A(17,8),A(16,8),S(26,8),                   // +8 over 20 (→26–24)
    S(25,8),A(19,7),A(17,7),S(14,7),                   // +7 over 20 (→26, 24)
    A(16,7),S(26,7),S(24,7),                           // (→23) + −7 count-backs
  ];
}
// SET 4 — COUNT-BACK twins: the single-digit borrow, then the same one a ten higher.
function _bridge20Set4(){
  const S=(a,b)=>({t:TS,a,b});
  return[
    S(17,9),S(27,9),S(16,8),S(26,8),                   // 17−9 → 27−9, 16−8 → 26−8
    S(15,7),S(25,7),S(14,9),S(24,9),                   // 15−7 → 25−7, 14−9 → 24−9
    S(13,8),S(23,8),S(18,9),S(28,9),                   // 13−8 → 23−8, 18−9 → 28−9
    S(15,8),S(25,8),S(26,9),                           // 15−8 → 25−8, then 26−9
  ];
}
// SET 5 — FACT FAMILIES (מִשְׁפְּחוֹת מִסְפָּרִים) with BIG crossings: the same three numbers
// four ways — a+b, b+a (turn it around: start from the big one), s−b, s−a — so the
// child sees that adding and subtracting are one fact. 18|9|27, 17|8|25, 19|7|26,
// finished by the single-digit 9|8|17 family.
function _bridge20Set5(){
  const A=(a,b)=>({t:TA,a,b}),S=(a,b)=>({t:TS,a,b});
  return[
    A(18,9),A(9,18),S(27,9),S(27,18),                  // 18 | 9 | 27
    A(17,8),A(8,17),S(25,8),S(25,17),                  // 17 | 8 | 25
    A(19,7),A(7,19),S(26,7),S(26,19),                  // 19 | 7 | 26
    A(9,8),A(8,9),S(17,9),                             // 9 | 8 | 17 (three to finish)
  ];
}
// the one-unknown type is woven into EVERY set by _sprinkleUnknowns (~1 in 4),
// instead of being a separate set — so it recurs throughout bridge-20 too.
const _BRIDGE20_SETS=[_bridge20Set1,_bridge20Set2,_bridge20Set3,_bridge20Set4,_bridge20Set5];
function makeBridge20Pool(){
  const set=_withLogicPuzzle(_withRangeCard(_weavePartWhole(_withBridgeScales(_sprinkleUnknowns(_BRIDGE20_SETS[_b20Turn%_BRIDGE20_SETS.length](),_b20Turn%2?'sub':'add'),'b20')),'b20'),'b20');   // 15 + 2 balance + 1 range + 1 logic puzzle = 19
  _b20Turn=(_b20Turn+1)%_BRIDGE20_SETS.length;
  try{localStorage.setItem('b20Turn',String(_b20Turn));}catch(e){}
  // NOTE: no polygon weaving here — the bridge-20 curriculum order MUST stay
  // fixed (see the set comments). Polygons live in Queen (mx) + the poly game.
  return set;
}

function modePts(){return mode==='mx'?20:mode==='br'?15:mode==='b20'?15:mode==='sup'?15:mode==='big'?10:mode==='poly'?15:mode==='mul'?15:mode==='perim'?15:mode==='cmp'?15:mode==='wp'?20:mode==='wc'?20:mode==='story'?15:mode==='clz'?15:mode==='tf'?15:mode==='wm'?15:mode==='so'?15:mode==='rhy'?15:mode==='lang'?15:mode==='logic'?15:mode==='trip'?15:mode==='hlf'?15:mode==='plt'?15:mode==='ice'?15:mode==='mulu'?15:mode==='bal'?15:mode==='deal'?15:mode==='pack'?15:mode==='fair'?15:mode==='cansh'?15:mode==='rng'?15:mode==='tbl'?15:mode==='mtab'?15:mode==='nfct'?15:mode==='mulc'?20:mode==='mulc2'?25:mode||5;}
