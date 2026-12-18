/* ── Pet-park aid variant — a dachshund on the number line + a jar of treats ──
   For the pet-park background (BACKGROUNDS.petpark.aids='petpark').
   A little DACHSHUND trots the number line (a trail of paw prints, fireworks
   in the colours of the park's pennants), and the counting jar becomes a glass
   TREAT JAR with a red lid and a bone for a knob that fills with the park's
   toys and biscuits — a bone biscuit, a fish treat, a ball of yarn, a paw
   cookie and a tennis ball (five shapes, five viewBoxes). The chain garden
   grows the park's tulips. Every field the variant omits falls back to classic
   (aids/README). */
window.AIDS=window.AIDS||{};window.AIDS.variants=window.AIDS.variants||{};
window.AIDS.variants.petpark=(()=>{

  // the rider: a red dachshund in profile, nose to the right (the number line
  // flips it when she trots back). Drawn in em so it sizes like the emoji riders.
  const DACHSHUND=
    `<svg viewBox="0 0 72 42" width="2em" height="1.17em" style="display:block;overflow:visible" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`+
    `<path d="M10,22 Q2,18 4,7" fill="none" stroke="#9A4F22" stroke-width="3.6" stroke-linecap="round"/>`+
    `<rect x="14" y="28" width="5.4" height="11" rx="2.7" fill="#8E4720"/><rect x="42" y="28" width="5.4" height="11" rx="2.7" fill="#8E4720"/>`+
    `<rect x="8" y="16" width="46" height="15" rx="7.5" fill="#B5632E"/>`+
    `<path d="M14,29 Q31,34 48,29 Q31,31.5 14,29 Z" fill="#E0A066"/>`+
    `<rect x="9" y="28" width="5.6" height="12" rx="2.8" fill="#B5632E"/><rect x="47" y="28" width="5.6" height="12" rx="2.8" fill="#B5632E"/>`+
    `<path d="M46,17 Q49,8 56,6 Q65,5 66,12 L70,14 Q72,17 69,19 L60,21 Q54,24 50,22 Z" fill="#B5632E"/>`+
    `<path d="M60,21 Q64,17 70,17.6 Q70.6,18.6 69,19 Z" fill="#E0A066"/>`+
    `<path d="M45.5,18.5 L51.5,21.5" stroke="#E8443A" stroke-width="3.4" stroke-linecap="round"/><circle cx="49" cy="23.4" r="1.8" fill="#FFD23F"/>`+
    `<path d="M52,7 Q46,8 45.6,16 Q46,22 50,21 Q54,18 54.6,11 Q54.6,8 52,7 Z" fill="#7A3E18"/>`+
    `<circle cx="59.4" cy="11.4" r="1.9" fill="#2A1A12"/><circle cx="60" cy="10.8" r=".7" fill="#FFF"/>`+
    `<ellipse cx="69.6" cy="14.6" rx="2.3" ry="2" fill="#2A1A12"/>`+
    `<path d="M62,19.4 Q65,21 68,19" fill="none" stroke="#5A2E12" stroke-width="1" stroke-linecap="round"/></svg>`;

  // the treats: [fill, rim, detail]
  const BONE=['#EBC27C','#B5803A','#FFF1D2'], FISH=['#5BB8F0','#2D7FC0','#D6EEFF'], YARN=['#FF8FB8','#D4558A','#FFD0E2'],
        COOKIE=['#C98A4E','#8A5526','#6E3F1A'], BALL=['#C9E84A','#88AE1E','#FFFFFF'];
  const ITEMS=[
    // a bone biscuit
    ()=>{const b=`<rect x="11" y="10" width="34" height="10" rx="3"/><circle cx="10" cy="9" r="6.4"/><circle cx="10" cy="21" r="6.4"/><circle cx="46" cy="9" r="6.4"/><circle cx="46" cy="21" r="6.4"/>`;
      return `<svg viewBox="0 0 56 30"><g fill="${BONE[1]}" stroke="${BONE[1]}" stroke-width="2.6">${b}</g><g fill="${BONE[0]}">${b}</g>`+
        `<path d="M9,6 Q12,4.6 14,6.6 M17,12.6 L38,12.6" stroke="${BONE[2]}" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".85"/></svg>`;},
    // a fish treat
    ()=>`<svg viewBox="0 0 58 32"><path d="M38,16 L54,5 Q51,16 54,27 Z" fill="${FISH[0]}" stroke="${FISH[1]}" stroke-width="1.6" stroke-linejoin="round"/>`+
        `<ellipse cx="24" cy="16" rx="19" ry="11" fill="${FISH[0]}" stroke="${FISH[1]}" stroke-width="1.6"/>`+
        `<path d="M24,9 Q29,16 24,23 M32,10.5 Q36,16 32,21.5" fill="none" stroke="${FISH[1]}" stroke-width="1.2" opacity=".6"/>`+
        `<ellipse cx="18" cy="11" rx="8" ry="3" fill="${FISH[2]}" opacity=".6"/>`+
        `<circle cx="13" cy="14" r="2.3" fill="#FFF"/><circle cx="12.6" cy="14.2" r="1.2" fill="#173A5A"/></svg>`,
    // a ball of yarn, a loose end trailing
    ()=>`<svg viewBox="0 0 44 40"><path d="M30,31 Q38,36 42,30" fill="none" stroke="${YARN[1]}" stroke-width="2" stroke-linecap="round"/>`+
        `<circle cx="20" cy="20" r="16" fill="${YARN[0]}" stroke="${YARN[1]}" stroke-width="1.6"/>`+
        `<path d="M6,15 Q20,6 34,14 M5,22 Q20,12 35,22 M8,29 Q21,19 33,29 M13,6 Q22,20 15,35 M24,5 Q32,20 25,35" fill="none" stroke="${YARN[1]}" stroke-width="1.2" opacity=".55"/>`+
        `<ellipse cx="14" cy="12" rx="5" ry="3" fill="${YARN[2]}" opacity=".7"/></svg>`,
    // a cookie with a paw print
    ()=>`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16.5" fill="${COOKIE[0]}" stroke="${COOKIE[1]}" stroke-width="1.8"/>`+
        `<g fill="${COOKIE[2]}"><ellipse cx="20" cy="24.5" rx="6.6" ry="5.4"/><circle cx="11.6" cy="18" r="2.8"/><circle cx="16.6" cy="12.6" r="2.9"/><circle cx="23.4" cy="12.6" r="2.9"/><circle cx="28.4" cy="18" r="2.8"/></g>`+
        `<path d="M8,13 Q11,7 17,5.6" fill="none" stroke="#F0C48E" stroke-width="2" stroke-linecap="round" opacity=".7"/></svg>`,
    // a tennis ball
    ()=>`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16.5" fill="${BALL[0]}" stroke="${BALL[1]}" stroke-width="1.8"/>`+
        `<path d="M7,10 Q17,20 7,30 M33,10 Q23,20 33,30" fill="none" stroke="${BALL[2]}" stroke-width="2.4" stroke-linecap="round"/>`+
        `<ellipse cx="17" cy="10" rx="6" ry="3" fill="#FFFFFF" opacity=".4"/></svg>`,
  ];
  // the park's tulips for the chain garden: [cup, shade]
  const TULIP=[['#FF6B6B','#D94848'],['#FFA33D','#E07E1C'],['#FFD23F','#E0A81C'],['#F78FD0','#D460A8'],['#B48CF2','#8A5FD4']];

  return{
    numberLine:{
      icon:'🐕',rider:DACHSHUND,
      hintAdd:'🐕 רוּץ קָדִימָה עַל הַיְּשַׁר כְּעֶזֶר!',
      hintSub:'🐕 רוּץ אָחוֹרָה עַל הַיְּשַׁר כְּעֶזֶר!',
      /* jump FX: paw prints behind her, path dust, fireworks in the pennants' colours */
      fx:{
        colors:['#FF6B6B','#FFA33D','#FFD23F','#63C76A','#4FA3F7','#B48CF2'],
        dust:['#FFF3D6','#F8E2B4','#FFFFFF'],
        trail:'🐾',
        fireworksEvery:3,
      },
    },
    jar:{
      icon:'🦴',gardenIcon:'🌷',itemName:'חֲטִיפִים',
      hintAdd:'🦴 הוֹסֵף חֲטִיפִים כְּעֶזֶר, וְאָז כְּתוֹב אֶת הַתְּשׁוּבָה בָּרִיבּוּעַ!',
      hintSub:'🦴 הָסֵר חֲטִיפִים כְּעֶזֶר, וְאָז כְּתוֹב אֶת הַתְּשׁוּבָה בָּרִיבּוּעַ!',
      /* a removed treat bursts into crumbs */
      fx:{poof:['#EBC27C','#FF8FB8','#5BB8F0','#C9E84A','#FFFFFF','#FFD23F','#C98A4E','#FF8A3D']},
      // a glass treat jar: a red lid with a bone for a knob, a faint paw on the glass
      containerSVG:
        `<svg class="ck-jar-bg" viewBox="0 0 180 260" xmlns="http://www.w3.org/2000/svg">`+
        `<g fill="#F4E3C0" stroke="#B5803A" stroke-width="2"><rect x="76" y="7" width="28" height="9" rx="3"/>`+
        `<circle cx="75" cy="7" r="5"/><circle cx="75" cy="16" r="5"/><circle cx="105" cy="7" r="5"/><circle cx="105" cy="16" r="5"/></g>`+
        `<g fill="#F4E3C0"><rect x="74" y="8" width="32" height="7" rx="2"/></g>`+
        `<path d="M48,38 Q90,12 132,38 Z" fill="#F0655A" stroke="#C23A30" stroke-width="2"/>`+
        `<path d="M62,30 Q78,21 96,21" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3" stroke-linecap="round"/>`+
        `<rect x="40" y="36" width="100" height="13" rx="6.5" fill="#E8443A" stroke="#B82E26" stroke-width="2"/>`+
        `<path d="M36,49 Q24,58 22,76 L18,228 Q18,248 90,248 Q162,248 162,228 L158,76 Q156,58 144,49 Z" fill="rgba(214,238,255,.16)" stroke="rgba(84,150,214,.85)" stroke-width="2.5"/>`+
        `<g fill="rgba(255,255,255,.2)"><ellipse cx="90" cy="158" rx="20" ry="16"/><circle cx="64" cy="136" r="8.4"/><circle cx="80" cy="120" r="8.8"/><circle cx="100" cy="120" r="8.8"/><circle cx="116" cy="136" r="8.4"/></g>`+
        `<path d="M42,58 Q32,72 30,104 L28,200" stroke="rgba(255,255,255,.5)" stroke-width="6" fill="none" stroke-linecap="round"/>`+
        `<path d="M148,84 l2.4,5 5,2.4 -5,2.4 -2.4,5 -2.4,-5 -5,-2.4 5,-2.4 Z" fill="rgba(255,255,255,.75)"/>`+
        `<ellipse cx="90" cy="244" rx="75" ry="10" fill="rgba(120,176,224,.16)" stroke="rgba(120,176,224,.45)" stroke-width="1.5"/></svg>`,
      itemSVG(idx){ return ITEMS[((idx%5)+5)%5](); },
      gardenSVG(ci){
        const c=TULIP[((ci%5)+5)%5];
        return `<svg width="40" height="56" viewBox="0 0 40 56" xmlns="http://www.w3.org/2000/svg">`+
          `<path d="M20,56 Q19,42 20,26" fill="none" stroke="#4FA85A" stroke-width="3.4" stroke-linecap="round"/>`+
          `<path d="M20,50 Q8,46 7,32 Q17,36 20,50 Z" fill="#63C76A"/><path d="M20,46 Q31,42 33,30 Q23,33 20,46 Z" fill="#4FB45C"/>`+
          `<path d="M9,10 Q9,28 20,29 Q31,28 31,10 Q26,13 24,18 Q22,9 20,5 Q18,9 16,18 Q14,13 9,10 Z" fill="${c[0]}"/>`+
          `<path d="M20,5 Q22,9 24,18 Q24,26 20,29 Q16,26 16,18 Q18,9 20,5 Z" fill="${c[1]}" opacity=".55"/>`+
          `<path d="M12,14 Q12,22 15,25" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2" stroke-linecap="round"/></svg>`;
      },
    },
  };
})();
