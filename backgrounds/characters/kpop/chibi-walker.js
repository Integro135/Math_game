/* =====================================================================
   chibi-walker.js  —  reusable walking chibi character "rumi"
   ---------------------------------------------------------------------
   The character art (SVG) and ALL of her behaviour live ONCE, here.
   Backgrounds never copy the art; they just load this script and call the
   API, and rumi automatically brings every animation with her.

   Design twin / preview + FULL art documentation:  backgrounds/characters/kpop/rumi.html
   holds the SAME figure (on a white page background) with a deep doc comment
   explaining its anatomy, coordinate system, palette and animation. If you
   edit the art in one file, mirror it into the other.
   Capability sandbox (buttons for everything below): backgrounds/characters/kpop/rumi-test.html

       <script src="path/to/chibi-walker.js"></script>

   ---- API -------------------------------------------------------------
   One crossing (enters off one edge, walks across, exits the other edge):
       ChibiWalker.walk(containerEl, {
         direction: 'ltr',     // 'ltr' (enter left -> exit right) or 'rtl'
         duration : 11000,     // ms to cross the whole screen
         mode     : 'walk',    // 'walk' (upright) or 'fly' (rotated 90°, fast glide)
         character: 'rumi',    // who: 'rumi' | 'zoey' | 'mira', or a list (see THE CAST)
         height   : '40%',     // character height (any CSS length, vs container)
         bottom   : '6%',      // vertical position of the feet (CSS length)
         bob      : 8,         // px of vertical bounce while walking
         zIndex   : 6,
         faceWalkDir: true,    // mirror so the character faces the way it walks
         onDone   : fn         // called after she exits (element auto-removed)
       });
       // -> returns { element, character, animation, stop() }

   Continuous patrol (keeps crossing back and forth with random gaps):
       const p = ChibiWalker.patrol(containerEl, {
         height:'40%', bottom:'6%', duration:10000,
         gapMin: 120000, gapMax: 240000,   // gap between crossings (ms)
         alternate: true,                  // flip direction each crossing
         startDelay: 0                     // ms before the FIRST appearance
       });                                 // (game bgs use 60000-180000 = 1-3 min)
       // -> returns { stop() }   // call p.stop() to remove & cancel

   The whole band at once — one crossing of the cast in a line, one after the
   other a short way apart, a different one leading each time:
       ChibiWalker.group(containerEl, { character: ['rumi','zoey','mira'],   // default: all three
                                        spacing: 0.1,   // gap between two, in figure widths
                                        ...any walk() option })
       // -> returns { walkers: [handles], stop() }; onDone fires when the last is off
       ChibiWalker.patrol(containerEl, { together: true, ... })   // every crossing is a group()
   In fly mode they swim in a loose V (the leader in the middle, the next two a
   little above and below her path).

   A figure that stays where it is put (previews, sandboxes, a scene that wants
   her standing): same element, same behaviour, no crossing — she steps in place,
   blinks, and a click still pops hearts and an action:
       ChibiWalker.stand(containerEl, { character: 'mira', height: '100%', flip: false })
       // -> returns { element, character, stop() }

   Fire a specific action on the live instance(s) — mainly for testing:
       ChibiWalker.trigger('zap' | 'jump' | 'flyout' | 'hearts' | 'random')

   ---- THE CAST: rumi, zoey, mira ----------------------------------------
   rumi is built in (her art is below). Her band mates live in their own files
   next to this one, <name>.chibi.js (zoey.chibi.js, mira.chibi.js), and use the
   SAME engine: every option and every behaviour here works for all of them.
       ChibiWalker.walk(el,   { character: 'zoey', ... })         // one of them
       ChibiWalker.patrol(el, { character: ['rumi','zoey','mira'], ... })
                                   // a list: a different one may come each crossing
       ChibiWalker.patrol(el, { character: ['rumi','zoey','mira'], together: true, ... })
                                   // …or all of them every crossing (see group above)
   The engine fetches a character's file by itself the first time she is asked for
   (from its own folder); until it lands, another of the asked-for cast (or rumi)
   walks instead. To have her ready up front:  ChibiWalker.load('mira', cb).
       ChibiWalker.characters()        // -> the names that are ready now
       ChibiWalker.trigger('jump', 'zoey')   // an action on one character only
   HOW A CHARACTER FILE LOOKS (the contract; see zoey.chibi.js):
       (window.ChibiCharacters = window.ChibiCharacters || {}).zoey = {
         svg   : '<svg class="chibi-svg" viewBox="…">…</svg>',
         css   : '.chibi-zoey .chibi-svg .arm-l{…}',    // optional, her own rules
         hearts: { x: 300, y: 140, color: '#e6394e' },  // optional (these = default)
         zap   : ['#96c8ff', '#f7fbff']                 // optional [glow, core, flash?] (flash: the burst at the strike point; her core colour if left out)
       };
     · svg: the same CANVAS as rumi — body centre x = 300, top of the hair y ≈ 146,
       soles y ≈ 1054 — so `height`, `bottom`, the shadow and the hearts mean the
       same for everyone. The viewBox keeps y 140..1070 and may be as wide as the
       figure needs, centred on x = 300 (rumi: "60 140 480 930").
       Draw the head the size of rumi's (her face is about 230 x 227 canvas
       units, chin at y ~ 558): zoey and mira are resized to it inside their
       files (PROPORTIONS there), so the tops of their hair sit lower than 146.
     · groups the engine animates:  .arm-l .arm-r .leg-l .leg-r (swing / step),
       .chibi-eyes (blink), .chibi-water (three circles at the top of the head,
       shown only in fly mode). Anything else she moves (hair, a skirt, a charm)
       is hers: a group + rules in `css`.
     · css: every selector starts with .chibi-<name> (the wrapper carries that
       class). The engine's own rules give rumi's pivots and swings; override
       what differs, e.g.  .chibi-zoey .chibi-svg .arm-l{transform-origin:…;
       animation-name:…}  and the raised arm of the fly pose:
       .chibi-zoey .chibi-act.chibi-arm-up .chibi-svg .arm-r{…}.

   ---- BEHAVIOUR (all automatic, all at this module level) --------------
   • Walk     — arms swing + legs step (CSS), with a vertical bob + ground shadow.
   • Fly mode — walk({mode:'fly'}): rotated 90° (head leads the travel direction),
                arm raised, no shadow, gliding fast edge-to-edge. Used by the reef
                background, where rumi "swims" past (rightward). Sandbox: reef-test.html.
   • Shadow   — a soft ground ellipse under the feet; sits on the wrapper so it
                stays grounded while the figure jumps / flies.
   • Blink    — the eyes squash shut briefly every few seconds (CSS).
   • Hearts   — big hearts rise above her head + fade; fired on a random per-
                instance timer (~5-14s) AND on every click.
   • Click    — clicking rumi pops hearts + ONE random action:
                  35% lightning zap   (SVG bolts in front of her)
                  35% light jump      (hops; shadow stays grounded)
                  30% raise a hand and fly up out of the screen (then the
                      patrol brings her back after the normal gap)
                Detected via a document capture-phase listener that hit-tests
                her live bounding box (robust even while she animates) and stops
                the click from reaching the scene behind her.

   ---- structure / notes -----------------------------------------------
   DOM per instance:  .chibi-walker (wrapper, WAAPI translateX walk)
                        └ .chibi-shadow (grounded)
                        └ .chibi-act    (jump/fly transforms)  └ svg.chibi-svg (flip)
   - All CSS (limb/blink keyframes, shadow, layers) is injected once into <head>;
     a character's own css is injected the first time she is used.
   - Pure DOM/SVG + Web Animations API. No dependencies. Works on file://.
   - The container is made position:relative automatically if it is static.
   ===================================================================== */
(function (global) {
  'use strict';

  /* ---- the character art: ONE copy (no ground shadow / hearts: those are
         separate layers made by this module). Design source with the full
         documentation (draw order, palette, coordinate system): rumi.html.
         2026-12 redesign, traced from the reference picture rumi2.jpg: true chibi
         proportions (head + hair ~45% of the height), two stacked buns + front
         quiff + a lobed ponytail on the viewer-left, wide face with ears and a
         hoop earring, thick slanted brows, half-lidded purple eyes with a heavy
         winged lash; yellow bomber (ribbed collar/cuffs/hem, lettered patch,
         red+teal badge, sleeve flag) over a crop tee + pendant, purple joggers,
         chunky two-strap sneakers. Bold warm-black outline + two-tone cel shade.
         Path numbers are in the reference picture's pixel space; the wrapper <g>
         maps them onto the canvas:  canvas = (1.73*x - 198.24, 1.73*y + 123.51)
         -> hair top y~146, soles y~1054, body centre x = 300 (same vertical span
         and centre line as the previous design, so `height`/`bottom` in the
         backgrounds and the hearts / zap / shadow positions keep their meaning).
         viewBox is 480 wide (the chibi is wider for the same height). ---- */
  var SVG_MARKUP =
'<svg class="chibi-svg" viewBox="60 140 480 930" xmlns="http://www.w3.org/2000/svg">' +
'<g transform="translate(-198.24,123.51) scale(1.73)" stroke="#1c0f16" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round" fill="none">' +

  /* 1. BRAID — BACK LOBES (behind the head) */
  /* lobe 1: the top of the ponytail, coming out from behind the buns */
  '<path fill="#d683d9" d="M238 72 C234 58 231 48 228 44.5 C221 44 213 47 208 51 C199 59 191 69 187 81 C185.5 86 185.5 91 188 94 L205 104 L236 86 Z"/>' +
  '<path fill="#a24fc4" stroke="none" d="M203 90 C202 84 206 76 213 72.5 C220 70 228 70 234 72 L217 91 C212 90.5 207 90.5 203 90 Z"/>' +
  '<path stroke-width="3" d="M194 74.5 C200 68 212 64 222 65.5 C227 66.5 231 69 234 72"/>' +
  /* lobe 2 */
  '<path fill="#d683d9" d="M220 88 C214 90.5 206 90.5 198 92 C194 92.5 191 93.5 188.5 94.5 C178 100 169 110 164.5 121 C161.5 129 161 138 162.5 145 C163.5 150 166 155 169 158.5 L208 150 L208 125 L214 100 Z"/>' +
  '<path fill="#a24fc4" stroke="none" d="M199 94.5 C189 100 179.5 110 174.5 122 C171.5 131 170.5 141 172.5 150.5 L206 147 L207 112 L215 93 Z"/>' +
  '<path stroke-width="3" d="M169.5 149 C172 136 180 124 191 117 C195 115 198 114.5 201 114"/>' +
  /* lobe 3 */
  '<path fill="#d683d9" d="M208 143 C200 145.5 192 147 186 149.5 C179 152 173 155 168.5 158.5 C161 166 155.5 176 154 187 C153 196 154.5 205 158.5 212 C160 215 162.5 217 165 218 L204 212 L206 150 Z"/>' +
  '<path fill="#a24fc4" stroke="none" d="M193.5 157 C184 161.5 175.5 170 171.5 181 C169 190 168.5 200 170.5 210 L201 206 L204 150 Z"/>' +
  '<path stroke-width="3" d="M190.5 157.5 C181 161 172 170 168 181 C165 190 164.5 200 166 208"/>' +
  /* lobe 4 (its top edge laps over lobe 3; tucks behind the ear, earring and jaw) */
  '<path fill="#d683d9" d="M206 198 C197 200.5 189 203.5 181.5 207 C175 210 169.5 213.5 165.5 217 C160 222.5 157.5 230 158 238 C158.5 248 163 258 171 265 L178 268 L212 265 C218.5 260 223.5 252.5 225.5 244 C226.5 240 226 236 225 232 L232 226 L228 206 Z"/>' +
  '<path fill="#a24fc4" stroke="none" d="M196 207 C191 217 189.5 232 193.5 246 C195.5 252 199 258 203 262 L211 262 C216.5 257 221 250.5 222.8 243.5 C223.6 240 223.2 236 222.4 232.5 L226 220 L222 204 Z"/>' +
  '<path stroke-width="3" d="M188 220 C185 227 185 235 188.5 241.5"/>' +
  '<path stroke-width="3" d="M171 223 C167.5 232 168 243 171.5 252"/>' +

  /* 2. LEGS (each grouped: baggy pant leg + ankle cuff + sock + chunky sneaker; steps at the hip) */
  '<g class="leg-l">' +
    '<path fill="#b98ace" stroke="none" d="M234.5 384 C233.5 404 232 426 230.5 445 C229.8 452 228.6 458 228.3 463 C228 467.5 229.5 471 233 473.5 C240 478 250 479.2 259 478.8 C267 478.4 274 476.2 278.5 472.5 C281 470 281.6 466 281.4 461 C281.2 441 283.5 416 287.5 396 L289 384 Z"/>' +
    '<path fill="#9166b2" stroke="none" d="M235 392 C234 412 232.5 432 231.5 448 C231 455 230 461 230.5 466 C231 470 234 473 239 475 C249 478 262 477.5 272 474.5 C276 473 279 470.5 280 467 C273 469.5 263 471 254 470.5 C247 470 242.5 466.5 241.5 460 C240.5 452 241.5 440 242 428 C242.5 414 243.5 402 244.5 392 Z M274 397 L287.4 397 C285 406 283.5 415 282.3 425 C279.5 416 277 406.5 274 397 Z"/>' +
    '<path d="M234.5 384 C233.5 404 232 426 230.5 445 C229.8 452 228.6 458 228.3 463 C228 467.5 229.5 471 233 473.5 C240 478 250 479.2 259 478.8 C267 478.4 274 476.2 278.5 472.5 C281 470 281.6 466 281.4 461 C281.2 441 283.5 416 287.5 396 L289 384"/>' +
    /* ribbed ankle cuff + a sliver of sock */
    '<path fill="#9166b2" stroke-width="3.4" d="M234.8 475.5 L274 477 L272.8 489 L236.2 487.5 Z"/>' +
    '<path fill="#c7a293" stroke-width="3" d="M255 487 L273 488 L273 497 L256 496.5 Z"/>' +
    /* sneaker: upper, inner-side shade, sole band, strap + lace arcs */
    '<path fill="#ecdde3" stroke="none" d="M232.5 484 C236 481 242 480.5 247 481.5 C251 482.3 254 484.5 255.5 488 L256.5 492.5 L273.5 492.5 C274.5 500 275.5 509 276 517.5 C276.3 521 276 524 275 526.5 C266 531.5 255 535 243 536.8 C233 538 222 537.5 213.5 534 C209.5 532 207.3 528.5 207 524.5 C206.8 519.5 208.5 514.5 211.5 510.5 C216.5 503.5 223 496.5 229.5 490.5 C230.5 488.2 231.5 486 232.5 484 Z"/>' +
    '<path fill="#b9a3ad" stroke="none" d="M256.5 493 L273 493 C274 502 275 511 275.5 518 C268 521.5 260 524 252 525.5 C255 516 256.5 504 256.5 493 Z"/>' +
    '<path fill="#c5a8b8" stroke="none" d="M207.5 523 C216 527.5 230 528.5 243 527.5 C255 526.5 267 522.5 276 517 C276.3 521 276 524 275 526.5 C266 531.5 255 535 243 536.8 C233 538 222 537.5 213.5 534 C209.5 532 207.3 528.5 207.5 523 Z"/>' +
    '<path d="M232.5 484 C236 481 242 480.5 247 481.5 C251 482.3 254 484.5 255.5 488 L256.5 492.5 L273.5 492.5 C274.5 500 275.5 509 276 517.5 C276.3 521 276 524 275 526.5 C266 531.5 255 535 243 536.8 C233 538 222 537.5 213.5 534 C209.5 532 207.3 528.5 207 524.5 C206.8 519.5 208.5 514.5 211.5 510.5 C216.5 503.5 223 496.5 229.5 490.5 C230.5 488.2 231.5 486 232.5 484 Z"/>' +
    '<path stroke-width="2.6" d="M207.5 523 C216 527.5 230 528.5 243 527.5 C255 526.5 267 522.5 276 517"/>' +
    '<path fill="#ecdde3" stroke-width="2.6" d="M222 494 C231 491.5 242 491.5 250.5 494.5 L250.5 501.5 C242 499.5 232 500 224 502.5 C221 503 219.5 500.5 220 498 C220.3 496.2 221 495 222 494 Z"/>' +
    '<path fill="#ecdde3" stroke-width="2.6" d="M216.5 503.5 C226 502 236 502.5 244.5 505 L246 512 C237.5 510 228 510 220 512.5 C216.5 513.5 214.2 511 214.5 508 C214.7 506 215.5 504.5 216.5 503.5 Z"/>' +
    '<path stroke-width="2.4" d="M215.5 514.5 C221 518.5 230 519.5 238 517.5 C241 516.5 243.5 515 245.5 513"/>' +
  '</g>' +
  '<g class="leg-r">' +
    '<path fill="#b98ace" stroke="none" d="M341.5 384 C342.5 404 344 426 345.5 445 C346.2 452 347.4 458 347.7 463 C348 467.5 346.5 471 343 473.5 C336 478 326 479.2 317 478.8 C309 478.4 302 476.2 297.5 472.5 C295 470 294.4 466 294.6 461 C294.8 441 292.5 416 288.5 396 L287 384 Z"/>' +
    '<path fill="#9166b2" stroke="none" d="M289.5 398 C293 416 295.5 440 295.8 460 C295.8 465 296.5 469 299 471.5 C304 475.5 312 477.5 320 477.5 C330 477.5 339 475.5 344 472 C337 472.5 327 473 318 471.5 C310 470 305.5 466 305 459 C304.5 440 302.5 418 299 398 Z"/>' +
    '<path d="M341.5 384 C342.5 404 344 426 345.5 445 C346.2 452 347.4 458 347.7 463 C348 467.5 346.5 471 343 473.5 C336 478 326 479.2 317 478.8 C309 478.4 302 476.2 297.5 472.5 C295 470 294.4 466 294.6 461 C294.8 441 292.5 416 288.5 396 L287 384"/>' +
    '<path fill="#9166b2" stroke-width="3.4" d="M341.2 475.5 L302 477 L303.2 489 L339.8 487.5 Z"/>' +
    '<path fill="#c7a293" stroke-width="3" d="M321 487 L303 488 L303 497 L320 496.5 Z"/>' +
    '<path fill="#ecdde3" stroke="none" d="M343.5 484 C340 481 334 480.5 329 481.5 C325 482.3 322 484.5 320.5 488 L319.5 492.5 L302.5 492.5 C301.5 500 300.5 509 300 517.5 C299.7 521 300 524 301 526.5 C310 531.5 321 535 333 536.8 C343 538 354 537.5 362.5 534 C366.5 532 368.7 528.5 369 524.5 C369.2 519.5 367.5 514.5 364.5 510.5 C359.5 503.5 353 496.5 346.5 490.5 C345.5 488.2 344.5 486 343.5 484 Z"/>' +
    '<path fill="#b9a3ad" stroke="none" d="M319.5 493 L303 493 C302 502 301 511 300.5 518 C308 521.5 316 524 324 525.5 C321 516 319.5 504 319.5 493 Z"/>' +
    '<path fill="#c5a8b8" stroke="none" d="M368.5 523 C360 527.5 346 528.5 333 527.5 C321 526.5 309 522.5 300 517 C299.7 521 300 524 301 526.5 C310 531.5 321 535 333 536.8 C343 538 354 537.5 362.5 534 C366.5 532 368.7 528.5 368.5 523 Z"/>' +
    '<path d="M343.5 484 C340 481 334 480.5 329 481.5 C325 482.3 322 484.5 320.5 488 L319.5 492.5 L302.5 492.5 C301.5 500 300.5 509 300 517.5 C299.7 521 300 524 301 526.5 C310 531.5 321 535 333 536.8 C343 538 354 537.5 362.5 534 C366.5 532 368.7 528.5 369 524.5 C369.2 519.5 367.5 514.5 364.5 510.5 C359.5 503.5 353 496.5 346.5 490.5 C345.5 488.2 344.5 486 343.5 484 Z"/>' +
    '<path stroke-width="2.6" d="M368.5 523 C360 527.5 346 528.5 333 527.5 C321 526.5 309 522.5 300 517"/>' +
    '<path fill="#ecdde3" stroke-width="2.6" d="M354 494 C345 491.5 334 491.5 325.5 494.5 L325.5 501.5 C334 499.5 344 500 352 502.5 C355 503 356.5 500.5 356 498 C355.7 496.2 355 495 354 494 Z"/>' +
    '<path fill="#ecdde3" stroke-width="2.6" d="M359.5 503.5 C350 502 340 502.5 331.5 505 L330 512 C338.5 510 348 510 356 512.5 C359.5 513.5 361.8 511 361.5 508 C361.3 506 360.5 504.5 359.5 503.5 Z"/>' +
    '<path stroke-width="2.4" d="M360.5 514.5 C355 518.5 346 519.5 338 517.5 C335 516.5 332.5 515 330.5 513"/>' +
  '</g>' +

  /* 3. HIPS — midriff skin, baggy hip block (laps over the leg tops), waistband, button, fly, pockets */
  '<path fill="#fdd6c5" stroke="none" d="M262 328 L314 328 L314 349 L262 349 Z"/>' +
  '<path fill="#b98ace" stroke="none" d="M236 356 L340 356 C341 378 341.5 388 342 397.5 L296 399.5 C293 397.3 290.5 396.5 288 396.5 C285.5 396.5 283 397.3 280 399.5 L234 397.5 C234.3 388 234.8 378 236 356 Z"/>' +
  '<path fill="#9166b2" stroke="none" d="M235.6 368 L246 368 C245 379 244.5 389 244.5 398 L234.2 397.6 C234.5 389 235 379 235.6 368 Z"/>' +
  '<path d="M235.8 368 C235 380 234.5 390 234.2 399"/>' +
  '<path d="M340.2 368 C341 380 341.5 390 341.8 399"/>' +
  '<path fill="#b98ace" stroke-width="3" d="M240 346.8 L336 346.8 L336 359.2 L240 359.2 Z"/>' +
  '<path fill="#b98ace" stroke-width="2.2" d="M285.5 348 L297.5 348 L297.5 358 L285.5 358 Z"/>' +
  '<circle cx="291.5" cy="353" r="2.3" fill="#c9a2de" stroke-width="1.8"/>' +
  '<path stroke-width="2.4" d="M286.5 359.5 L287.6 393"/>' +
  '<path stroke-width="2" d="M295.5 359.5 C296 367 296.4 373 295.6 378.5 C294.6 382.5 291.5 385 288 386"/>' +
  '<path stroke-width="2.2" d="M271 390 C277 393 283 394.2 288 394.2 C293 394.2 298.5 393 303 391"/>' +
  '<path stroke-width="2.2" d="M252.5 380 C249 386 245 391 240.5 394.5"/>' +
  '<path stroke-width="2.2" d="M322.5 378.5 C323 383.5 325 387 328 389.5 C330.5 391.5 333 393 335.5 394"/>' +

  /* 4. NECK (in the chin's shadow) */
  '<path fill="#c7a293" d="M274 240 L274 270 L305 270 L305 240 Z"/>' +

  /* 5. TORSO — crop tee, necklace, open yellow bomber (lining, panels, ribbed hem, patches), collar */
  '<path fill="#eed6e4" stroke-width="3" d="M266 266 C273 264.5 281 264 288.5 264 C296 264 304 264.5 311.5 266 L311.5 335.5 L266 335.5 Z"/>' +
  '<path fill="#d9c5d8" stroke="none" d="M267.5 266.3 C281 264.6 297 264.6 310 266.3 L310 269.4 C297 271.2 281 271.2 267.5 269.4 Z"/>' +
  '<path fill="#d9c0d4" stroke="none" d="M269 270 L274.5 271 L274.5 334 L269 334 Z"/>' +
  '<path stroke-width="2" d="M268 268.8 C281 270.8 297 270.8 310 268.8"/>' +
  /* necklace: chain (dark + light core) + bail + round pendant */
  '<path stroke-width="4.4" d="M269.5 267.5 C275 273 281 278.5 286 282.8"/>' +
  '<path stroke-width="4.4" d="M309.5 267 C303.5 272.8 296.5 278.6 290.8 282.8"/>' +
  '<path stroke="#cbbccc" stroke-width="1.8" d="M269.5 267.5 C275 273 281 278.5 286 282.8"/>' +
  '<path stroke="#cbbccc" stroke-width="1.8" d="M309.5 267 C303.5 272.8 296.5 278.6 290.8 282.8"/>' +
  '<path fill="#d6bbca" stroke-width="1.8" d="M285.6 282.4 h5.4 v6 h-5.4 Z"/>' +
  '<circle cx="288.4" cy="296.6" r="7.6" fill="#d6bbca" stroke-width="3"/>' +
  '<path stroke="#efe0ea" stroke-width="1.6" d="M284 294.2 C285 292.2 287 291 289 290.9"/>' +
  /* jacket lining strip along the viewer-left front edge */
  '<path fill="#9e8daa" stroke-width="2.4" d="M263.8 283 L269.4 285.6 C268.8 315 268 348 267.2 377 L260.6 377 C261.2 348 262.6 315 263.8 283 Z"/>' +
  /* viewer-left front panel + seam-side shade + ribbed hem band */
  '<path fill="#ffc94e" stroke="none" d="M256 263.5 C249 265 241.5 268.5 236.5 273 C234.5 275 233.8 277.5 233.8 280 C235.5 305 236.3 335 235 361 L261 364.5 C261.8 340 263 310 264.3 284 C262 278 259 271 256 263.5 Z"/>' +
  '<path fill="#eeae3a" stroke="none" d="M234.2 282 C236 305 236.8 335 235.6 360 L241 361 C242 335 241.5 305 240 282 Z"/>' +
  '<path d="M256 263.5 C249 265 241.5 268.5 236.5 273 C234.5 275 233.8 277.5 233.8 280 C235.5 305 236.3 335 235 361 L261 364.5 C261.8 340 263 310 264.3 284 C262 278 259 271 256 263.5 Z"/>' +
  '<path fill="#5b505b" stroke-width="3.4" d="M233.5 360 L261.3 363.5 L260.3 375.8 L236 374.2 Z"/>' +
  '<path stroke="#3a3039" stroke-width="1.4" d="M240.5 362.5 L241.5 373 M247 363.3 L247.6 373.5 M253.5 364 L253.8 374"/>' +
  /* viewer-left chest patch: two rows of chunky lettering around a white label */
  '<g transform="rotate(-2 250 302)" stroke="none">' +
    '<path fill="#6b3a2c" d="M240 287 h4.2 v8.4 h-4.2 Z M245.4 287 h4.2 v8.4 h-4.2 Z M250.8 287 h4.2 v8.4 h-4.2 Z M256.2 287 h3.8 v8.4 h-3.8 Z"/>' +
    '<path fill="#ffc94e" d="M241.6 288.8 h1.1 v4.9 h-1.1 Z M247 290.4 h1 v5 h-1 Z M252.4 287 h1 v5 h-1 Z"/>' +
    '<path fill="#fbfbfb" stroke="#1c0f16" stroke-width="1.9" d="M239.2 297 h21.6 v9.6 h-21.6 Z"/>' +
    '<path fill="none" stroke="#1c0f16" stroke-width="1.8" stroke-dasharray="1.5 1.2" stroke-linecap="butt" d="M242 301.8 H258"/>' +
    '<path fill="#6b3a2c" d="M240 308.6 h4.2 v9 h-4.2 Z M245.4 308.6 h4.2 v9 h-4.2 Z M250.8 308.6 h4.2 v9 h-4.2 Z M256.2 308.6 h3.8 v9 h-3.8 Z"/>' +
    '<path fill="#ffc94e" d="M241.6 308.6 h1 v5.4 h-1 Z M247 312.2 h1 v5.4 h-1 Z M252.4 308.6 h1 v5.4 h-1 Z"/>' +
  '</g>' +
  /* viewer-right front panel + ribbed hem band */
  '<path fill="#ffc94e" d="M320.5 263 C327.5 264.5 335 268 340 273 C341.5 275 342 277.5 341.8 280 C340.5 305 340 335 341 360.5 L312.5 361.5 C312.3 335 312 305 311 281 C314 276 317.5 270 320.5 263 Z"/>' +
  '<path fill="#5b505b" stroke-width="3.4" d="M312.3 361 L346 360 L345.3 371 L313.7 374.2 Z"/>' +
  '<path stroke="#3a3039" stroke-width="1.4" d="M320 362 L320.4 372.5 M327 361.8 L327.2 371.8 M334 361.5 L334 371 M340.5 361.3 L340.3 370.5"/>' +
  /* viewer-right chest patch: dark wavy badge with red + teal swirls */
  '<path fill="#2a2233" stroke-width="2.4" d="M320.9 271.6 C323.5 270.3 326 270.3 328 270.9 C331.5 272 334.8 274 336.6 276.6 C338 281 338.2 286 338 290.9 C338.6 296 338.8 301 338.7 305 C339 310 338.8 315 338 319.4 C337.5 324 336.3 328 334.4 330.9 C332.5 333.3 330.3 334.5 328 334.4 C325.8 334.2 323.8 333.2 322.3 331.6 C319.3 329.3 317 326 315.9 322.3 C315 318.5 315.5 314.5 316.6 310.9 C317.8 307.3 319.5 304 319.4 300.9 C318.5 298 315 297 313.7 295.1 C312.2 292.5 311.8 289.5 312.3 286.6 C312.8 283 314 279.5 315.9 276.6 C317.2 274.5 319 272.8 320.9 271.6 Z"/>' +
  '<path stroke="#c33a46" stroke-width="4.8" d="M318 278.5 C321.5 274.2 328 273.8 332 277.2 C335.6 280.8 335.2 288 331 291.4 C327.6 293.8 322.8 293.4 319.8 290.8"/>' +
  '<path fill="#4fa4b4" stroke="none" d="M317.6 284 C319.4 282.6 322 283.4 322.4 285.4 C324.4 284.6 326.2 283.8 327.6 282.4 L329 284.2 C327 286.2 324.6 287.4 322.2 288 C320.8 289.6 318.4 289.6 317.2 288 C316.2 286.8 316.4 285 317.6 284 Z"/>' +
  '<path stroke="#4fa4b4" stroke-width="3.8" d="M335.4 298.6 C330.6 296.6 324.8 297.8 322.6 302.2 C320.6 306.8 322.8 311.6 326.2 314.4 C323.6 318 323.4 322.6 326.4 325.4 C329.4 327.8 333.6 326.2 335 322.4"/>' +
  '<path fill="#c33a46" stroke="none" d="M327.6 303 C331 301.4 334.6 303.4 335.2 307.4 C335.7 311.4 333.4 314.4 331 316.8 C329.6 319 330 321.4 328.6 322.4 C326.8 320.2 327 316.6 328.4 313.6 C326 311 325.2 306.4 327.6 303 Z"/>' +
  /* ribbed collar, two halves hugging the neck (tops tuck behind the jaw) */
  '<path fill="#5b505b" stroke-width="3.4" d="M274.5 248 C267 249 260 251 257.5 255 C255 258.5 254.6 262 255.6 265.5 C257.2 271.5 261 277.8 266.5 283.8 L268.8 281.5 C266.6 275 265.8 268.5 266.5 263 C267.5 257 270.5 252 274.5 248 Z"/>' +
  '<path fill="#5b505b" stroke-width="3.4" d="M302.5 248 C309.5 249 315.5 251 317.6 255 C319.8 258.5 320.4 262 319.6 265.5 C318.4 271 315.5 276.5 311 281.3 L309.3 279.5 C310.5 274 310.8 268.5 310 264 C308.8 257.5 306 252 302.5 248 Z"/>' +

  '<path stroke="#7a6f7c" stroke-width="1.6" d="M260 258.5 C259.4 263 261 269 264.4 275"/>' +
  '<path stroke="#7a6f7c" stroke-width="1.6" d="M315.6 258.5 C316.2 263 315 268.5 312.6 274"/>' +

  /* 6. HEAD - ears, earring, face, hair (back bun, cap + hairline locks, top bun, front lobe), brows, eyes, nose, mouth */
  /* ears: skin, inner shadow (concha), helix + hook lines, outline. The ear's top arc is in FRONT of the hair (the cap's lower corners follow it). */
  '<path fill="#fdd6c5" stroke="none" d="M218.6 182.6 C218.2 182.1 216.8 180.5 216 179.6 C215.2 178.7 214.7 178 214 177.4 C213.3 176.8 212.7 176.2 212 175.8 C211.3 175.4 210.7 175 210 174.7 C209.3 174.4 208.7 174.3 208 174.2 C207.3 174.1 206.7 174 206 174.1 C205.3 174.2 204.7 174.2 204 174.5 C203.3 174.8 202.7 175.1 202 175.6 C201.3 176.1 200.6 176.8 200 177.4 C199.4 178 199 178.6 198.6 179.3 C198.2 180 197.9 180.6 197.6 181.4 C197.3 182.2 197.1 183.1 196.9 184 C196.7 184.9 196.6 186 196.5 187 C196.4 188 196.4 189 196.5 190 C196.6 191 196.7 192 196.9 193 C197.1 194 197.3 195 197.6 196 C197.9 197 198.2 198 198.6 199 C199 200 199.5 201 200 202 C200.5 203 200.9 203.9 201.6 204.9 C202.2 205.9 203.2 207.2 203.9 208 C204.6 208.8 205.1 209.3 205.7 210 C206.3 210.7 206.9 211.3 207.6 212 C208.3 212.7 209.1 213.5 210 214.2 C210.9 214.9 211.8 215.4 213 216 C214.2 216.6 215.7 217.2 217 217.6 C218.3 218 219.4 218.1 221 218.3 C222.6 218.5 225.6 218.7 226.5 218.8 L236 212 L232 186 Z"/>' +
  '<path fill="#c9a495" stroke="none" d="M204 184.6 L207 183.4 L209.5 184.3 L211.5 185.9 L212.8 187.6 L213.8 189.1 L215 190.6 L213 190.9 L211.2 192 L209.4 191.6 L208.6 189.6 L207.4 187.6 L205.4 186.5 L202.6 186.7 L202.1 185.2 Z M217.2 192.4 L215.2 191 L213 190.9 L211.4 192.3 L210.6 194.5 L210.5 197.5 L211.2 199.5 L212.4 201.3 L213.6 202.6 L211.5 203.3 L209.2 203.2 L207.6 202.6 L206.8 203.4 L207.8 204.8 L209 206.4 L210 208 L211.2 209.6 L213.5 210.4 L216.5 210.3 L219.6 210.4 L219.3 217.2 L226 218 L229 210 L225 192 Z"/>' +
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M204.7 185 L205.1 184.8 L205.5 184.6 L205.9 184.4 L206.2 184.3 L206.6 184.3 L206.9 184.2 L207.2 184.2 L207.5 184.2 L207.7 184.3 L208.1 184.4 L208.4 184.6 L208.8 184.9 L209.2 185.2 L209.7 185.6 L210.1 186 L210.5 186.4 L210.9 186.8 L211.2 187.3 L211.6 187.8 L211.9 188.2 L212.2 188.6 L212.5 189 L212.8 189.4 L213.2 189.9 L213.6 190.4 L214 190.8 L214.4 191.2 L214.8 191.7 L215.3 192.2 L215.8 192.6 L216.2 193.1 L216.6 193.4 L217.8 192.2 L217.6 191.9 L217.2 191.4 L216.8 190.8 L216.4 190.3 L216 189.8 L215.7 189.4 L215.3 188.9 L215 188.5 L214.7 188.1 L214.5 187.7 L214.2 187.3 L213.9 186.8 L213.5 186.3 L213.1 185.8 L212.7 185.3 L212.3 184.8 L211.8 184.3 L211.3 183.8 L210.7 183.3 L210.2 182.9 L209.6 182.6 L209 182.3 L208.4 182.1 L207.7 182 L207 182 L206.4 182.2 L205.9 182.4 L205.4 182.7 L204.9 183.1 L204.5 183.5 L204.2 183.9 L204.1 184.2 Z"/>' +
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M215.6 190.1 L215.2 190 L214.8 189.9 L214.1 189.8 L213.4 189.8 L212.8 190 L212.2 190.2 L211.7 190.6 L211.2 191 L210.8 191.6 L210.5 192.1 L210.2 192.7 L210 193.3 L209.9 194 L209.8 194.6 L209.7 195.3 L209.7 196 L209.7 196.7 L209.8 197.3 L209.9 198 L210.1 198.6 L210.3 199.2 L210.5 199.7 L210.7 200.2 L211 200.7 L211.3 201.1 L211.6 201.5 L211.9 201.8 L212.3 202.1 L212.7 202.4 L213.1 202.7 L213.5 202.9 L213.8 203 L214.2 202.6 L214 202.3 L213.7 202 L213.4 201.6 L213.1 201.3 L212.9 201 L212.6 200.6 L212.4 200.3 L212.2 199.9 L212 199.5 L211.8 199.1 L211.7 198.7 L211.5 198.2 L211.4 197.7 L211.3 197.1 L211.3 196.6 L211.3 196 L211.4 195.5 L211.5 194.9 L211.6 194.4 L211.8 193.9 L211.9 193.4 L212.2 193 L212.4 192.6 L212.6 192.4 L212.9 192.1 L213.2 191.9 L213.5 191.7 L213.8 191.6 L214.1 191.6 L214.5 191.6 L214.9 191.7 L215.2 191.7 Z"/>' +
  '<path stroke-width="3.6" d="M218.6 182.6 C218.2 182.1 216.8 180.5 216 179.6 C215.2 178.7 214.7 178 214 177.4 C213.3 176.8 212.7 176.2 212 175.8 C211.3 175.4 210.7 175 210 174.7 C209.3 174.4 208.7 174.3 208 174.2 C207.3 174.1 206.7 174 206 174.1 C205.3 174.2 204.7 174.2 204 174.5 C203.3 174.8 202.7 175.1 202 175.6 C201.3 176.1 200.6 176.8 200 177.4 C199.4 178 199 178.6 198.6 179.3 C198.2 180 197.9 180.6 197.6 181.4 C197.3 182.2 197.1 183.1 196.9 184 C196.7 184.9 196.6 186 196.5 187 C196.4 188 196.4 189 196.5 190 C196.6 191 196.7 192 196.9 193 C197.1 194 197.3 195 197.6 196 C197.9 197 198.2 198 198.6 199 C199 200 199.5 201 200 202 C200.5 203 200.9 203.9 201.6 204.9 C202.2 205.9 203.2 207.2 203.9 208 C204.6 208.8 205.1 209.3 205.7 210 C206.3 210.7 206.9 211.3 207.6 212 C208.3 212.7 209.1 213.5 210 214.2 C210.9 214.9 211.8 215.4 213 216 C214.2 216.6 215.7 217.2 217 217.6 C218.3 218 219.4 218.1 221 218.3 C222.6 218.5 225.6 218.7 226.5 218.8"/>' +
  '<path fill="#fdd6c5" stroke="none" d="M358.2 181.2 C358.5 180.8 359.4 179.4 360 178.6 C360.6 177.8 361.3 177 362 176.3 C362.7 175.6 363.3 175 364 174.6 C364.7 174.2 365.3 174 366 173.8 C366.7 173.7 367.3 173.6 368 173.5 C368.7 173.4 369.3 173.2 370 173.3 C370.7 173.4 371.3 173.9 372 174.3 C372.7 174.7 373.4 175.2 374 175.6 C374.6 176 375.1 176.4 375.6 176.9 C376.1 177.4 376.5 177.9 376.8 178.4 C377.1 178.9 377.4 179.5 377.6 180.2 C377.8 180.9 378 181.6 378.2 182.4 C378.4 183.2 378.5 184.1 378.6 185 C378.7 185.9 378.8 187 378.8 188 C378.8 189 378.8 190 378.7 191 C378.6 192 378.5 193 378.4 194 C378.2 195 378.1 195.9 377.8 196.8 C377.6 197.7 377.3 198.5 376.9 199.4 C376.5 200.3 376.1 201.2 375.6 202 C375.2 202.8 374.7 203.7 374.2 204.5 C373.7 205.3 373.2 206.2 372.6 207 C372 207.8 371.3 208.7 370.6 209.5 C369.9 210.3 369.2 211.1 368.4 211.8 C367.6 212.5 366.7 213.3 366 213.9 C365.3 214.5 364.7 215 364 215.4 C363.3 215.8 362.7 216.2 362 216.6 C361.3 216.9 360.7 217.2 360 217.5 C359.3 217.8 358.8 218.1 358 218.4 C357.2 218.7 356 219 355 219.2 C354 219.4 353.1 219.6 352 219.7 C350.9 219.8 349.1 219.9 348.5 219.9 L339 212 L343 186 Z"/>' +
  '<path fill="#c9a495" stroke="none" d="M372.4 184.8 L370.4 183.9 L368.2 183.8 L366 184.4 L364 185.6 L362 187.3 L360.2 189.4 L359 191.2 L359.6 192.6 L363 192.7 L365.6 192.5 L366.2 190.2 L367 188.2 L368.2 186.6 L370.5 186 L372.8 186.2 Z M357.4 193.4 L360.2 193 L362.2 193 L363.8 193.9 L364.6 195.6 L364.7 197.6 L364.1 199.5 L363.4 200.8 L365.4 200.8 L367.2 200.4 L368.6 200.6 L368.4 201.9 L367.2 203.3 L366.3 204.6 L365.3 205.9 L364.2 207.2 L362.9 208.6 L361.3 210 L358.6 211.6 L356.4 212.8 L354.2 213.8 L351 214.5 L346 212 L350 195 Z"/>' +
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M372.4 184.1 L372.2 183.8 L371.7 183.5 L371.2 183.1 L370.6 182.8 L370 182.7 L369.4 182.6 L368.7 182.5 L368.1 182.5 L367.4 182.6 L366.8 182.7 L366.1 182.9 L365.5 183.1 L364.9 183.4 L364.3 183.7 L363.8 184 L363.3 184.4 L362.7 184.8 L362.2 185.2 L361.6 185.7 L361.1 186.2 L360.6 186.8 L360.1 187.3 L359.7 187.9 L359.2 188.5 L358.8 189.1 L358.5 189.6 L358.2 190.2 L357.9 190.7 L357.6 191.3 L357.3 191.8 L357.1 192.2 L357 192.6 L358.6 193.4 L358.8 193.2 L359.1 192.8 L359.4 192.3 L359.7 191.9 L360.1 191.4 L360.4 190.9 L360.8 190.4 L361.2 189.9 L361.6 189.4 L362 188.9 L362.4 188.4 L362.9 188 L363.3 187.6 L363.8 187.1 L364.3 186.8 L364.7 186.4 L365.2 186.1 L365.6 185.8 L366 185.5 L366.5 185.3 L366.9 185.1 L367.4 184.9 L367.9 184.8 L368.3 184.7 L368.8 184.6 L369.3 184.6 L369.8 184.6 L370.2 184.6 L370.6 184.6 L371.1 184.7 L371.6 184.9 L372 184.9 Z"/>' +
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M358.6 194.2 L358.9 194.1 L359.3 194.1 L359.8 194 L360.3 193.9 L360.8 193.9 L361.2 193.9 L361.7 193.9 L362 193.9 L362.3 194 L362.6 194.2 L362.9 194.4 L363.1 194.5 L363.3 194.8 L363.5 195.1 L363.6 195.4 L363.8 195.8 L363.9 196.2 L363.9 196.6 L363.9 197.1 L363.9 197.5 L363.8 197.9 L363.7 198.3 L363.6 198.8 L363.4 199.2 L363.3 199.6 L363.1 199.9 L362.9 200.3 L362.7 200.6 L362.4 201 L362 201.5 L361.6 201.9 L361.4 202.2 L361.8 202.6 L362.1 202.4 L362.6 202.1 L363.1 201.8 L363.5 201.4 L363.9 201 L364.2 200.7 L364.5 200.3 L364.8 199.8 L365 199.3 L365.2 198.8 L365.4 198.3 L365.5 197.7 L365.6 197.1 L365.6 196.5 L365.5 196 L365.4 195.4 L365.3 194.9 L365.1 194.3 L364.9 193.8 L364.5 193.3 L364 192.8 L363.5 192.5 L363 192.3 L362.4 192.1 L361.8 192 L361.2 192 L360.6 192 L360.1 192.1 L359.6 192.1 L359 192.2 L358.5 192.3 L358.2 192.4 Z"/>' +
  '<path stroke-width="3.6" d="M358.2 181.2 C358.5 180.8 359.4 179.4 360 178.6 C360.6 177.8 361.3 177 362 176.3 C362.7 175.6 363.3 175 364 174.6 C364.7 174.2 365.3 174 366 173.8 C366.7 173.7 367.3 173.6 368 173.5 C368.7 173.4 369.3 173.2 370 173.3 C370.7 173.4 371.3 173.9 372 174.3 C372.7 174.7 373.4 175.2 374 175.6 C374.6 176 375.1 176.4 375.6 176.9 C376.1 177.4 376.5 177.9 376.8 178.4 C377.1 178.9 377.4 179.5 377.6 180.2 C377.8 180.9 378 181.6 378.2 182.4 C378.4 183.2 378.5 184.1 378.6 185 C378.7 185.9 378.8 187 378.8 188 C378.8 189 378.8 190 378.7 191 C378.6 192 378.5 193 378.4 194 C378.2 195 378.1 195.9 377.8 196.8 C377.6 197.7 377.3 198.5 376.9 199.4 C376.5 200.3 376.1 201.2 375.6 202 C375.2 202.8 374.7 203.7 374.2 204.5 C373.7 205.3 373.2 206.2 372.6 207 C372 207.8 371.3 208.7 370.6 209.5 C369.9 210.3 369.2 211.1 368.4 211.8 C367.6 212.5 366.7 213.3 366 213.9 C365.3 214.5 364.7 215 364 215.4 C363.3 215.8 362.7 216.2 362 216.6 C361.3 216.9 360.7 217.2 360 217.5 C359.3 217.8 358.8 218.1 358 218.4 C357.2 218.7 356 219 355 219.2 C354 219.4 353.1 219.6 352 219.7 C350.9 219.8 349.1 219.9 348.5 219.9"/>' +
  /* chunky hoop earring: hangs through the lobe; its right side tucks behind the jaw line; the hole shows the lobe + the hair behind */
  '<path fill="#d0bcd6" stroke="none" fill-rule="evenodd" d="M218.55 209.63 A9.75 13.9 -6 1 1 221.45 237.27 A9.75 13.9 -6 1 1 218.55 209.63 Z M220.6 210.2 C220.1 210.7 220 211.7 219.8 212.5 C219.6 213.3 219.6 214.2 219.5 215 C219.4 215.8 219.4 216.7 219.2 217.5 C219 218.3 218.7 218.9 218.5 219.6 C218.3 220.3 218.2 220.9 218.2 221.6 C218.2 222.3 218.3 223.1 218.5 223.8 C218.7 224.5 218.9 225.2 219.2 225.8 C219.5 226.4 219.8 227 220.2 227.5 C220.6 228 221.2 228.7 221.7 228.8 C222.2 229 222.8 228.7 223.2 228.4 C223.6 228.1 224.1 227.7 224.3 227.2 C224.6 226.7 224.6 226.1 224.7 225.4 C224.8 224.7 224.8 223.8 224.8 223 C224.8 222.2 224.6 221.5 224.5 220.8 C224.4 220.1 224.2 219.7 224.3 219 C224.4 218.3 224.7 217.4 224.9 216.5 C225.1 215.6 225.4 214.4 225.3 213.5 C225.2 212.6 225 211.6 224.6 211 C224.2 210.4 223.5 209.8 222.8 209.7 C222.1 209.6 221.1 209.7 220.6 210.2 Z"/>' +
  '<path fill="#e6dcea" stroke="none" d="M212.4 216.5 C211.6 220 211.6 224.5 212.6 228.5 C213.6 231.8 215.6 234.2 218.4 235.4 C216.4 233 215 229.6 214.4 225.6 C214 222.4 214.2 219 215 216 Z"/>' +
  '<path stroke-width="3.1" d="M218.55 209.63 A9.75 13.9 -6 1 1 221.45 237.27 A9.75 13.9 -6 1 1 218.55 209.63 Z"/>' +
  '<path stroke-width="2.3" d="M220.6 210.2 C220.1 210.7 220 211.7 219.8 212.5 C219.6 213.3 219.6 214.2 219.5 215 C219.4 215.8 219.4 216.7 219.2 217.5 C219 218.3 218.7 218.9 218.5 219.6 C218.3 220.3 218.2 220.9 218.2 221.6 C218.2 222.3 218.3 223.1 218.5 223.8 C218.7 224.5 218.9 225.2 219.2 225.8 C219.5 226.4 219.8 227 220.2 227.5 C220.6 228 221.2 228.7 221.7 228.8 C222.2 229 222.8 228.7 223.2 228.4 C223.6 228.1 224.1 227.7 224.3 227.2 C224.6 226.7 224.6 226.1 224.7 225.4 C224.8 224.7 224.8 223.8 224.8 223 C224.8 222.2 224.6 221.5 224.5 220.8 C224.4 220.1 224.2 219.7 224.3 219 C224.4 218.3 224.7 217.4 224.9 216.5 C225.1 215.6 225.4 214.4 225.3 213.5 C225.2 212.6 225 211.6 224.6 211 C224.2 210.4 223.5 209.8 222.8 209.7 C222.1 209.6 221.1 209.7 220.6 210.2 Z"/>' +
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M220.9 229.3 L221.1 229.5 L221.3 229.9 L221.6 230.3 L221.9 230.7 L222.2 231.1 L222.5 231.4 L222.9 231.8 L223.3 232.1 L223.9 232.4 L224.4 232.7 L224.9 232.8 L225.2 233 L225.6 232.4 L225.3 232.2 L224.9 231.8 L224.6 231.4 L224.3 231.1 L224 230.8 L223.8 230.4 L223.5 230 L223.3 229.7 L223.1 229.3 L222.8 228.9 L222.6 228.6 L222.5 228.3 Z"/>' +
  /* face: wide chibi head, soft pointed chin (its top is hidden under the hair) */
  '<path fill="#fdd6c5" stroke-width="3.8" d="M288 104 C299.3 103.6 309.3 104.5 318 106.5 C326.7 108.5 334.4 111.6 340 116 C345.6 120.4 348.8 127.3 351.5 133 C354.2 138.7 355 145.5 356 150 C357 154.5 357.1 157 357.3 160 C357.5 163 357.4 165.3 357.4 168 C357.4 170.7 357.5 173.5 357.4 176 C357.3 178.5 357.2 181 357 183 C356.8 185 356.6 186.3 356.3 188 C356 189.7 355.6 191.3 355.3 193 C355 194.7 354.7 196.2 354.3 198 C353.9 199.8 353.4 201.6 352.9 203.5 C352.4 205.4 351.9 207.5 351.3 209.5 C350.7 211.5 350.1 213.4 349.3 215.5 C348.5 217.6 347.5 219.9 346.5 222 C345.5 224.1 344.6 226 343.2 228 C341.8 230 339.9 232 338 234 C336.1 236 333.8 238.3 331.5 240 C329.2 241.7 326.6 242.8 324 244 C321.4 245.2 318.7 246.4 316 247.5 C313.3 248.6 310.7 249.9 308 250.8 C305.3 251.7 302.7 252.4 300 252.9 C297.3 253.4 294.7 253.9 292 254.1 C289.3 254.3 286.7 254.2 284 254 C281.3 253.8 278.7 253.4 276 252.9 C273.3 252.4 270.7 251.8 268 251 C265.3 250.2 262.7 249.5 260 248.4 C257.3 247.3 254.5 245.9 252 244.5 C249.5 243.1 247.2 241.8 245 240 C242.8 238.2 241 236 239 234 C237 232 234.5 230 232.9 228 C231.3 226 230.6 224 229.5 222 C228.4 220 227.3 218 226.5 216 C225.7 214 225.1 212 224.5 210 C223.9 208 223.3 206 222.8 204 C222.3 202 221.7 200 221.3 198 C220.9 196 220.6 194 220.3 192 C220 190 219.7 188 219.5 186 C219.3 184 219.2 182 219.1 180 C219 178 219 176 219 174 C219 172 218.9 170.7 219.1 168 C219.3 165.3 219.6 161 220 158 C220.4 155 220.7 153.7 221.5 150 C222.3 146.3 223.1 140.8 225 136 C226.9 131.2 228.8 125.5 233 121 C237.2 116.5 240.8 111.8 250 109 C259.2 106.2 276.7 104.4 288 104 Z"/>' +
  /* thin shadow the hair casts on the forehead (peeks out just under the hairline) */
  '<path stroke="#cfa797" stroke-width="6.6" d="M224.4 148 C224.7 147.3 225.4 145.3 226 144 C226.6 142.7 227.2 141.3 227.8 140 C228.5 138.7 229.2 137.3 230.1 136 C230.9 134.7 231.9 133.3 233.1 132 C234.2 130.7 235.6 129.3 237.2 128 C238.7 126.7 240.9 125.2 242.6 124.4 C244.3 123.6 246.8 123.6 247.6 123.4 L248 120.7 C248.7 120.8 250.5 121 252 121 C253.5 121 255.2 120.9 256.9 120.7 C258.6 120.5 260.7 119.9 262 119.6 C263.3 119.3 263.9 119.1 264.5 118.8 C265.1 118.5 265.6 118.1 265.8 118 L266.9 116.9 C267.6 117 269.4 117.5 271.1 117.6 C272.8 117.7 275 117.1 276.9 117.3 C278.8 117.5 280.4 118.2 282.6 118.7 C284.8 119.2 287.6 120.4 290.2 120.6 C292.8 120.8 296 120.2 298.3 119.8 C300.6 119.4 302.2 118.5 304 118 C305.8 117.5 307.8 117 309 116.9 C310.2 116.8 311.1 117.2 311.5 117.3 L312.9 118.9 C313.2 119 314 119.4 314.6 119.6 C315.2 119.8 315.6 120 316.5 120.2 C317.4 120.4 318.5 120.6 319.7 120.7 C320.9 120.8 322.3 120.8 323.5 120.8 C324.7 120.8 326.1 120.6 326.9 120.5 C327.6 120.4 327.8 120.4 328 120.4 L328.3 123 C328.8 123.1 330.1 123.6 331 123.8 C331.9 124 332.8 124.1 334 124.4 C335.2 124.7 337.1 124.9 338.3 125.6 C339.5 126.3 340.1 127.6 341.1 128.7 C342.1 129.8 343.3 130.8 344.3 132 C345.3 133.2 346.2 134.7 347.1 136 C347.9 137.3 348.6 138.7 349.3 140 C350 141.3 350.5 142.7 351 144 C351.5 145.3 352.3 147.3 352.6 148"/>' +

  /* back bun (small, behind the big one) */
  '<path fill="#d683d9" stroke="none" d="M232 74 C228 66 226.5 56 227.5 46 C229 35 235 26 244 20.5 C251 16 260 14 268 14.5 C274 15 279 18 283 23 L290 40 L262 70 Z"/>' +
  '<path fill="#a24fc4" stroke="none" d="M251 24 C257 25 263 30 265.5 36 C263 44 258 52 252 58 C247 54 240 53 234 56 C242 49 250 42 254 34 C255 30 254 27 251 24 Z"/>' +
  '<path fill="#a24fc4" stroke="none" d="M230.5 59.5 C237 54 246 53.5 252.5 58.5 L256 70 L233 73 Z"/>' +
  '<path d="M232 74 C228 66 226.5 56 227.5 46 C229 35 235 26 244 20.5 C251 16 260 14 268 14.5 C274 15 279 18 283 23"/>' +
  '<path stroke-width="3" d="M250 23 C256 23.5 262.5 28.5 265.5 35"/>' +
  '<path stroke-width="3" d="M230.5 58.5 C236 53.5 246 53 253 58.5"/>' +

  /* hair cap: the skull mass. Bottom edge = the hairline, built from 5 overlapping locks; lower corners ride on the ears' top arcs */
  '<path fill="#d683d9" stroke="none" d="M218.6 182.6 C218.2 182.1 216.8 180.5 216 179.6 C215.2 178.7 214.7 178 214 177.4 C213.3 176.8 212.7 176.2 212 175.8 C211.3 175.4 210.7 175 210 174.7 C209.3 174.4 208.6 174.3 208 174.2 C207.4 174.1 206.5 174.1 206.2 174.1 L206.2 174.1 C206.2 173.8 206.4 173 206.1 172 C205.8 171 205 169.3 204.6 168 C204.2 166.7 203.9 165.3 203.6 164 C203.3 162.7 203.1 161.3 202.8 160 C202.6 158.7 202.3 157.3 202.1 156 C201.8 154.7 201.7 153.3 201.6 152 C201.4 150.7 201.2 149.3 201.1 148 C200.9 146.7 200.9 145.3 200.9 144 C200.9 142.7 201.1 141.3 201.2 140 C201.3 138.7 201.3 137.3 201.4 136 C201.5 134.7 201.7 133.3 201.9 132 C202.1 130.7 202.2 129.3 202.3 128 C202.5 126.7 202.8 125.3 203.1 124 C203.3 122.7 203.6 121.3 203.9 120 C204.2 118.7 204.6 117.3 205 116 C205.4 114.7 205.7 113.3 206.2 112 C206.7 110.7 207.3 109.3 207.9 108 C208.5 106.7 209 105.3 209.7 104 C210.4 102.7 211.2 101.3 211.9 100 C212.7 98.7 213.4 97.3 214.2 96 C215 94.7 215.6 93.3 216.6 92 C217.6 90.7 218.9 89.3 220.1 88 C221.2 86.7 222.4 85.3 223.8 84 C225.1 82.7 226.5 81.3 228 80 C229.5 78.7 231 77.3 232.8 76 C234.5 74.7 237.2 72.9 238.4 72 C239.7 71.1 240.2 71 240.5 70.8 L258 60 L326 62 C327.5 63 332.5 66.3 335.1 68 C337.6 69.7 339.3 70.7 341.2 72 C343.2 73.3 344.9 74.7 346.5 76 C348.1 77.3 349.7 78.7 351.1 80 C352.5 81.3 353.6 82.7 354.8 84 C355.9 85.3 357 86.7 357.9 88 C358.8 89.3 359.5 90.7 360.4 92 C361.2 93.3 362.1 94.7 362.8 96 C363.5 97.3 364.1 98.7 364.8 100 C365.5 101.3 366.3 102.7 366.9 104 C367.5 105.3 367.9 106.7 368.4 108 C368.9 109.3 369.5 110.7 369.9 112 C370.4 113.3 370.7 114.7 371.1 116 C371.5 117.3 371.8 118.7 372.1 120 C372.4 121.3 372.9 122.7 373.1 124 C373.3 125.3 373.4 126.7 373.5 128 C373.6 129.3 373.8 130.7 373.9 132 C374 133.3 374.1 134.7 374.2 136 C374.3 137.3 374.3 138.7 374.3 140 C374.3 141.3 374.4 142.7 374.4 144 C374.4 145.3 374.3 146.7 374.3 148 C374.3 149.3 374.3 150.7 374.2 152 C374.1 153.3 374 154.7 373.9 156 C373.7 157.3 373.6 158.7 373.4 160 C373.3 161.3 373.3 162.7 373.1 164 C372.9 165.3 372.7 166.7 372.5 168 C372.3 169.3 372.2 170.9 372.1 172 C372 173.1 372 173.9 372 174.3 L372 174.3 C371.7 174.1 370.7 173.4 370 173.3 C369.3 173.2 368.7 173.4 368 173.5 C367.3 173.6 366.7 173.7 366 173.8 C365.3 174 364.7 174.2 364 174.6 C363.3 175 362.7 175.6 362 176.3 C361.3 177 360.6 177.8 360 178.6 C359.4 179.4 358.5 180.8 358.2 181.2 L358.2 181.2 C358.1 180.5 357.6 178.5 357.5 177 C357.4 175.5 357.4 173.5 357.3 172 C357.2 170.5 357.3 169.3 357.1 168 C357 166.7 356.8 165.3 356.6 164 C356.4 162.7 356.1 161.3 355.9 160 C355.7 158.7 355.5 157.3 355.1 156 C354.8 154.7 354.4 153.3 353.9 152 C353.5 150.7 353 149.3 352.6 148 C352.1 146.7 351.5 145.3 351 144 C350.5 142.7 350 141.3 349.3 140 C348.6 138.7 347.9 137.3 347.1 136 C346.2 134.7 345.3 133.2 344.3 132 C343.3 130.8 342.1 129.8 341.1 128.7 C340.1 127.6 339.5 126.3 338.3 125.6 C337.1 124.9 335.2 124.7 334 124.4 C332.8 124.1 331.9 124 331 123.8 C330.1 123.6 328.8 123.1 328.3 123 L328 120.4 C327.8 120.4 327.6 120.4 326.9 120.5 C326.1 120.6 324.7 120.8 323.5 120.8 C322.3 120.8 320.9 120.8 319.7 120.7 C318.5 120.6 317.4 120.4 316.5 120.2 C315.6 120 315.2 119.8 314.6 119.6 C314 119.4 313.2 119 312.9 118.9 L311.5 117.3 C311.1 117.2 310.2 116.8 309 116.9 C307.8 117 305.8 117.5 304 118 C302.2 118.5 300.6 119.4 298.3 119.8 C296 120.2 292.8 120.8 290.2 120.6 C287.6 120.4 284.8 119.2 282.6 118.7 C280.4 118.2 278.8 117.5 276.9 117.3 C275 117.1 272.8 117.7 271.1 117.6 C269.4 117.5 267.6 117 266.9 116.9 L265.8 118 C265.6 118.1 265.1 118.5 264.5 118.8 C263.9 119.1 263.3 119.3 262 119.6 C260.7 119.9 258.6 120.5 256.9 120.7 C255.2 120.9 253.5 121 252 121 C250.5 121 248.7 120.8 248 120.7 L247.6 123.4 C246.8 123.6 244.3 123.6 242.6 124.4 C240.9 125.2 238.7 126.7 237.2 128 C235.6 129.3 234.2 130.7 233.1 132 C231.9 133.3 230.9 134.7 230.1 136 C229.2 137.3 228.5 138.7 227.8 140 C227.2 141.3 226.6 142.7 226 144 C225.4 145.3 224.9 146.7 224.4 148 C224 149.3 223.6 150.7 223.2 152 C222.7 153.3 222.4 154.7 222 156 C221.6 157.3 220.9 158.7 220.5 160 C220.1 161.3 219.9 162.7 219.7 164 C219.4 165.3 219.2 166.7 219 168 C218.8 169.3 218.6 170.5 218.6 172 C218.5 173.5 218.5 175.2 218.5 177 C218.5 178.8 218.6 181.7 218.6 182.6 Z"/>' +
  '<path fill="#a24fc4" stroke="none" d="M223.8 84 L220.1 88 L216.6 92 L214.2 96 L211.9 100 L209.7 104 L207.9 108 L206.2 112 L205 116 L203.9 120 L203.1 124 L202.3 128 L201.9 132 L201.4 136 L201.2 140 L200.9 144 L201.1 148 L201.6 152 L202.1 156 L202.8 160 L203.6 164 L204.6 168 L206.1 172 L206.2 174.1 L208 174.2 L210 174.7 L212 175.8 L214 177.4 L216 179.6 L218.6 182.6 L218.5 177 L218.6 172 L219 168 L219.7 164 L220.5 160 L222 156 L223.2 152 L224.4 148 L226 144 L227.8 140 L230.1 136 L233.1 132 L237.2 128 L242.6 124.4 L247.6 123.4 L245 121.6 L242.9 118.9 L239.2 112.5 L236.6 104 L233.6 113.5 L229 117.5 L224.6 103 L221.6 112.5 L218.8 113.6 L216.2 106.5 L216.2 104 L217.2 100 L217.8 97 L219 92.5 L221.6 87.6 Z"/>' +
  '<path fill="#a24fc4" stroke="none" d="M328.3 123 L331 121 L335.8 118.5 L338.2 113.8 L341.6 118.4 L346 121.8 L351.5 106.5 L353.6 124 L357.5 127 L360.3 128 L362.2 124 L365.5 107.5 L367.6 126 L370.6 131 L373.7 130 L373.9 132 L374.2 136 L374.3 140 L374.4 144 L374.3 148 L374.2 152 L373.9 156 L373.4 160 L373.1 164 L372.5 168 L372.1 172 L372 174.3 L370 173.3 L368 173.5 L366 173.8 L364 174.6 L362 176.3 L360 178.6 L358.2 181.2 L357.5 177 L357.3 172 L357.1 168 L356.6 164 L355.9 160 L355.1 156 L353.9 152 L352.6 148 L351 144 L349.3 140 L347.1 136 L344.3 132 L341.1 128.7 L338.3 125.6 L334 124.4 L331 123.8 L328.3 123 Z"/>' +
  '<path fill="#a24fc4" stroke="none" d="M243 119.6 L246 112 L250 104.5 L251 111 L254 116.5 L259 120.4 Z M262 115.3 L261.5 109 L262.5 103.5 L265 109 L269 113.5 L270.5 117.5 L266.5 117 Z M314.5 119.4 L320 112.5 L326.5 103.5 L326.5 110.5 L329.5 115.5 L334 119 Z"/>' +
  '<path stroke-width="3.8" d="M218.6 182.6 C218.2 182.1 216.8 180.5 216 179.6 C215.2 178.7 214.7 178 214 177.4 C213.3 176.8 212.7 176.2 212 175.8 C211.3 175.4 210.7 175 210 174.7 C209.3 174.4 208.6 174.3 208 174.2 C207.4 174.1 206.5 174.1 206.2 174.1 L206.2 174.1 C206.2 173.8 206.4 173 206.1 172 C205.8 171 205 169.3 204.6 168 C204.2 166.7 203.9 165.3 203.6 164 C203.3 162.7 203.1 161.3 202.8 160 C202.6 158.7 202.3 157.3 202.1 156 C201.8 154.7 201.7 153.3 201.6 152 C201.4 150.7 201.2 149.3 201.1 148 C200.9 146.7 200.9 145.3 200.9 144 C200.9 142.7 201.1 141.3 201.2 140 C201.3 138.7 201.3 137.3 201.4 136 C201.5 134.7 201.7 133.3 201.9 132 C202.1 130.7 202.2 129.3 202.3 128 C202.5 126.7 202.8 125.3 203.1 124 C203.3 122.7 203.6 121.3 203.9 120 C204.2 118.7 204.6 117.3 205 116 C205.4 114.7 205.7 113.3 206.2 112 C206.7 110.7 207.3 109.3 207.9 108 C208.5 106.7 209 105.3 209.7 104 C210.4 102.7 211.2 101.3 211.9 100 C212.7 98.7 213.4 97.3 214.2 96 C215 94.7 215.6 93.3 216.6 92 C217.6 90.7 218.9 89.3 220.1 88 C221.2 86.7 222.4 85.3 223.8 84 C225.1 82.7 226.5 81.3 228 80 C229.5 78.7 231 77.3 232.8 76 C234.5 74.7 237.2 72.9 238.4 72 C239.7 71.1 240.2 71 240.5 70.8 L258 60"/>' +
  '<path stroke-width="3.8" d="M326 62 C327.5 63 332.5 66.3 335.1 68 C337.6 69.7 339.3 70.7 341.2 72 C343.2 73.3 344.9 74.7 346.5 76 C348.1 77.3 349.7 78.7 351.1 80 C352.5 81.3 353.6 82.7 354.8 84 C355.9 85.3 357 86.7 357.9 88 C358.8 89.3 359.5 90.7 360.4 92 C361.2 93.3 362.1 94.7 362.8 96 C363.5 97.3 364.1 98.7 364.8 100 C365.5 101.3 366.3 102.7 366.9 104 C367.5 105.3 367.9 106.7 368.4 108 C368.9 109.3 369.5 110.7 369.9 112 C370.4 113.3 370.7 114.7 371.1 116 C371.5 117.3 371.8 118.7 372.1 120 C372.4 121.3 372.9 122.7 373.1 124 C373.3 125.3 373.4 126.7 373.5 128 C373.6 129.3 373.8 130.7 373.9 132 C374 133.3 374.1 134.7 374.2 136 C374.3 137.3 374.3 138.7 374.3 140 C374.3 141.3 374.4 142.7 374.4 144 C374.4 145.3 374.3 146.7 374.3 148 C374.3 149.3 374.3 150.7 374.2 152 C374.1 153.3 374 154.7 373.9 156 C373.7 157.3 373.6 158.7 373.4 160 C373.3 161.3 373.3 162.7 373.1 164 C372.9 165.3 372.7 166.7 372.5 168 C372.3 169.3 372.2 170.9 372.1 172 C372 173.1 372 173.9 372 174.3 L372 174.3 C371.7 174.1 370.7 173.4 370 173.3 C369.3 173.2 368.7 173.4 368 173.5 C367.3 173.6 366.7 173.7 366 173.8 C365.3 174 364.7 174.2 364 174.6 C363.3 175 362.7 175.6 362 176.3 C361.3 177 360.6 177.8 360 178.6 C359.4 179.4 358.5 180.8 358.2 181.2"/>' +
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M220.2 182.6 L220.2 181.5 L220.2 180.1 L220.2 178.5 L220.1 177 L220.1 175.7 L220.1 174.4 L220.2 173.2 L220.2 172.1 L220.3 171.1 L220.4 170.1 L220.5 169.2 L220.6 168.2 L220.8 167.2 L220.9 166.3 L221.1 165.3 L221.3 164.3 L221.5 163.3 L221.6 162.3 L221.8 161.4 L222.1 160.5 L222.4 159.6 L222.8 158.6 L223.2 157.6 L223.6 156.5 L223.9 155.5 L224.2 154.5 L224.5 153.5 L224.8 152.5 L225.1 151.5 L225.4 150.5 L225.8 149.6 L226.1 148.6 L226.5 147.6 L226.8 146.6 L227.2 145.7 L227.7 144.7 L228.1 143.7 L228.5 142.8 L229 141.8 L229.5 140.8 L230 139.9 L230.6 138.9 L231.1 138 L231.7 137.1 L232.3 136.1 L233 135.2 L233.8 134.3 L234.6 133.4 L235.5 132.4 L236.4 131.4 L237.4 130.5 L238.4 129.6 L239.6 128.6 L240.9 127.6 L242.1 126.7 L243.3 126 L244.4 125.4 L245.6 125 L246.9 124.7 L247.7 124.4 L247.5 122.4 L246.6 122.4 L245.2 122.3 L243.6 122.5 L241.9 122.8 L240.3 123.6 L238.8 124.5 L237.3 125.4 L235.9 126.4 L234.6 127.4 L233.5 128.5 L232.5 129.6 L231.5 130.6 L230.6 131.7 L229.8 132.8 L229.1 133.9 L228.4 134.9 L227.8 136 L227.2 137.1 L226.7 138.1 L226.2 139.2 L225.7 140.2 L225.2 141.2 L224.8 142.3 L224.3 143.3 L223.9 144.3 L223.5 145.4 L223.2 146.4 L222.8 147.4 L222.5 148.4 L222.1 149.5 L221.8 150.5 L221.5 151.5 L221.2 152.5 L220.9 153.5 L220.7 154.5 L220.4 155.5 L220.1 156.4 L219.7 157.4 L219.3 158.4 L218.9 159.5 L218.6 160.6 L218.4 161.7 L218.2 162.7 L218 163.7 L217.8 164.7 L217.7 165.7 L217.5 166.8 L217.4 167.8 L217.2 168.8 L217.1 169.7 L217 170.8 L216.9 171.9 L216.9 173.1 L216.8 174.4 L216.8 175.7 L216.9 177 L216.9 178.5 L216.9 180.1 L216.9 181.6 L217 182.6 Z"/>' +
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M241.4 119.3 L241.9 119.7 L242.6 120.2 L243.4 120.6 L244.2 121.1 L245.1 121.4 L245.9 121.7 L246.8 121.9 L247.8 122.2 L248.8 122.3 L249.8 122.5 L250.9 122.6 L252 122.6 L253.2 122.6 L254.5 122.5 L255.8 122.4 L257.1 122.3 L258.5 122 L259.9 121.7 L261.3 121.4 L262.4 121.1 L263.2 120.8 L263.9 120.6 L264.5 120.3 L265.1 120.1 L265.6 119.7 L266.1 119.4 L266.4 119 L266.6 118.8 L265.4 117 L265.1 117.1 L264.7 117.2 L264.3 117.4 L263.9 117.5 L263.5 117.7 L263 117.8 L262.4 118 L261.6 118.1 L260.5 118.4 L259.3 118.7 L257.9 118.9 L256.7 119.1 L255.5 119.3 L254.3 119.3 L253.1 119.4 L252 119.4 L251 119.4 L250 119.4 L249.1 119.3 L248.2 119.2 L247.3 119.2 L246.4 119.1 L245.6 119 L244.8 118.9 L243.9 118.9 L243 118.9 L242.2 118.8 L241.6 118.9 Z"/>' +
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M261.4 115.3 L261.8 115.7 L262.5 116.1 L263.2 116.6 L263.9 117.1 L264.5 117.4 L265.2 117.7 L265.8 118 L266.6 118.3 L267.5 118.5 L268.5 118.8 L269.7 119 L271.1 119.2 L272.6 119.2 L274.1 119 L275.5 118.9 L276.8 118.9 L278 119.1 L279.2 119.5 L280.6 119.9 L282.1 120.3 L283.9 120.8 L285.8 121.4 L287.9 122 L290.1 122.3 L292.3 122.3 L294.6 122.1 L296.7 121.8 L298.6 121.5 L300.4 121 L301.9 120.5 L303.2 120 L304.4 119.5 L305.6 119.3 L306.8 119 L308.1 118.7 L309.5 118.3 L310.9 117.6 L312.1 116.8 L313.3 116 L314.4 115.3 L315.6 114.6 L316.8 113.9 L317.9 113.2 L318.6 112.7 L318.4 112.3 L317.5 112.4 L316.3 112.7 L314.9 113.1 L313.6 113.5 L312.3 114 L310.9 114.6 L309.7 115.1 L308.5 115.5 L307.4 115.8 L306.3 116 L305 116.2 L303.6 116.5 L302.1 116.9 L300.8 117.4 L299.4 117.8 L298 118.1 L296.2 118.4 L294.2 118.7 L292.2 118.9 L290.3 118.9 L288.6 118.6 L286.7 118.1 L284.8 117.6 L283.1 117.1 L281.5 116.7 L280.1 116.3 L278.6 115.9 L277 115.7 L275.4 115.7 L273.8 115.8 L272.3 116 L271.1 116 L270.1 116 L269.1 115.8 L268.1 115.7 L267.2 115.5 L266.4 115.5 L265.7 115.5 L265.1 115.4 L264.5 115.3 L263.7 115.2 L262.9 115.1 L262.1 114.9 L261.6 114.9 Z"/>' +
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M312.8 119.1 L313 119.4 L313.4 119.7 L313.8 120.1 L314.3 120.4 L314.7 120.7 L315.1 121 L315.6 121.3 L316.2 121.6 L316.9 121.8 L317.7 122 L318.6 122.1 L319.6 122.3 L320.5 122.4 L321.5 122.4 L322.6 122.4 L323.5 122.4 L324.4 122.4 L325.3 122.3 L326.2 122.2 L327.2 122.1 L328.2 121.8 L329.3 121.5 L330.4 121.2 L331.3 121 L332.1 120.7 L332.9 120.4 L333.6 120.1 L334.2 119.9 L334.8 119.5 L335.3 119.2 L335.6 118.9 L335.9 118.6 L335.7 118.2 L335.4 118.1 L334.9 118 L334.4 118 L333.8 117.9 L333.1 118 L332.4 118.1 L331.6 118.1 L330.7 118.2 L329.7 118.4 L328.6 118.6 L327.6 118.8 L326.6 118.9 L325.8 119 L325 119.1 L324.3 119.2 L323.5 119.2 L322.6 119.2 L321.6 119.2 L320.7 119.2 L319.8 119.1 L319 119.1 L318.2 119 L317.5 118.9 L316.8 118.8 L316.3 118.8 L315.8 118.8 L315.4 118.8 L314.9 118.8 L314.4 118.7 L313.9 118.7 L313.4 118.6 L313 118.7 Z"/>' +
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M327.9 124.2 L328.4 124.5 L329 124.7 L329.8 125.1 L330.6 125.4 L331.4 125.5 L332.1 125.7 L332.8 125.9 L333.6 126.1 L334.7 126.3 L335.7 126.6 L336.7 126.9 L337.3 127.2 L337.8 127.6 L338.3 128.2 L338.9 129 L339.7 130 L340.6 130.8 L341.4 131.6 L342.2 132.4 L342.9 133.1 L343.6 134 L344.3 134.9 L345 135.9 L345.6 136.9 L346.2 137.9 L346.8 138.8 L347.4 139.8 L347.9 140.7 L348.3 141.6 L348.8 142.6 L349.2 143.6 L349.6 144.6 L350 145.5 L350.4 146.5 L350.8 147.5 L351.2 148.5 L351.6 149.5 L351.9 150.5 L352.3 151.5 L352.6 152.4 L352.9 153.4 L353.3 154.4 L353.5 155.4 L353.8 156.3 L354 157.3 L354.2 158.2 L354.3 159.2 L354.5 160.2 L354.7 161.2 L354.9 162.2 L355.1 163.2 L355.2 164.2 L355.4 165.2 L355.5 166.2 L355.7 167.2 L355.8 168.1 L355.8 169 L355.8 170 L355.9 171 L355.9 172 L355.9 173.2 L356 174.5 L356 175.9 L356.1 177.1 L356.3 178.4 L356.5 179.7 L356.7 180.7 L356.8 181.5 L359.6 180.9 L359.4 180.2 L359.2 179.2 L359 178 L358.9 176.9 L358.8 175.7 L358.8 174.4 L358.7 173.2 L358.7 172 L358.7 170.9 L358.6 169.9 L358.6 168.9 L358.5 167.9 L358.4 166.8 L358.3 165.8 L358.1 164.8 L358 163.8 L357.8 162.8 L357.6 161.8 L357.5 160.8 L357.3 159.8 L357.1 158.8 L356.9 157.8 L356.7 156.7 L356.5 155.7 L356.2 154.6 L355.9 153.6 L355.6 152.6 L355.3 151.6 L355 150.5 L354.6 149.5 L354.3 148.5 L353.9 147.5 L353.5 146.5 L353.2 145.5 L352.8 144.5 L352.4 143.4 L352 142.4 L351.6 141.4 L351.2 140.4 L350.7 139.3 L350.2 138.2 L349.7 137.2 L349.1 136.1 L348.5 135.1 L347.9 134 L347.2 133 L346.5 131.9 L345.7 130.9 L344.9 129.9 L344 129 L343.2 128.2 L342.5 127.4 L341.9 126.7 L341.2 125.8 L340.4 124.9 L339.3 124 L337.9 123.4 L336.6 123.1 L335.4 122.9 L334.4 122.7 L333.5 122.6 L332.7 122.5 L332 122.4 L331.4 122.2 L330.7 122.1 L329.9 122 L329.2 121.8 L328.7 121.8 Z"/>' +
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M336.8 126.5 L337.3 126.5 L338.1 126.7 L339 126.8 L339.8 126.9 L340.6 126.9 L341.4 127 L342.1 127 L342.9 127 L343.8 127 L344.8 127 L345.7 127 L346.4 126.9 L346.4 126.7 L345.8 126.5 L344.9 126.3 L344 126 L343.1 125.8 L342.3 125.6 L341.6 125.5 L340.9 125.3 L340.2 125.1 L339.4 124.9 L338.5 124.7 L337.8 124.5 L337.2 124.3 Z"/>' +
  /* strand lines sweeping up and back from the temples (tapered) */
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M237.9 75.6 L237.6 76.3 L237 77.3 L236.4 78.5 L235.9 79.6 L235.5 80.6 L235.1 81.6 L234.8 82.7 L234.4 83.7 L234.2 84.7 L233.9 85.7 L233.6 86.7 L233.4 87.8 L233.2 88.8 L233.1 89.9 L233 90.9 L232.9 91.9 L232.9 92.9 L232.8 93.9 L232.8 94.9 L232.8 96 L232.8 97 L232.9 98.1 L233 99.1 L233.1 100.1 L233.3 101.1 L233.5 102.1 L233.7 103.1 L234 104.2 L234.4 105.2 L234.8 106.3 L235.2 107.3 L235.6 108.2 L236 109 L236.4 109.7 L236.8 110.3 L237 110.7 L237.4 110.5 L237.2 110 L237 109.4 L236.7 108.7 L236.4 107.8 L236.1 106.9 L235.8 105.9 L235.5 104.9 L235.3 103.8 L235.1 102.9 L235 101.9 L234.9 100.9 L234.9 99.9 L234.8 98.9 L234.7 97.9 L234.7 97 L234.7 96 L234.8 95.1 L234.9 94.1 L235 93.1 L235.2 92.1 L235.3 91.1 L235.4 90.1 L235.5 89.2 L235.7 88.2 L235.9 87.3 L236.1 86.3 L236.4 85.3 L236.7 84.3 L236.9 83.3 L237.2 82.4 L237.6 81.4 L237.9 80.4 L238.3 79.4 L238.9 78.2 L239.3 77.2 L239.7 76.4 Z"/>' +
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M217.6 97 L217.4 97.5 L217.1 98.2 L216.9 99 L216.6 99.9 L216.2 100.7 L215.9 101.7 L215.5 102.8 L215.2 103.8 L214.9 104.8 L214.7 105.8 L214.5 106.9 L214.4 107.9 L214.2 108.9 L214.1 109.9 L214 110.9 L214 112 L214 113 L214 114.1 L214.1 115.1 L214.3 116.2 L214.5 117.2 L214.8 118.3 L215.1 119.3 L215.4 120.4 L215.8 121.4 L216.2 122.4 L216.6 123.5 L217.1 124.5 L217.6 125.5 L218.1 126.4 L218.7 127.4 L219.3 128.5 L220 129.6 L220.9 130.8 L221.6 131.9 L222.2 132.6 L223 132.2 L222.6 131.3 L222.1 130.1 L221.5 128.8 L220.9 127.5 L220.4 126.5 L220 125.5 L219.5 124.5 L219.1 123.5 L218.7 122.5 L218.4 121.6 L218 120.6 L217.7 119.6 L217.5 118.7 L217.3 117.7 L217.1 116.8 L217 115.8 L216.9 114.9 L216.9 113.9 L216.8 113 L216.8 112 L216.8 111.1 L216.8 110.1 L216.9 109.1 L216.9 108.1 L217 107.1 L217 106.2 L217.1 105.2 L217.2 104.2 L217.4 103.2 L217.5 102.2 L217.7 101.1 L217.8 100.1 L217.9 99.2 L218 98.3 L218 97.6 L218 97 Z"/>' +
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M203.2 129.6 L203.3 130.3 L203.4 131.2 L203.6 132.3 L203.8 133.2 L203.9 134 L204.1 134.7 L204.2 135.4 L204.3 136.2 L204.5 137.1 L204.6 138.1 L204.7 139.2 L204.9 140.2 L205.2 141.3 L205.5 142.3 L205.8 143.3 L206.1 144.4 L206.4 145.4 L206.8 146.4 L207.2 147.5 L207.8 148.6 L208.4 149.7 L209.2 150.8 L210 151.9 L210.8 152.8 L211.4 153.5 L211.9 154 L212.5 154.5 L213.1 155 L213.8 155.5 L214.6 156.2 L215.5 156.8 L216.5 157.3 L217.6 157.7 L218.7 158 L219.7 158.2 L220.4 158.3 L220.8 156.9 L220.2 156.6 L219.3 156.2 L218.3 155.8 L217.5 155.3 L216.8 154.8 L216.1 154.2 L215.3 153.6 L214.6 153 L214.1 152.6 L213.6 152.2 L213.2 151.8 L212.6 151.2 L211.9 150.4 L211.1 149.4 L210.4 148.4 L209.7 147.4 L209.3 146.5 L208.9 145.6 L208.5 144.6 L208.2 143.6 L207.8 142.7 L207.5 141.7 L207.2 140.7 L207 139.8 L206.8 138.8 L206.6 137.8 L206.5 136.8 L206.3 135.8 L206.1 135 L205.9 134.3 L205.7 133.5 L205.4 132.8 L205.1 131.9 L204.7 130.9 L204.3 130 L204 129.4 Z"/>' +
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M334.6 71.1 L334.8 71.6 L335.2 72.3 L335.6 73.1 L335.9 73.8 L336.3 74.4 L336.6 75 L337 75.6 L337.4 76.4 L337.9 77.3 L338.5 78.3 L339.1 79.3 L339.7 80.3 L340.1 81.3 L340.5 82.3 L340.8 83.3 L341.2 84.3 L341.5 85.3 L341.8 86.3 L342.1 87.3 L342.3 88.2 L342.5 89.2 L342.7 90.2 L342.9 91.2 L343 92.1 L343 93.1 L343 94.1 L343 95 L343 96 L343 97 L343 97.9 L343 98.9 L342.9 99.8 L342.8 100.8 L342.6 101.7 L342.3 102.7 L342 103.7 L341.8 104.7 L341.5 105.7 L341.2 106.6 L340.8 107.5 L340.4 108.5 L339.9 109.5 L339.4 110.5 L339 111.4 L338.6 112.1 L338.4 112.6 L338.1 113.1 L338 113.4 L338.4 113.8 L338.7 113.6 L339.2 113.3 L339.7 112.8 L340.2 112.2 L340.8 111.5 L341.5 110.5 L342.3 109.5 L342.9 108.5 L343.3 107.4 L343.7 106.4 L344 105.3 L344.3 104.3 L344.6 103.3 L344.8 102.3 L345.1 101.2 L345.3 100.2 L345.4 99.1 L345.5 98.1 L345.6 97 L345.6 96 L345.6 95 L345.5 93.9 L345.4 92.9 L345.2 91.9 L345 90.8 L344.8 89.8 L344.5 88.8 L344.3 87.8 L344 86.7 L343.7 85.7 L343.3 84.7 L342.9 83.7 L342.5 82.7 L342.1 81.7 L341.6 80.7 L341 79.7 L340.4 78.6 L339.8 77.5 L339.2 76.5 L338.6 75.6 L338.1 74.9 L337.7 74.3 L337.3 73.8 L336.9 73.2 L336.4 72.6 L335.8 71.9 L335.4 71.3 L335 70.9 Z"/>' +
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M363.1 106.5 L363.2 106.7 L363.3 107.1 L363.4 107.5 L363.6 108.1 L363.7 108.9 L363.8 109.9 L363.9 111 L364 112 L364 113 L363.9 114 L363.8 115 L363.7 116 L363.5 117 L363.4 117.9 L363.3 118.9 L363.1 119.8 L362.8 120.7 L362.4 121.6 L362 122.6 L361.6 123.5 L361.1 124.5 L360.6 125.5 L360 126.4 L359.4 127.4 L358.7 128.4 L358 129.5 L357.2 130.5 L356.4 131.3 L355.7 132.2 L354.8 133 L354.1 133.7 L353.5 134.2 L354.1 135 L354.7 134.6 L355.7 134.1 L356.7 133.4 L357.8 132.7 L358.7 131.7 L359.5 130.7 L360.4 129.6 L361.2 128.6 L361.9 127.6 L362.5 126.5 L363 125.5 L363.5 124.5 L364 123.4 L364.4 122.4 L364.7 121.3 L364.9 120.2 L365 119.1 L365.1 118.1 L365.1 117 L365 116 L365.1 115 L365.1 114 L365.1 113 L365 112 L364.9 110.9 L364.7 109.8 L364.5 108.8 L364.2 107.9 L364 107.3 L363.7 106.8 L363.5 106.5 L363.3 106.3 Z"/>' +
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M372.7 137.3 L372.3 137.9 L371.9 138.8 L371.4 139.8 L370.9 140.6 L370.5 141.3 L370.1 141.9 L369.6 142.7 L369.1 143.6 L368.7 144.6 L368.4 145.6 L368 146.6 L367.6 147.6 L367.2 148.5 L366.7 149.4 L366.2 150.3 L365.5 151.2 L364.7 152.2 L363.7 153.2 L362.6 154.2 L361.7 155.1 L360.8 155.9 L360 156.8 L359.3 157.5 L358.7 158 L359.7 159.2 L360.3 158.9 L361.2 158.3 L362.3 157.7 L363.3 156.9 L364.3 156 L365.4 155 L366.5 153.9 L367.5 152.8 L368.2 151.7 L368.8 150.6 L369.3 149.5 L369.8 148.4 L370.2 147.4 L370.5 146.3 L370.8 145.3 L371.1 144.4 L371.4 143.7 L371.8 143 L372.2 142.3 L372.7 141.4 L373 140.4 L373.3 139.3 L373.6 138.4 L373.7 137.7 Z"/>' +

  /* big top bun (outer loop) */
  '<path fill="#d683d9" d="M259 86 C256 78 254.5 68 255.5 58 C257 46 262.5 35.5 271 28 C279 21.5 289 19 299 19.5 C309 20 318 24.5 324 32 C329.5 39 331.5 48 330.5 57 C330 63 328 69 325 74 L318 100 L266 100 Z"/>' +
  /* front lobe: the egg-shaped quiff that falls to the centre of the hairline */
  '<path fill="#d683d9" stroke="none" d="M291 120.8 C285 119.6 279.5 118.2 275 115.6 C270.5 113 266.5 109 263.5 104 C261 99.5 260 95 260 91 C259.5 82 261.5 72 266 63.5 C271 54 279.5 47 289 44.5 C298 42.5 308 45 315 51.5 C321 57.5 324.5 66 325 75.5 C325.5 85 323.5 95 318.5 103 C314.5 109.5 309.5 114.5 304.5 117.2 C300 119.4 295.5 120.6 291 120.8 Z"/>' +
  '<path fill="#a24fc4" stroke="none" d="M262 91 C265 100 270 107 277 112.5 C281 115.5 285 117.5 288.5 119 C284 113.5 280.5 106 279 98.5 C277.5 103 276 105 274 106 C269.5 102.5 265 97 262 91 Z"/>' +
  '<path fill="#a24fc4" stroke="none" d="M291.5 96 C293.5 103 294 110 292.5 117.5 L289.5 119.5 C290.5 112 290.8 104 291.5 96 Z"/>' +
  '<path fill="#a24fc4" stroke="none" d="M318 103 C313 109 307 114 300 117.5 L295 117.5 C300 112 304.5 105 307 97.5 C309 100.5 311 102 313.5 102.5 C315.5 101 317 102 318 103 Z"/>' +
  '<path stroke-width="3.8" d="M291 120.8 C285 119.6 279.5 118.2 275 115.6 C270.5 113 266.5 109 263.5 104 C261 99.5 260 95 260 91 C259.5 82 261.5 72 266 63.5 C271 54 279.5 47 289 44.5 C298 42.5 308 45 315 51.5 C321 57.5 324.5 66 325 75.5 C325.5 85 323.5 95 318.5 103 C314.5 109.5 309.5 114.5 304.5 117.2 C300 119.4 295.5 120.6 291 120.8 Z"/>' +
  '<path stroke-width="3" d="M277 84.5 C277.5 94 280 104 284.5 112 C286 115 287.8 117.5 289.5 119.5"/>' +
  '<path stroke-width="3" d="M310 71.5 C310.5 84 308 97 302 107.5 C299.5 111.5 297 114.5 294.5 116.5"/>' +

  /* eyebrows: thick, dark plum, slanting down toward the nose; a thin shadow under each */
  '<g transform="translate(0 1.6)"><path fill="#cfab9b" stroke="#cfab9b" stroke-width="2.4" d="M222.8 163.2 C223.2 162.8 224.6 161.5 225.5 160.8 C226.4 160.1 227.4 159.5 228.3 158.9 C229.2 158.3 230.2 157.6 231.2 157.3 C232.1 157 233 157.1 234 157 C235 156.9 236 156.9 237 156.9 C238 156.9 239 156.9 240 157 C241 157.1 242 157.2 243 157.4 C244 157.6 245 157.8 246 158 C247 158.2 248 158.5 249 158.7 C250 158.9 251 159.2 252 159.4 C253 159.7 254 159.9 255 160.2 C256 160.5 257 160.9 258 161.2 C259 161.5 260 161.9 261 162.2 C262 162.5 263 162.8 264 163.1 C265 163.4 266.1 163.9 267 164.3 C267.9 164.8 268.8 165.2 269.6 165.8 C270.4 166.4 271.1 167.2 271.6 168 C272.1 168.8 272.4 169.7 272.7 170.5 C272.9 171.3 273.2 172.1 273.1 172.6 C273.1 173.1 272.5 173.5 272.4 173.7 L270 173 C269.5 172.8 268 172.5 267 172.2 C266 172 265 171.7 264 171.5 C263 171.2 262 170.8 261 170.6 C260 170.3 259 170 258 169.8 C257 169.5 256 169.1 255 168.8 C254 168.6 253 168.3 252 168.1 C251 167.8 250 167.8 249 167.6 C248 167.4 247 167.1 246 166.8 C245 166.6 244 166.5 243 166.3 C242 166.2 241 165.9 240 165.8 C239 165.6 238 165.6 237 165.5 C236 165.3 235 165.1 234 165 C233 164.8 232 164.8 231 164.7 C230 164.5 229 164.4 228 164.2 C227 164.1 225.9 163.9 225 163.8 C224.1 163.6 223.2 163.3 222.8 163.2 Z"/><path fill="#cfab9b" stroke="#cfab9b" stroke-width="2.4" d="M351.9 163 C351.6 162.6 350.8 161.3 350 160.6 C349.2 159.8 348 159.1 347 158.5 C346 157.9 345 157.6 344 157.3 C343 157.1 342 157 341 157 C340 157 339 157.2 338 157.3 C337 157.5 336 157.8 335 157.9 C334 158.1 333 158 332 158.2 C331 158.4 330 158.7 329 158.9 C328 159.1 327 159.1 326 159.3 C325 159.5 324 159.8 323 160 C322 160.2 321 160.2 320 160.4 C319 160.6 318 160.8 317 161.1 C316 161.4 315 161.7 314 162 C313 162.3 312 162.6 311 163.1 C310 163.6 308.9 164.2 308 165 C307.1 165.8 306.3 166.7 305.7 167.6 C305.1 168.5 304.8 169.4 304.5 170.2 C304.2 171 304.1 171.9 304.1 172.4 C304.1 172.9 304.6 173.2 304.7 173.3 L308 171.7 C308.5 171.5 310 171 311 170.8 C312 170.5 313 170.3 314 170.2 C315 170 316 170 317 169.8 C318 169.5 319 169 320 168.8 C321 168.5 322 168.4 323 168.2 C324 168.1 325 167.9 326 167.7 C327 167.4 328 167.1 329 167 C330 166.8 331 166.7 332 166.6 C333 166.4 334 166 335 165.8 C336 165.7 337 165.6 338 165.5 C339 165.3 340 165 341 164.8 C342 164.5 343 164.1 344 164 C345 163.8 346 163.8 347 163.7 C348 163.5 349.2 163.1 350 163 C350.8 162.8 351.6 163 351.9 163 Z"/></g>' +
  '<path fill="#5d3a62" stroke="none" d="M222.8 163.2 C223.2 162.8 224.6 161.5 225.5 160.8 C226.4 160.1 227.4 159.5 228.3 158.9 C229.2 158.3 230.2 157.6 231.2 157.3 C232.1 157 233 157.1 234 157 C235 156.9 236 156.9 237 156.9 C238 156.9 239 156.9 240 157 C241 157.1 242 157.2 243 157.4 C244 157.6 245 157.8 246 158 C247 158.2 248 158.5 249 158.7 C250 158.9 251 159.2 252 159.4 C253 159.7 254 159.9 255 160.2 C256 160.5 257 160.9 258 161.2 C259 161.5 260 161.9 261 162.2 C262 162.5 263 162.8 264 163.1 C265 163.4 266.1 163.9 267 164.3 C267.9 164.8 268.8 165.2 269.6 165.8 C270.4 166.4 271.1 167.2 271.6 168 C272.1 168.8 272.4 169.7 272.7 170.5 C272.9 171.3 273.2 172.1 273.1 172.6 C273.1 173.1 272.5 173.5 272.4 173.7 L270 173 C269.5 172.8 268 172.5 267 172.2 C266 172 265 171.7 264 171.5 C263 171.2 262 170.8 261 170.6 C260 170.3 259 170 258 169.8 C257 169.5 256 169.1 255 168.8 C254 168.6 253 168.3 252 168.1 C251 167.8 250 167.8 249 167.6 C248 167.4 247 167.1 246 166.8 C245 166.6 244 166.5 243 166.3 C242 166.2 241 165.9 240 165.8 C239 165.6 238 165.6 237 165.5 C236 165.3 235 165.1 234 165 C233 164.8 232 164.8 231 164.7 C230 164.5 229 164.4 228 164.2 C227 164.1 225.9 163.9 225 163.8 C224.1 163.6 223.2 163.3 222.8 163.2 Z"/>' +
  '<path fill="#6c3c72" stroke="none" d="M225.5 160.8 C226 160.5 227.4 159.5 228.3 158.9 C229.2 158.3 230.2 157.6 231.2 157.3 C232.1 157 233 157.1 234 157 C235 156.9 236 156.9 237 156.9 C238 156.9 239 156.9 240 157 C241 157.1 242 157.2 243 157.4 C244 157.6 245 157.8 246 158 C247 158.2 248 158.5 249 158.7 C250 158.9 251 159.2 252 159.4 C253 159.7 254 159.9 255 160.2 C256 160.5 257 160.9 258 161.2 C259 161.5 260 161.9 261 162.2 C262 162.5 263 162.8 264 163.1 C265 163.4 266.1 163.9 267 164.3 C267.9 164.8 268.8 165.2 269.6 165.8 C270.4 166.4 271.1 167.2 271.6 168 C272.1 168.8 272.5 170.1 272.7 170.5 L268.5 169.6 C267.4 169.2 264.4 168 262 167.2 C259.6 166.4 256.7 165.4 254 164.6 C251.3 163.8 248.7 163.1 246 162.6 C243.3 162.1 240.5 161.7 238 161.4 C235.5 161.1 232.9 161 231 161 C229.1 161 227.2 161.3 226.4 161.4 Z"/>' +
  '<path stroke-width="2.2" d="M222.8 163.2 C223.2 162.8 224.6 161.5 225.5 160.8 C226.4 160.1 227.4 159.5 228.3 158.9 C229.2 158.3 230.2 157.6 231.2 157.3 C232.1 157 233 157.1 234 157 C235 156.9 236 156.9 237 156.9 C238 156.9 239 156.9 240 157 C241 157.1 242 157.2 243 157.4 C244 157.6 245 157.8 246 158 C247 158.2 248 158.5 249 158.7 C250 158.9 251 159.2 252 159.4 C253 159.7 254 159.9 255 160.2 C256 160.5 257 160.9 258 161.2 C259 161.5 260 161.9 261 162.2 C262 162.5 263 162.8 264 163.1 C265 163.4 266.1 163.9 267 164.3 C267.9 164.8 268.8 165.2 269.6 165.8 C270.4 166.4 271.1 167.2 271.6 168 C272.1 168.8 272.4 169.7 272.7 170.5 C272.9 171.3 273.2 172.1 273.1 172.6 C273.1 173.1 272.5 173.5 272.4 173.7 L270 173 C269.5 172.8 268 172.5 267 172.2 C266 172 265 171.7 264 171.5 C263 171.2 262 170.8 261 170.6 C260 170.3 259 170 258 169.8 C257 169.5 256 169.1 255 168.8 C254 168.6 253 168.3 252 168.1 C251 167.8 250 167.8 249 167.6 C248 167.4 247 167.1 246 166.8 C245 166.6 244 166.5 243 166.3 C242 166.2 241 165.9 240 165.8 C239 165.6 238 165.6 237 165.5 C236 165.3 235 165.1 234 165 C233 164.8 232 164.8 231 164.7 C230 164.5 229 164.4 228 164.2 C227 164.1 225.9 163.9 225 163.8 C224.1 163.6 223.2 163.3 222.8 163.2 Z"/>' +
  '<path fill="#5d3a62" stroke="none" d="M351.9 163 C351.6 162.6 350.8 161.3 350 160.6 C349.2 159.8 348 159.1 347 158.5 C346 157.9 345 157.6 344 157.3 C343 157.1 342 157 341 157 C340 157 339 157.2 338 157.3 C337 157.5 336 157.8 335 157.9 C334 158.1 333 158 332 158.2 C331 158.4 330 158.7 329 158.9 C328 159.1 327 159.1 326 159.3 C325 159.5 324 159.8 323 160 C322 160.2 321 160.2 320 160.4 C319 160.6 318 160.8 317 161.1 C316 161.4 315 161.7 314 162 C313 162.3 312 162.6 311 163.1 C310 163.6 308.9 164.2 308 165 C307.1 165.8 306.3 166.7 305.7 167.6 C305.1 168.5 304.8 169.4 304.5 170.2 C304.2 171 304.1 171.9 304.1 172.4 C304.1 172.9 304.6 173.2 304.7 173.3 L308 171.7 C308.5 171.5 310 171 311 170.8 C312 170.5 313 170.3 314 170.2 C315 170 316 170 317 169.8 C318 169.5 319 169 320 168.8 C321 168.5 322 168.4 323 168.2 C324 168.1 325 167.9 326 167.7 C327 167.4 328 167.1 329 167 C330 166.8 331 166.7 332 166.6 C333 166.4 334 166 335 165.8 C336 165.7 337 165.6 338 165.5 C339 165.3 340 165 341 164.8 C342 164.5 343 164.1 344 164 C345 163.8 346 163.8 347 163.7 C348 163.5 349.2 163.1 350 163 C350.8 162.8 351.6 163 351.9 163 Z"/>' +
  '<path fill="#6c3c72" stroke="none" d="M350 160.6 C349.5 160.2 348 159.1 347 158.5 C346 157.9 345 157.6 344 157.3 C343 157.1 342 157 341 157 C340 157 339 157.2 338 157.3 C337 157.5 336 157.8 335 157.9 C334 158.1 333 158 332 158.2 C331 158.4 330 158.7 329 158.9 C328 159.1 327 159.1 326 159.3 C325 159.5 324 159.8 323 160 C322 160.2 321 160.2 320 160.4 C319 160.6 318 160.8 317 161.1 C316 161.4 315 161.7 314 162 C313 162.3 312 162.6 311 163.1 C310 163.6 308.9 164.2 308 165 C307.1 165.8 306.3 166.7 305.7 167.6 C305.1 168.5 304.7 169.8 304.5 170.2 L308.6 169.4 C309.5 168.9 311.8 167.2 314 166.4 C316.2 165.6 319.3 165 322 164.4 C324.7 163.8 327.3 163.3 330 162.8 C332.7 162.3 335.7 161.9 338 161.6 C340.3 161.3 342.3 161.1 344 161 C345.7 160.9 347.7 161.2 348.4 161.2 Z"/>' +
  '<path stroke-width="2.2" d="M351.9 163 C351.6 162.6 350.8 161.3 350 160.6 C349.2 159.8 348 159.1 347 158.5 C346 157.9 345 157.6 344 157.3 C343 157.1 342 157 341 157 C340 157 339 157.2 338 157.3 C337 157.5 336 157.8 335 157.9 C334 158.1 333 158 332 158.2 C331 158.4 330 158.7 329 158.9 C328 159.1 327 159.1 326 159.3 C325 159.5 324 159.8 323 160 C322 160.2 321 160.2 320 160.4 C319 160.6 318 160.8 317 161.1 C316 161.4 315 161.7 314 162 C313 162.3 312 162.6 311 163.1 C310 163.6 308.9 164.2 308 165 C307.1 165.8 306.3 166.7 305.7 167.6 C305.1 168.5 304.8 169.4 304.5 170.2 C304.2 171 304.1 171.9 304.1 172.4 C304.1 172.9 304.6 173.2 304.7 173.3 L308 171.7 C308.5 171.5 310 171 311 170.8 C312 170.5 313 170.3 314 170.2 C315 170 316 170 317 169.8 C318 169.5 319 169 320 168.8 C321 168.5 322 168.4 323 168.2 C324 168.1 325 167.9 326 167.7 C327 167.4 328 167.1 329 167 C330 166.8 331 166.7 332 166.6 C333 166.4 334 166 335 165.8 C336 165.7 337 165.6 338 165.5 C339 165.3 340 165 341 164.8 C342 164.5 343 164.1 344 164 C345 163.8 346 163.8 347 163.7 C348 163.5 349.2 163.1 350 163 C350.8 162.8 351.6 163 351.9 163 Z"/>' +

  /* eyes (animated: blink) - half-lidded: white, lid shadow, tall purple iris, big pupil pushed toward the nose, highlight, heavy winged lash */
  '<g class="chibi-eyes">' +
    '<path fill="#fbfdff" stroke="none" d="M231 183 L246 183 L266 190 L268.5 192.5 L270 194.6 L270.3 195.6 L269.1 197 L267.2 200.2 L264.3 203.7 L260.4 205.8 L257 206.6 L254 206.9 L250.5 207.1 L246.5 205.8 L243 204.8 L240.3 204.1 L238.5 202.5 L236.4 200 L234.9 198 L233.6 196 L232.6 194 L231.8 192 L231.2 190 L230.7 188 L230.4 186 L230.2 184 Z"/>' +
    '<path fill="#c3cbce" stroke="none" d="M231 183.5 L245.5 183.5 L245.5 188.3 L231.4 188.3 Z"/>' +
    '<path fill="#9147b5" stroke="none" d="M245.9 182.5 A11.4 16.5 0 0 0 243.5 192.6 A11.4 13.1 0 0 0 254.9 205.7 A11.4 13.1 0 0 0 266.3 192.6 A11.4 16.5 0 0 0 266.19 190.3 L262 186.5 L255 182.3 L248 181.6 Z"/>' +
    '<path fill="#521868" stroke="none" d="M245.9 182.5 A11.4 16.5 0 0 0 243.87 188.1 L262 188.1 L262 183 Z"/>' +
    '<path fill="#74508c" stroke="none" d="M263.4 190 L265.3 190.4 L266.3 192.4 L266.2 195 L265.4 197.6 L264.2 200 L262.8 201.6 L261 200.4 L261.9 198 L262.4 195.6 L262.8 193 Z"/>' +
    '<path fill="#a352cc" stroke="none" d="M246.2 199.6 C248.4 202.8 251.4 204.9 254.9 204.9 C258.4 204.9 261.4 202.9 263.5 199.9 C261.2 201.9 258.2 203 254.9 203 C251.6 203 248.6 201.7 246.2 199.6 Z"/>' +
    '<path stroke="#1b0522" stroke-width="2.2" d="M245.9 182.5 A11.4 16.5 0 0 0 243.5 192.6 A11.4 13.1 0 0 0 254.9 205.7 A11.4 13.1 0 0 0 266.3 192.6 A11.4 16.5 0 0 0 266.19 190.3 L262 186.5 L255 182.3 L248 181.6 Z"/>' +
    '<path fill="#2a0f33" stroke="none" d="M250 189.5 C250.2 192 251 194.4 252.2 196.2 C253.6 198.2 255.6 199.9 258 199.6 C259.8 198.6 261 197.2 261.7 195.6 C262.4 194 262.9 192 263.4 190.3 L264 188 L261 185.2 L250 185 Z"/>' +
    '<path fill="#0e080c" stroke="none" d="M248.3 182 L248.3 189.5 C248.4 191.6 248.9 193.6 249.6 195.2 C250.4 197 251.6 198.3 253.2 199.2 C254.6 199.9 256.2 200.1 257.3 199.4 C258.8 198.4 259.8 197 260.4 195.4 C261.1 193.8 261.6 192 262 190.3 L262.4 188 L260 185.2 Z"/>' +
    '<path fill="#0e080c" stroke="none" d="M219.6 174 C220 174.1 221.1 174.5 222 174.8 C222.9 175.1 224 175.5 225 175.8 C226 176.1 227 176.5 228 176.8 C229 177.1 230 177.2 231 177.4 C232 177.6 233 177.8 234 177.9 C235 178 236 178.1 237 178.2 C238 178.3 239 178.5 240 178.6 C241 178.7 242 178.7 243 178.7 C244 178.7 245 178.8 246 178.8 C247 178.8 248 178.8 249 178.9 C250 179 251 179.1 252 179.3 C253 179.5 254 179.7 255 180 C256 180.3 257 180.6 258 181.1 C259 181.6 260 182.2 261 182.8 C262 183.4 263 184 264 184.8 C265 185.6 266.2 186.8 267 187.8 C267.8 188.8 268.4 189.7 269 190.6 C269.6 191.5 270 192.5 270.3 193.4 C270.6 194.3 270.7 195.5 270.8 195.9 L270.8 195.9 C270.6 195.8 269.9 195.3 269.5 195 C269.1 194.7 268.9 194.2 268.6 193.8 C268.3 193.4 268 192.9 267.7 192.6 C267.4 192.2 267.1 192 266.6 191.7 C266.2 191.3 265.5 190.8 265 190.5 C264.5 190.2 263.7 190.1 263.4 190 L262.5 187 C262.1 186.7 261.1 185.5 260 185 C258.9 184.5 256.7 184.3 256 184.2 L248.5 184 C247.1 184 242.7 184 240 184 C237.3 184 233.5 184 232.2 184 L232.2 184 C232.2 184.3 232.2 185.3 232.2 186 C232.2 186.7 232.2 187.3 232.3 188 C232.4 188.7 232.8 189.3 233 190 C233.2 190.7 233.1 191.3 233.3 192 C233.5 192.7 233.8 193.3 234.1 194 C234.4 194.7 234.7 195.3 235 196 C235.3 196.7 235.7 197.3 236.1 198 C236.5 198.7 236.9 199.3 237.4 200 C237.9 200.7 238.6 201.3 239.1 202 C239.6 202.7 240.3 204 240.5 204.4 L240.5 204.4 C240.2 204.2 239.3 203.4 238.9 203 C238.5 202.6 238.4 202.5 237.8 202 C237.2 201.5 236.1 200.7 235.4 200 C234.8 199.3 234.4 198.7 233.9 198 C233.4 197.3 232.9 196.7 232.4 196 C231.9 195.3 231.3 194.7 231 194 C230.7 193.3 230.5 192.7 230.3 192 C230.1 191.3 229.9 190.7 229.7 190 C229.5 189.3 229.1 188.7 228.9 188 C228.7 187.3 228.8 186.7 228.6 186 C228.4 185.3 228 184.6 227.9 184 C227.8 183.4 228.1 183 227.8 182.6 C227.5 182.2 226.8 181.8 226.3 181.4 C225.8 181 225.2 180.7 224.8 180.4 C224.4 180.1 224.1 179.7 223.7 179.4 C223.3 179.1 222.9 178.7 222.6 178.4 C222.3 178.1 222.2 177.8 221.9 177.4 C221.6 177.1 221 176.6 220.6 176.3 C220.2 176 219.8 175.9 219.6 175.8 Z"/>' +
    '<circle cx="252.8" cy="187.2" r="2.5" fill="#ffffff" stroke="none"/>' +
    '<path fill="#fbfdff" stroke="none" d="M347 183 L332 183 L310 190 L307.6 192.4 L306.2 194.6 L305.8 195.6 L306.4 197 L307.3 199 L308.3 200.7 L309.5 202.3 L311 203.7 L313 205 L315.3 206.1 L318 206.8 L322 207.1 L326.5 207.3 L330 206.3 L332.5 205.3 L335.2 204.4 L336.5 203 L337.9 202 L339.5 200 L341.2 198 L342.5 196 L343.4 194 L344.1 192 L344.9 190 L345.4 188 L345.9 186 L346.1 184 Z"/>' +
    '<path fill="#c3cbce" stroke="none" d="M332 183.2 L346.5 183.2 L346 188.3 L332 188.3 Z"/>' +
    '<path fill="#9147b5" stroke="none" d="M330.48 183.31 A11.7 14.1 4.5 1 1 310.87 186.93 L316 185 L326 181.5 Z"/>' +
    '<path fill="#521868" stroke="none" d="M330.48 183.31 A11.7 14.1 4.5 0 1 332.68 188.19 L320 188.2 L320 183 Z"/>' +
    '<path fill="#77528f" stroke="none" d="M312.6 192 L310.6 192 L309.8 193.6 L309.9 195.6 L310.5 198 L311.6 200.4 L313 202 L314.8 200.8 L313.8 198.4 L313.2 196 L312.8 194 Z"/>' +
    '<path fill="#a352cc" stroke="none" d="M312.4 200.4 C314.4 203.4 317.2 205.4 320.4 205.5 C324 205.5 327.4 203.4 329.8 200.2 C327.2 202.4 324 203.6 320.6 203.6 C317.4 203.6 314.6 202.4 312.4 200.4 Z"/>' +
    '<path stroke="#1b0522" stroke-width="2.2" d="M330.48 183.31 A11.7 14.1 4.5 1 1 310.87 186.93 L316 185 L326 181.5 Z"/>' +
    '<path fill="#2a0f33" stroke="none" d="M312.6 186.4 L312.5 192 C312.6 194 313.3 196 314.3 197.2 C315.4 198.7 317 199.9 318.8 200.2 C320 200.3 321 200 322 199.4 L322 186 Z"/>' +
    '<path fill="#0e080c" stroke="none" d="M313.8 186.4 L313.7 192 C313.9 194 314.5 195.8 315.4 197 C316.4 198.4 317.6 199.6 319 200 C320.4 200.3 321.8 199.9 322.9 198.9 C324.2 197.7 325.1 196.4 325.5 195 C325.9 193.8 326.1 192.5 326.1 191.5 L326 183.4 L318 183.6 Z"/>' +
    '<path fill="#0e080c" stroke="none" d="M356.6 173.8 C356 173.9 354.1 174.2 353 174.5 C351.9 174.8 351 175.4 350 175.8 C349 176.2 348 176.6 347 176.8 C346 177 345 177.1 344 177.2 C343 177.3 342 177.5 341 177.6 C340 177.7 339 177.8 338 177.9 C337 178 336 177.9 335 177.9 C334 177.9 333 178.1 332 178.2 C331 178.3 330 178.6 329 178.7 C328 178.8 327 178.7 326 178.9 C325 179.1 324 179.5 323 179.7 C322 179.9 321 180 320 180.3 C319 180.6 318 181.2 317 181.7 C316 182.2 315 182.5 314 183.1 C313 183.7 312 184.3 311 185.1 C310 185.9 308.7 187.2 308 188.1 C307.3 189 307 189.7 306.6 190.5 C306.2 191.3 306 192 305.8 192.8 C305.6 193.6 305.4 195 305.3 195.4 L305.3 195.4 C305.5 195.3 306.2 194.9 306.6 194.6 C307 194.3 307.2 194 307.5 193.7 C307.8 193.4 308.1 193 308.3 192.7 C308.5 192.4 308.7 192 308.8 191.8 L309.6 192.1 C310.1 192.1 312.1 192.1 312.6 192.1 L313 188 C313.3 187.6 313.8 186.1 315 185.5 C316.2 184.9 319.2 184.5 320 184.3 L326 184.1 C327.2 184.1 331.2 184 333.5 184 C335.8 184 338.2 184 340 183.9 C341.8 183.8 343.3 183.5 344 183.4 L344 183.4 C344 183.8 344 185.2 343.9 186 C343.8 186.8 343.5 187.3 343.3 188 C343.1 188.7 343.1 189.3 342.9 190 C342.7 190.7 342.4 191.3 342.2 192 C342 192.7 342 193.3 341.8 194 C341.6 194.7 341.2 195.3 340.9 196 C340.6 196.7 340.3 197.3 339.8 198 C339.3 198.7 338.5 199.3 338 200 C337.5 200.7 337.4 201.2 336.9 202 C336.4 202.8 335.2 204.1 334.9 204.5 L334.9 204.5 C335.3 204.2 336.5 203.4 337.2 203 C337.9 202.6 338.2 202.5 338.8 202 C339.4 201.5 340.4 200.7 341 200 C341.6 199.3 342.1 198.7 342.6 198 C343.1 197.3 343.7 196.7 344.1 196 C344.5 195.3 344.8 194.7 345.1 194 C345.4 193.3 345.7 192.7 346 192 C346.3 191.3 346.7 190.7 346.9 190 C347.1 189.3 347.2 188.7 347.4 188 C347.6 187.3 347.9 186.7 348 186 C348.1 185.3 348.1 184.6 348.2 184 C348.3 183.4 348.2 183 348.4 182.6 C348.6 182.2 349 181.8 349.5 181.5 C350 181.2 350.8 180.8 351.4 180.5 C352 180.2 352.5 179.8 352.9 179.5 C353.3 179.2 353.6 178.8 354 178.5 C354.4 178.2 354.7 177.8 355 177.5 C355.3 177.2 355.6 176.8 355.9 176.5 C356.2 176.2 356.6 175.9 356.8 175.8 Z"/>' +
    '<circle cx="316.2" cy="189.7" r="2.4" fill="#ffffff" stroke="none"/>' +
  '</g>' +

  /* nose (tiny hook) + mouth (calm, shallow closed smile) */
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M286.3 212.3 L286.2 212.5 L286 212.9 L285.9 213.3 L285.7 213.7 L285.6 214 L285.5 214.4 L285.4 214.8 L285.4 215.2 L285.4 215.7 L285.4 216.1 L285.5 216.5 L285.7 216.9 L285.9 217.3 L286.2 217.7 L286.6 218.1 L286.9 218.5 L287.4 218.8 L287.9 219 L288.5 219.3 L289 219.4 L289.6 219.4 L290.2 219.3 L290.7 219.2 L291.2 218.9 L291.7 218.5 L292.1 218 L292.4 217.5 L292.6 217.2 L292 216.6 L291.7 216.8 L291.2 217.1 L290.8 217.4 L290.4 217.5 L290.1 217.6 L289.8 217.6 L289.6 217.6 L289.4 217.6 L289.1 217.5 L288.7 217.3 L288.4 217.1 L288.1 216.9 L287.8 216.8 L287.5 216.5 L287.3 216.3 L287.1 216.1 L286.9 215.9 L286.8 215.7 L286.7 215.4 L286.6 215.2 L286.6 214.9 L286.6 214.6 L286.6 214.3 L286.7 213.9 L286.7 213.5 L286.8 213.1 L286.9 212.8 L286.9 212.5 Z"/>' +
  '<path fill="#1c0f16" stroke="#1c0f16" stroke-width="0.5" d="M272.1 227.4 L272.4 227.8 L272.9 228.2 L273.5 228.6 L274.2 229 L274.9 229.4 L275.6 229.7 L276.4 230 L277.3 230.3 L278.1 230.5 L279 230.6 L280 230.8 L280.9 230.9 L281.9 231 L282.9 231.1 L283.9 231.2 L284.9 231.3 L285.9 231.3 L286.8 231.4 L287.6 231.4 L288.5 231.4 L289.4 231.4 L290.2 231.4 L291.1 231.4 L292.1 231.3 L293.1 231.2 L294.1 231.1 L295.2 230.9 L296.2 230.8 L297.1 230.6 L298 230.4 L298.9 230.2 L299.8 230 L300.6 229.7 L301.4 229.4 L302.1 229 L302.8 228.7 L303.5 228.3 L304.1 227.9 L304.7 227.5 L305.1 227.3 L304.7 226.5 L304.3 226.6 L303.6 226.8 L302.9 227.1 L302.2 227.3 L301.5 227.5 L300.8 227.8 L300 228 L299.2 228.2 L298.4 228.5 L297.6 228.7 L296.7 228.8 L295.8 229 L294.9 229.2 L293.9 229.3 L292.9 229.4 L291.9 229.5 L291 229.6 L290.2 229.6 L289.4 229.6 L288.5 229.6 L287.6 229.6 L286.8 229.6 L286 229.6 L285.1 229.5 L284.1 229.4 L283.1 229.3 L282.1 229.2 L281.1 229.1 L280.2 229 L279.3 228.9 L278.5 228.7 L277.7 228.5 L277 228.3 L276.2 228.1 L275.5 227.8 L274.8 227.6 L274.2 227.4 L273.5 227.1 L272.9 226.9 L272.5 226.8 Z"/>' +

  /* 7. ARMS (each in a pivot group: bomber sleeve + ribbed cuff + mitten hand; swings at the shoulder) */
  '<g class="arm-l">' +
    '<path fill="#ffc94e" stroke="none" d="M233.8 273.8 C229.5 277 226 281.5 223.5 286.5 C217 302 210 318 205 334 C201.5 345 198.5 356 197.8 366 L227 374.5 C231 371 234 367 235 361.5 C236.3 335 235.5 305 233.8 273.8 Z"/>' +
    '<path fill="#eeae3a" stroke="none" d="M222.5 289 C216 304 209.5 319 205 334 C202 344.5 199.5 355.5 198.8 365.5 L206.5 367.8 C207.5 357 210 346 213.5 335.5 C217.5 322.5 223 308 228.5 296 Z"/>' +
    '<path d="M233.8 273.8 C229.5 277 226 281.5 223.5 286.5 C217 302 210 318 205 334 C201.5 345 198.5 356 197.8 366 L227 374.5 C231 371 234 367 235 361.5 C236.3 335 235.5 305 233.8 273.8 Z"/>' +
    '<path fill="#5b505b" stroke-width="3.4" d="M198.7 366.3 L226.8 374 L224 387.8 L200 381.8 Z"/>' +
    '<path stroke="#3a3039" stroke-width="1.4" d="M205.8 368.8 L206 383 M212.6 370.6 L212.2 384.6 M219.6 372.5 L218.6 386.2"/>' +
    '<path fill="#fdd6c5" d="M201 381.5 C197 386 195 392 195.2 398.5 C195.4 405 197.5 411 201 414.5 C203.5 416.8 207 417 209.5 415 C211.5 413.3 212.3 410.5 212.2 407.5 C214 409 217 409 219.3 407 C222 404.5 223.3 400.5 223.3 396 C223.3 391.5 222.8 388.5 222.3 386.8 Z"/>' +
    '<path fill="#c7a293" stroke-width="1.8" d="M207.8 397 C207 401 207.3 406 209 410 C210.5 411 212 410 212.3 407.5 C212.5 404 211.5 400 210 397 C209.3 396.3 208.3 396.3 207.8 397 Z"/>' +
  '</g>' +
  '<g class="arm-r">' +
    '<path fill="#ffc94e" stroke="none" d="M341.8 273.8 C346.5 277 350 281.5 352.5 286.5 C359 302 366 318 371 334 C374.5 345 377.5 356 378.2 366 L349 374.5 C345 371 342 367 341 361.5 C339.8 335 340.3 305 341.8 273.8 Z"/>' +
    '<path fill="#eeae3a" stroke="none" d="M341.6 284 C340.4 308 340.2 336 341.2 361 C342.2 366.5 345 370.5 349 374 L355 372.3 C350 368 347.6 362 347.2 355 C346.4 332 346.6 308 347.6 286 Z"/>' +
    '<path d="M341.8 273.8 C346.5 277 350 281.5 352.5 286.5 C359 302 366 318 371 334 C374.5 345 377.5 356 378.2 366 L349 374.5 C345 371 342 367 341 361.5 C339.8 335 340.3 305 341.8 273.8 Z"/>' +
    /* dark flag patch on the upper sleeve */
    '<path fill="#5b505b" stroke-width="2.2" d="M349 290 L361 296 L358.7 312.5 L350 306 Z"/>' +
    '<path fill="#5b505b" stroke-width="3.4" d="M377.3 366.3 L349.2 374 L352 387.8 L376 381.8 Z"/>' +
    '<path stroke="#3a3039" stroke-width="1.4" d="M370.2 368.8 L370 383 M363.4 370.6 L363.8 384.6 M356.4 372.5 L357.4 386.2"/>' +
    '<path fill="#fdd6c5" d="M375 381.5 C379 386 381 392 380.8 398.5 C380.6 405 378.5 411 375 414.5 C372.5 416.8 369 417 366.5 415 C364.5 413.3 363.7 410.5 363.8 407.5 C362 409 359 409 356.7 407 C354 404.5 352.7 400.5 352.7 396 C352.7 391.5 353.2 388.5 353.7 386.8 Z"/>' +
    '<path fill="#c7a293" stroke-width="1.8" d="M368.2 397 C369 401 368.7 406 367 410 C365.5 411 364 410 363.7 407.5 C363.5 404 364.5 400 366 397 C366.7 396.3 367.7 396.3 368.2 397 Z"/>' +
  '</g>' +

  /* 8. BRAID — FRONT (bubble + hair tie + curled tail; hangs in front of the sleeve) */
  '<path fill="#d683d9" d="M195.5 249 C183 249 173.5 257.5 173.5 268 C173.5 277 179 285.5 187.5 290.5 L203.5 290.5 C211.5 285.5 217.5 277 217.5 267.5 C217.5 257 208 249 195.5 249 Z"/>' +
  '<path fill="#a24fc4" stroke="none" d="M206.5 255.5 C210.5 263.5 210 277 203 288 L204 288.5 C210.5 284 215 276.5 215 268 C215 262.5 211.5 258 206.5 255.5 Z"/>' +
  '<path stroke-width="3" d="M189 253.5 C184.5 263 185 277 192 288.5"/>' +
  '<path stroke-width="3" d="M204.5 254 C209 263 208.5 277 201 288.5"/>' +
  '<path stroke-width="2.4" d="M197 257 C196.5 262 197 267 198 271"/>' +
  '<path fill="#d683d9" d="M187 294 C183 299 178 304.5 172.5 307.5 C169 309.5 165.5 310 162 308.5 C163 313 166 318 171 322 C177 326.5 185 328.5 193 328 C200 327.5 206 323.5 209.5 317 C212 311.5 211.5 304 208.5 299 C207 296.5 205.5 295 204 294 Z"/>' +
  '<path fill="#a24fc4" stroke="none" d="M199 297 C200 304 198.5 311 194 317 C190 322 184 325 178 325.5 C183 327 189 327.3 194 326.5 C200 325.5 205 322 207.8 316.5 C210 311.5 209.5 305 207 300.5 C205.5 298.5 202.5 297.3 199 297 Z"/>' +
  '<path stroke-width="2.6" d="M191 296 C189 301 185.5 305.5 181 308.5"/>' +
  '<path stroke-width="2.6" d="M198.5 296 C199 302 197.5 308 194 313"/>' +
  '<path stroke-width="2.4" d="M166.5 311.5 C172 312.5 178 311 183 307.5"/>' +
  '<path fill="#4a3d46" stroke-width="2.6" d="M186.8 290.5 L204.2 290.5 L204.6 294.8 L186.4 294.8 Z"/>' +

  /* 9. WATER RIPPLES at the leading edge (top of the head) — shown only in FLY mode */
  '<g class="chibi-water">' +
    '<circle cx="290" cy="15" r="8" fill="none" stroke="#ffffff" stroke-width="2.2"/>' +
    '<circle cx="290" cy="15" r="8" fill="none" stroke="#cdeefb" stroke-width="2"/>' +
    '<circle cx="290" cy="15" r="8" fill="none" stroke="#ffffff" stroke-width="2.1"/>' +
  '</g>' +

'</g></svg>';

  /* ---- animation + base CSS, injected once (keyframes namespaced) ---- */
  var CSS =
    '.chibi-walker{position:absolute;left:0;bottom:0;pointer-events:none;will-change:transform;direction:ltr;}' +
    '.chibi-walker .chibi-svg{height:100%;width:auto;display:block;overflow:visible;}' +
    '.chibi-walker.chibi-flip .chibi-svg{transform:scaleX(-1);}' +
    '.chibi-svg .arm-l,.chibi-svg .arm-r,.chibi-svg .leg-l,.chibi-svg .leg-r{transform-box:fill-box;}' +
    '.chibi-svg .arm-l{transform-origin:50% 6%;animation:chibiArmA 1.5s ease-in-out infinite;}' +
    '.chibi-svg .arm-r{transform-origin:50% 6%;animation:chibiArmB 1.5s ease-in-out infinite;}' +
    '.chibi-svg .leg-l{transform-origin:50% 2%;animation:chibiLegA 1.5s ease-in-out infinite;}' +
    '.chibi-svg .leg-r{transform-origin:50% 2%;animation:chibiLegB 1.5s ease-in-out infinite;}' +
    /* bomber sleeves swing gently (9deg); legs step 7deg */
    '@keyframes chibiArmA{0%,100%{transform:rotate(9deg)}50%{transform:rotate(-9deg)}}' +
    '@keyframes chibiArmB{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}' +
    '@keyframes chibiLegA{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}' +
    '@keyframes chibiLegB{0%,100%{transform:rotate(7deg)}50%{transform:rotate(-7deg)}}' +
    /* blink: the whole eyes group squashes shut briefly every few seconds */
    '.chibi-svg .chibi-eyes{transform-box:fill-box;transform-origin:50% 50%;animation:chibiBlink 4.2s ease-in-out infinite;}' +
    '@keyframes chibiBlink{0%,93%,100%{transform:scaleY(1)}96.5%{transform:scaleY(.08)}}' +
    /* ground shadow under the feet — sits on the wrapper, so it stays grounded
       while the figure (action layer) jumps / flies */
    '.chibi-shadow{position:absolute;left:50%;bottom:-2%;width:108%;height:11%;transform:translateX(-50%);border-radius:50%;background:radial-gradient(ellipse at center,rgba(0,0,0,.30),rgba(0,0,0,0) 72%);pointer-events:none;}' +
    /* action layer: wraps the figure; triggered jump/fly transforms live here */
    '.chibi-act{display:inline-block;height:100%;vertical-align:top;}' +
    /* raised-arm pose (fly-out + fly-across) — pivots at the shoulder. The sleeve hangs slanted
       outward, so 150° lifts it up-and-out beside the head (a ~180° turn would swing it across the face) */
    '.chibi-act.chibi-arm-up .chibi-svg .arm-r{animation:none;transform-origin:17% 5%;transform:rotate(-150deg);transition:transform .22s ease-out;}' +
    /* FLY-ACROSS mode: rotate the whole figure 90° so the head leads the travel
       direction (rightward by default), drop the shadow, and still the legs +
       trailing arm for a smooth swim/fly glide */
    '.chibi-walker.chibi-fly .chibi-act{transform:rotate(90deg);}' +
    '.chibi-walker.chibi-fly.chibi-fly-rtl .chibi-act{transform:rotate(-90deg);}' +
    '.chibi-walker.chibi-fly .chibi-shadow{display:none;}' +
    '.chibi-walker.chibi-fly .chibi-svg .arm-l,.chibi-walker.chibi-fly .chibi-svg .leg-l,.chibi-walker.chibi-fly .chibi-svg .leg-r{animation:none;}' +
    /* water ripples at the leading hand — hidden normally, expanding loop while flying */
    '.chibi-svg .chibi-water{display:none;}' +
    '.chibi-walker.chibi-fly .chibi-svg .chibi-water{display:block;}' +
    '.chibi-walker.chibi-fly .chibi-svg .chibi-water circle{transform-box:fill-box;transform-origin:center;animation:chibiWater 1.05s ease-out infinite;}' +
    '.chibi-walker.chibi-fly .chibi-svg .chibi-water circle:nth-child(2){animation-delay:.35s}' +
    '.chibi-walker.chibi-fly .chibi-svg .chibi-water circle:nth-child(3){animation-delay:.7s}' +
    '@keyframes chibiWater{0%{transform:scale(.15);opacity:0}22%{opacity:.95}100%{transform:scale(2);opacity:0}}';

  /* ---- the cast. rumi is built in; the others put themselves in window.ChibiCharacters
         from their own <name>.chibi.js (either load order works: they are adopted the first
         time they are asked for). See THE CAST in the header for the contract. ---- */
  var DEFAULT_HEARTS = { x: 300, y: 140, color: '#e6394e' };   // just above rumi's top bun
  var DEFAULT_ZAP = ['#96c8ff', '#f7fbff'];                    // soft blue glow, bright white core
  var CHARS = { rumi: { name: 'rumi', svg: SVG_MARKUP } };
  /* this file's own folder: the character files sit next to it */
  var BASE = (function () {
    if (typeof document === 'undefined') return '';
    var s = document.currentScript || document.querySelector('script[data-chibi-walker]') || document.querySelector('script[src*="chibi-walker.js"]');
    var src = s && s.src ? s.src : 'backgrounds/characters/kpop/chibi-walker.js';
    return src.slice(0, src.lastIndexOf('/') + 1);
  })();
  /* the character of that name if she is ready (adopting her file's entry on first use), else null */
  function getChar(name) {
    if (CHARS[name]) return CHARS[name];
    var pool = global.ChibiCharacters, def = pool && pool[name];
    if (!def || !def.svg) return null;
    def.name = name;
    if (def.css && typeof document !== 'undefined' && !document.getElementById('chibi-walker-css-' + name)) {
      var st = document.createElement('style');
      st.id = 'chibi-walker-css-' + name;
      st.textContent = def.css;
      (document.head || document.documentElement).appendChild(st);
    }
    CHARS[name] = def;
    return def;
  }
  function register(name, def) { (global.ChibiCharacters = global.ChibiCharacters || {})[name] = def; delete CHARS[name]; return getChar(name); }
  function characters() {
    var out = Object.keys(CHARS), pool = global.ChibiCharacters || {};
    for (var k in pool) if (out.indexOf(k) < 0 && getChar(k)) out.push(k);
    return out;
  }
  /* fetch <name>.chibi.js from this folder (once); cb(true|false) when every asked-for name has
     landed or failed. names: one name or a list. */
  var loading = {};
  function load(names, cb) {
    var list = typeof names === 'string' ? [names] : (names || []), left = 0, ok = true;
    function done() { if (cb) cb(ok); }
    function one(name) {
      if (getChar(name)) return;
      if (typeof document === 'undefined') { ok = false; return; }
      left++;
      var fin = function (good) { if (!good || !getChar(name)) ok = false; if (--left === 0) done(); };
      if (loading[name]) { loading[name].push(fin); return; }
      loading[name] = [fin];
      var s = document.createElement('script');
      s.src = BASE + name + '.chibi.js';
      s.setAttribute('data-chibi-char', name);
      var end = function (good) { var q = loading[name] || []; delete loading[name]; for (var i = 0; i < q.length; i++) q[i](good); };
      s.onload = function () { end(true); };
      s.onerror = function () { end(false); };
      (document.head || document.documentElement).appendChild(s);
    }
    for (var i = 0; i < list.length; i++) one(list[i]);
    if (left === 0) done();
  }
  /* who walks this time: `want` is a name or a list of names. One of the READY ones, at random;
     the missing ones are fetched in the background so they can come next time. rumi if none is. */
  function pickChar(want) {
    var list = typeof want === 'string' ? [want] : (want && want.length ? want : ['rumi']), ready = [], missing = [];
    for (var i = 0; i < list.length; i++) (getChar(list[i]) ? ready : missing).push(list[i]);
    if (missing.length) load(missing);
    return getChar(ready.length ? ready[Math.random() * ready.length | 0] : 'rumi');
  }

  var cssInjected = false;
  function ensureCSS() {
    if (cssInjected || typeof document === 'undefined') return;
    cssInjected = true;
    var s = document.createElement('style');
    s.id = 'chibi-walker-css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* one document-level click handler (capture phase) detects a click anywhere on
     a rumi instance via its LIVE bounding box — robust even while she animates
     (composited transforms break element hit-testing) — fires her zap and keeps
     the click from reaching the scene behind her. Works in any background. */
  var clickBound = false;
  function ensureClickHandler() {
    if (clickBound || typeof document === 'undefined') return;
    clickBound = true;
    document.addEventListener('click', function (e) {
      var list = document.querySelectorAll('.chibi-walker');
      for (var i = 0; i < list.length; i++) {
        var r = list[i].getBoundingClientRect();
        if (r.width && e.clientX >= r.left && e.clientX <= r.right &&
            e.clientY >= r.top && e.clientY <= r.bottom) {
          triggerAction(list[i]);
          e.stopPropagation();
          return;
        }
      }
    }, true);
  }

  /* one bolt stroke (blue glow + white core share the same jagged path) */
  function boltPath(NS, d, color, w, op) {
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d); p.setAttribute('fill', 'none');
    p.setAttribute('stroke', color); p.setAttribute('stroke-width', w);
    p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
    p.setAttribute('opacity', op);
    return p;
  }

  /* lightning zap — fired when rumi is clicked. Pure SVG drawn IN FRONT of her,
     so it works in ANY background that uses the character (no per-scene code). */
  function fireZap(host) {
    if (typeof document === 'undefined') return;
    var NS = 'http://www.w3.org/2000/svg';
    var SZ = 240, cx = SZ / 2, cy = SZ * 0.6;             // origin ~ her upper body
    var zc = (host._char && host._char.zap) || DEFAULT_ZAP;
    var zap = document.createElementNS(NS, 'svg');
    zap.setAttribute('class', 'chibi-zap');
    zap.setAttribute('width', SZ); zap.setAttribute('height', SZ);
    zap.style.cssText = 'position:absolute;left:50%;top:34%;width:' + SZ + 'px;height:' + SZ +
      'px;transform:translate(-50%,-50%);overflow:visible;pointer-events:none;';
    var dirs = [[-0.5,-0.87],[0,-1],[0.5,-0.87],[-0.9,-0.34],[0.9,-0.34]];   // up + diagonal + sides
    for (var k = 0; k < dirs.length; k++) {
      var ax = dirs[k][0], ay = dirs[k][1], px = -ay, py = ax, segs = 6, len = 72 + Math.random() * 52, pts = [];
      for (var i = 0; i <= segs; i++) {
        var f = i / segs, jit = (i === 0 || i === segs) ? 0 : (Math.random() - 0.5) * 22;
        pts.push((cx + ax * len * f + px * jit).toFixed(1) + ',' + (cy + ay * len * f + py * jit).toFixed(1));
      }
      var dStr = 'M' + pts.join(' L');
      zap.appendChild(boltPath(NS, dStr, zc[0], 6, 0.5));   // soft glow (rumi: blue)
      zap.appendChild(boltPath(NS, dStr, zc[1], 2.3, 1));   // bright core (rumi: white)
    }
    var flash = document.createElementNS(NS, 'circle');
    flash.setAttribute('cx', cx); flash.setAttribute('cy', cy); flash.setAttribute('r', 11);
    flash.setAttribute('fill', zc[2] || (zc === DEFAULT_ZAP ? '#dcefff' : zc[1]));   // her own flash: zap[2], else her core colour
    zap.appendChild(flash);
    host.appendChild(zap);
    if (zap.animate) {
      zap.animate(
        [{ opacity:0.3, offset:0 }, { opacity:1, offset:0.08 }, { opacity:0.5, offset:0.2 },
         { opacity:1, offset:0.34 }, { opacity:0.85, offset:0.55 }, { opacity:0, offset:1 }],
        { duration: 520, easing: 'ease-out' }).onfinish = function () { if (zap.parentNode) zap.remove(); };
    } else {
      setTimeout(function () { if (zap.parentNode) zap.remove(); }, 540);
    }
  }

  /* a heart shape (centered, size s) in the figure's viewBox coordinate space */
  function heartD(cx, cy, s) {
    return 'M' + cx + ',' + (cy + 0.85 * s) +
      ' C' + (cx - 1.25 * s) + ',' + (cy - 0.1 * s) + ' ' + (cx - 0.55 * s) + ',' + (cy - s) + ' ' + cx + ',' + (cy - 0.35 * s) +
      ' C' + (cx + 0.55 * s) + ',' + (cy - s) + ' ' + (cx + 1.25 * s) + ',' + (cy - 0.1 * s) + ' ' + cx + ',' + (cy + 0.85 * s) + ' Z';
  }
  /* big floating hearts that rise above the head and fade — fired on a random
     timer AND on click. Drawn in the figure's SVG so they scale with rumi. */
  function fireHearts(host) {
    if (typeof document === 'undefined') return;
    var svg = host.querySelector ? host.querySelector('.chibi-svg') : null;
    if (!svg) return;
    var NS = 'http://www.w3.org/2000/svg';
    var n = 3 + (Math.random() * 2 | 0);                  // 3-4 hearts
    var hp = (host._char && host._char.hearts) || DEFAULT_HEARTS;
    for (var i = 0; i < n; i++) {
      var cx = (hp.x != null ? hp.x : DEFAULT_HEARTS.x) + (Math.random() - 0.5) * 120;
      var cy = (hp.y != null ? hp.y : DEFAULT_HEARTS.y) + (Math.random() - 0.5) * 38;   // just above the top of the hair
      var s = 22 + Math.random() * 9;                     // BIG hearts
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', heartD(cx, cy, s));
      p.setAttribute('fill', hp.color || DEFAULT_HEARTS.color);
      p.setAttribute('stroke', 'none');
      svg.appendChild(p);
      (function (path, idx) {
        if (path.animate) {
          var rise = 95 + Math.random() * 60;
          path.animate(
            [{ opacity: 0, transform: 'translateY(14px)' },
             { opacity: 1, transform: 'translateY(0)', offset: 0.2 },
             { opacity: 0.92, offset: 0.62 },
             { opacity: 0, transform: 'translateY(-' + rise + 'px)' }],
            { duration: 1450, delay: idx * 130, easing: 'ease-out', fill: 'forwards' })
            .onfinish = function () { if (path.parentNode) path.remove(); };
        } else {
          setTimeout(function () { if (path.parentNode) path.remove(); }, 1700);
        }
      })(p, i);
    }
  }

  /* on click: a heart pop + a RANDOM action (zap / light jump / fly out) */
  function triggerAction(wrap) {
    if (wrap._busy || wrap.classList.contains('chibi-fly')) return;   // mid-action or flying by — ignore
    fireHearts(wrap);                       // hearts on every click
    var r = Math.random();
    if (r < 0.35) fireZap(wrap);            // 35% lightning
    else if (r < 0.70) doJump(wrap);        // 35% light jump
    else doFlyOut(wrap);                    // 30% raise a hand + fly off-screen
  }
  /* a light hop (figure rises and lands; the shadow stays grounded) */
  function doJump(wrap) {
    var act = wrap._act;
    if (!act || !act.animate) { fireZap(wrap); return; }
    wrap._busy = true;
    act.animate(
      [{ transform: 'translateY(0)', easing: 'ease-out' },
       { transform: 'translateY(-30px)', offset: 0.45, easing: 'ease-in' },
       { transform: 'translateY(0)' }],
      { duration: 560 }).onfinish = function () { wrap._busy = false; };
  }
  /* raise one hand, then fly up and out of the top of the screen; ends the crossing */
  function doFlyOut(wrap) {
    var act = wrap._act;
    if (!act || !act.animate) { fireZap(wrap); return; }
    wrap._busy = true;
    if (wrap._walk && wrap._walk.pause) { try { wrap._walk.pause(); } catch (e) {} }  // rise straight up
    act.classList.add('chibi-arm-up');                          // raise one hand
    var dist = (typeof window !== 'undefined' ? window.innerHeight : 800) + 280;
    act.animate(
      [{ transform: 'translateY(0) rotate(0deg)', easing: 'cubic-bezier(.45,0,.85,.35)' },
       { transform: 'translateY(-' + dist + 'px) rotate(10deg)' }],
      { duration: 1100, fill: 'forwards' }).onfinish = function () { if (wrap._end) wrap._end(); };
  }

  function buildElement(opts) {
    ensureCSS();
    ensureClickHandler();
    var ch = pickChar(opts.character);
    var wrap = document.createElement('div');
    wrap.className = 'chibi-walker chibi-' + ch.name + (opts.flip ? ' chibi-flip' : '');
    wrap.setAttribute('data-chibi', ch.name);
    wrap._char = ch;
    wrap.style.height = opts.height;
    wrap.style.bottom = opts.bottom;
    if (opts.zIndex != null) wrap.style.zIndex = opts.zIndex;
    wrap.style.transform = 'translateX(-99999px)';   // hidden off-screen until measured
    var shadow = document.createElement('div');       // grounded shadow (stays put on jump/fly)
    shadow.className = 'chibi-shadow';
    var act = document.createElement('div');          // action layer (jump/fly transforms here)
    act.className = 'chibi-act';
    act.innerHTML = ch.svg;
    wrap.appendChild(shadow);
    wrap.appendChild(act);
    wrap._act = act;
    return wrap;
  }

  /* one crossing */
  function walk(container, options) {
    var o = options || {};
    var opts = {
      direction: o.direction || 'ltr',
      duration: o.duration != null ? o.duration : 11000,
      height: o.height || '40%',
      bottom: o.bottom != null ? o.bottom : '6%',
      bob: o.bob != null ? o.bob : 8,
      zIndex: o.zIndex != null ? o.zIndex : 6,
      faceWalkDir: o.faceWalkDir !== false,
      flip: o.flip,
      mode: o.mode || 'walk',          // 'walk' (upright) or 'fly' (rotated 90°, fast glide)
      character: o.character || 'rumi',   // a name, or a list to pick from (see THE CAST)
      extent: o.extent || 0,              // (group) the widest one's width: everyone starts and ends as far out, at one speed
      delay: o.delay || 0,                // ms before she sets off (she waits out of sight)
      loop: !!o.loop,
      onDone: o.onDone || null
    };
    if (!container) return null;
    var cs = global.getComputedStyle ? getComputedStyle(container) : null;
    if (cs && cs.position === 'static') container.style.position = 'relative';

    var fly = opts.mode === 'fly';
    var faceLeft = opts.direction === 'rtl';
    var flip = fly ? false : (opts.faceWalkDir ? faceLeft : !!opts.flip);
    var bob = fly ? 0 : opts.bob;       // smooth glide when flying (no walking bounce)

    var wrap = buildElement({ height: opts.height, bottom: opts.bottom, zIndex: opts.zIndex, flip: flip, character: opts.character });
    if (fly) {
      wrap.classList.add('chibi-fly');
      if (faceLeft) wrap.classList.add('chibi-fly-rtl');
      wrap._act.classList.add('chibi-arm-up');     // raise the leading arm
    }
    container.appendChild(wrap);

    var cw = container.clientWidth || (global.innerWidth || 800);
    // when flying she is rotated 90°, so her horizontal extent ≈ her upright height
    var ew = opts.extent || (fly ? wrap.offsetHeight : wrap.offsetWidth) || (container.clientHeight * 0.33) || 200;
    var margin = Math.max(40, ew * 0.3);
    var startX = -ew - margin, endX = cw + margin;
    if (opts.direction === 'rtl') { var tmp = startX; startX = endX; endX = tmp; }

    // linear horizontal travel + gentle vertical bounce
    var steps = 48, frames = [];
    var cycles = Math.max(4, Math.round(opts.duration / 620));
    for (var i = 0; i <= steps; i++) {
      var f = i / steps;
      var x = startX + (endX - startX) * f;
      var y = -Math.abs(Math.sin(f * Math.PI * cycles)) * bob;
      frames.push({ transform: 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)', offset: f });
    }

    var handle = { element: wrap, character: wrap._char.name, animation: null, stop: function () {},
                   width: ew, size: fly ? wrap.offsetWidth : wrap.offsetHeight,          // her extent along the way and across it (px)
                   speed: Math.abs(endX - startX) / Math.max(1, opts.duration) };      // px per ms

    if (wrap.animate) {
      var anim = wrap.animate(frames, { duration: opts.duration, delay: opts.delay, easing: 'linear', iterations: opts.loop ? Infinity : 1 });
      var ended = false;
      var endCrossing = function () {
        if (ended) return; ended = true;
        if (wrap._stopHearts) wrap._stopHearts();
        try { anim.cancel(); } catch (e) {}
        if (wrap.parentNode) wrap.remove();
        if (opts.onDone) opts.onDone();
      };
      anim.onfinish = function () { if (!opts.loop) endCrossing(); };
      handle.animation = anim;
      handle.stop = function () { ended = true; if (wrap._stopHearts) wrap._stopHearts(); try { anim.cancel(); } catch (e) {} if (wrap.parentNode) wrap.remove(); };
      wrap._walk = anim;             // the fly-out action pauses this…
      wrap._end = endCrossing;       // …then calls this to end the crossing (patrol continues)
    } else {
      // very old fallback: CSS transition
      wrap.style.transform = 'translate(' + startX + 'px,0)';
      wrap.style.transition = 'transform ' + opts.duration + 'ms linear ' + opts.delay + 'ms';
      requestAnimationFrame(function () { wrap.style.transform = 'translate(' + endX + 'px,0)'; });
      var done = function () { wrap.removeEventListener('transitionend', done); if (!opts.loop) { wrap.remove(); if (opts.onDone) opts.onDone(); } };
      wrap.addEventListener('transitionend', done);
      handle.stop = function () { if (wrap._stopHearts) wrap._stopHearts(); if (wrap.parentNode) wrap.remove(); };
    }
    // ambient hearts on a random timer (5–14s); also fired on click
    var heartTO = setTimeout(function tick() {
      if (!wrap.parentNode) return;
      fireHearts(wrap);
      heartTO = setTimeout(tick, 5000 + Math.random() * 9000);
    }, 2000 + Math.random() * 3500);
    wrap._stopHearts = function () { clearTimeout(heartTO); };
    return handle;
  }

  /* a figure that stays put: the walker's own element (limbs, blink, hearts, click actions) without
     the crossing. height is a CSS length against the container (default 100%). */
  function stand(container, options) {
    var o = options || {};
    if (!container) return null;
    var wrap = buildElement({ height: o.height || '100%', bottom: '0', zIndex: o.zIndex, flip: !!o.flip, character: o.character || 'rumi' });
    wrap.classList.add('chibi-stand');
    wrap.style.position = 'relative';
    wrap.style.display = 'inline-block';
    wrap.style.transform = 'none';
    container.appendChild(wrap);
    wrap._end = function () {                    // after a fly-out she drops back into her place
      var act = wrap._act;
      if (act && act.getAnimations) act.getAnimations().forEach(function (a) { try { a.cancel(); } catch (e) {} });
      if (act) act.classList.remove('chibi-arm-up');
      wrap._busy = false;
    };
    var heartTO = setTimeout(function tick() {
      if (!wrap.parentNode) return;
      fireHearts(wrap);
      heartTO = setTimeout(tick, 5000 + Math.random() * 9000);
    }, 2000 + Math.random() * 3500);
    wrap._stopHearts = function () { clearTimeout(heartTO); };
    return { element: wrap, character: wrap._char.name, stop: function () { clearTimeout(heartTO); if (wrap.parentNode) wrap.remove(); } };
  }

  /* the whole band in one crossing: one after another in a line, the order shuffled each time.
     Each starts when the one ahead is her own width + spacing down the way, so the line keeps its
     gaps (they all walk at one speed). The cast is fetched first if it is not here yet. */
  var CAST = ['rumi', 'zoey', 'mira'];
  function aspect(ch) {                          // width / height of her viewBox
    var m = /viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(ch.svg);
    return m ? (+m[1]) / (+m[2]) : 480 / 930;
  }
  function group(container, options) {
    var o = options || {};
    var list = typeof o.character === 'string' ? [o.character] : (o.character && o.character.length ? o.character.slice() : CAST.slice());
    var spacing = o.spacing != null ? o.spacing : (o.mode === 'fly' ? 0.15 : 0.1);
    var handles = [], stopped = false;
    var handle = { walkers: handles, stop: function () {
      stopped = true;
      for (var j = 0; j < handles.length; j++) handles[j].stop();
    } };
    if (!container) return handle;
    load(list, function () {
      if (stopped) return;
      var ready = [];
      for (var i = 0; i < list.length; i++) if (getChar(list[i]) && ready.indexOf(list[i]) < 0) ready.push(list[i]);
      if (!ready.length) ready = ['rumi'];
      for (var k = ready.length - 1; k > 0; k--) { var r = Math.random() * (k + 1) | 0, t = ready[k]; ready[k] = ready[r]; ready[r] = t; }
      var left = ready.length;
      var finish = function () { if (--left === 0 && !stopped && o.onDone) o.onDone(); };
      var fly = o.mode === 'fly';
      var base = o.bottom != null ? o.bottom : '6%';
      // her height on this stage (px), from a figure that is built, measured and taken away at once
      var probe = buildElement({ height: o.height || '40%', bottom: base, character: ready[0] });
      container.appendChild(probe);
      var h = probe.offsetHeight || container.clientHeight * 0.3 || 200;
      probe.remove();
      var widths = [], extent = fly ? h : 0;     // flying, each one's extent along the way is her height
      for (var q = 0; q < ready.length; q++) { widths.push(aspect(getChar(ready[q])) * h); if (!fly) extent = Math.max(extent, widths[q]); }
      var one = function (name, i, delay) {
        var opt = Object.assign({}, o, { character: name, onDone: finish, extent: extent, delay: delay });
        // flying: a loose V — the leader on the line, the next a fifth of her height above it, the one after as far below
        if (fly && i > 0) opt.bottom = 'calc(' + base + ' + ' + Math.round((i % 2 ? 1 : -1) * h * 0.2) + 'px)';
        return walk(container, opt);
      };
      var lead = one(ready[0], 0, 0);
      if (!lead) return;
      handles.push(lead);
      // every wrapper starts at the same place and they all go at one speed, so the time between two starts
      // sets the distance between them (a delay on the one animation clock: a busy page that drops frames
      // cannot bunch them up): centre to centre (w_a + w_b) / 2 · (1 + spacing) walking, her height
      // · (1 + spacing) flying. Each figure sits in the middle of her wrapper, and the wrappers differ in
      // width, so the half-difference is taken off on the side she is going to.
      var dirSign = o.direction === 'rtl' ? -1 : 1, at = 0;
      for (var n = 1; n < ready.length; n++) {
        var wa = widths[n - 1], wb = widths[n];
        at += Math.max(0, (fly ? h : (wa + wb) / 2) * (1 + spacing) - dirSign * (wa - wb) / 2) / lead.speed;
        var x = one(ready[n], n, at);
        if (x) handles.push(x);
      }
    });
    return handle;
  }

  /* keeps crossing back and forth, with random gaps between crossings */
  function patrol(container, options) {
    var o = options || {};
    var dir = o.direction || 'ltr';
    var alternate = o.alternate !== false;
    var gapMin = o.gapMin != null ? o.gapMin : 3000;
    var gapMax = o.gapMax != null ? o.gapMax : 8000;
    var stopped = false, timer = null, current = null;
    if (o.character) load(o.character);          // have the asked-for cast on its way before the first crossing

    function rand(a, b) { return a + Math.random() * (b - a); }
    function next() {
      if (stopped) return;
      current = (o.together ? group : walk)(container, Object.assign({}, o, {
        direction: dir, loop: false,
        onDone: function () {
          if (typeof o.onDone === 'function') o.onDone();
          if (alternate) dir = (dir === 'ltr' ? 'rtl' : 'ltr');
          timer = setTimeout(next, rand(gapMin, gapMax));
        }
      }));
    }
    timer = setTimeout(next, o.startDelay != null ? o.startDelay : 0);
    return { stop: function () { stopped = true; clearTimeout(timer); if (current) current.stop(); } };
  }

  /* fire a specific action on the live rumi instance(s) — handy for testing.
     name: 'zap' | 'jump' | 'flyout' | 'hearts' | 'random' (default); who: only that character
     ('rumi' | 'zoey' | 'mira'), default all. Returns how many fired. */
  function trigger(name, who) {
    if (typeof document === 'undefined') return 0;
    var list = document.querySelectorAll('.chibi-walker'), n = 0;
    for (var i = 0; i < list.length; i++) {
      var w = list[i];
      if (who && w.getAttribute('data-chibi') !== who) continue;
      if (name === 'zap') fireZap(w);
      else if (name === 'jump') doJump(w);
      else if (name === 'flyout') doFlyOut(w);
      else if (name === 'hearts') fireHearts(w);
      else triggerAction(w);
      n++;
    }
    return n;
  }

  global.ChibiWalker = { walk: walk, patrol: patrol, stand: stand, group: group, trigger: trigger, svgMarkup: SVG_MARKUP,
                         load: load, register: register, characters: characters, base: BASE, cast: CAST.slice() };
})(typeof window !== 'undefined' ? window : this);
