# מבנה בדיקות — `tests/`

חבילת ה־pytest + Playwright של המשחק. עד יולי 2026 כל הבדיקות ישבו בקובץ יחיד
ענק (`test_game.py`, ‎5,641 שורות); הן פוצלו לפי קטגוריה לקבצים קטנים ומסודרים
תחת התיקייה הזו. **מספר הבדיקות זהה לחלוטין (284)** — רק הארגון השתנה.

הבדיקות רצות מול `index.html` (file://) בדפדפן Chrome אמיתי ללא ראש (headless).

## הרצה

```powershell
# כל החבילה (headless, ~כמה דקות)
py -m pytest tests

# קובץ קטגוריה בודד
py -m pytest tests/test_columns.py

# מחלקה / בדיקה בודדת
py -m pytest tests/test_champion.py::TestPerimeter
py -m pytest tests/test_scoring.py::TestScoreAndMode::test_score_starts_at_zero

# חלון Chrome נראה (לצפייה)
set HEADED=1 && py -m pytest tests
# נראה + מואט כדי לעקוב אחרי כל פעולה
set HEADED=1 && set SLOW_MO=600 && py -m pytest tests
```

## מרוץ הטעינה — `enter_mode()`

`setMode(m)` מפעיל טעינה **א-סינכרונית** של קבצי התרגילים של המשחקון; כשהאחרון
נוחת, ה-callback **בונה מחדש את `problems` ומצייר את הכרטיס מחדש**. בדיקה שכופה
בעיה משלה לפני שזה קורה רואה אותה נמחקת רגע אחר כך — זה היה מקור ההבהוב
התלוי-סדר בחבילה (בכל הרצה נפלה בדיקת "loads and mounts" אחרת, כי מי שהפסיד
במרוץ תלוי בשאלה אם קובצי ה-`.ex.js` כבר היו ב-cache).

`core.js`/`main.js` מרימים `window.POOL_PENDING` לכל משך הבנייה.
**כל כניסה למשחקון חייבת לעבור דרך `enter_mode(page, m)`** (ב-`helpers.py`),
שממתין לדגל להתנקות. אל תקרא ל-`page.evaluate("setMode(...)")` ישירות לפני
כפיית בעיה. גם `solve_one()` ממתין לדגל.

## תשתית משותפת (לא קבצי בדיקה)

| קובץ | תפקיד |
|------|-------|
| `helpers.py`  | הקבועים `GAME_URL` / `CHROME_EXE` / `TIMEOUT` + כל פונקציות העזר המשותפות (`get_state`, `correct_answer`, `submit_answer`, `wait_fw_and_advance`, `reveal_aids`, `solve_one`, `play_n_correctly`, `open_report`, `open_settings_via_gate`). כל קובץ בדיקה עושה `from helpers import *`. |
| `conftest.py` | נטען אוטומטית ע"י pytest. מכיל את ה־fixtures `browser_instance` (דפדפן יחיד לכל הריצה, מחומם) ו־`page` (context+page טרי לכל בדיקה, splash כבוי), וכן את תוסף הדיווח `_ReportPlugin` (לוג חי per-test + סיכום "SUBTRACTION GAME -- TEST RESULTS" בסוף). |

> אין `__init__.py` בכוונה — pytest במצב ייבוא "prepend" מוסיף את `tests/` ל־`sys.path`,
> כך ש־`from helpers import *` וייבוא ה־fixtures מ־`conftest` עובדים ישירות.
>
> תוסף הדיווח מקבץ תוצאות לפי שם המחלקה (מתוך ה־nodeid) דרך המילון `_CLASS_LABELS`,
> ולכן העברת מחלקה לקובץ אחר אינה משנה את הסיכום. תיאור אנושי לכל בדיקה נשמר במילון
> `_DESC`. שני המילונים חיים ב־`conftest.py`.

## קבצי הקטגוריות

| קובץ | # | מכסה (מחלקות) | נושא |
|------|---|----------------|------|
| `test_report.py`          | 5  | `TestReport` | דוח סוף־משחק (וי/איקס/דילוג, ציון) |
| `test_double_unknown.py`  | 18 | `TestDoubleUnknown` | תרגילי X+X / X−X (שני נעלמים, מיקומים 4/8/12) + השרשראות עם מספר נתון `g+X+X=r` / `g−X−X=r` |
| `test_scoring.py`         | 19 | `TestScoreAndMode`, `TestTryFirstScoring` | ניקוד, בחירת רמה, וניקוד "נסה קודם" |
| `test_game_flow.py`       | 7  | `TestGameFlow` | זרימת משחק כללית (12 שאלות, פס התקדמות, restart) |
| `test_coins.py`           | 13 | `TestCoinProblems`, `TestChainAndCoinAids` | ספירת מטבעות + עזרי שרשרת/מטבעות |
| `test_number_line.py`     | 9  | `TestNumberLineVisibility`, `TestNumberLineInteraction` | הופעת/אינטראקציית ישר המספרים (`#nl-panel`) |
| `test_tens.py`            | 4  | `TestTensProblems` | תרגילי עשרות עגולות (TT) — מלך & מלכה |
| `test_tooltips.py`        | 20 | `TestNumberHoverTooltip`, `TestBridgeSplitTooltip` | tooltips של אובייקטים + פיצול קשר־עשר בריחוף |
| `test_bridging.py`        | 45 | `TestBridgingMode`, `TestBridge20` | גשר 10 🌈 וגשר 20 🌉 (סדרות, נעלמים, משוואות, מאזניים; כרטיס הטווח 🎯 מחוץ לסדר הסדרות) |
| `test_part_whole.py`      | 18 | `TestEquationCard`, `TestBoardOffer`, `TestTemplate`, `TestBarsAndCircles`, `TestBoardAcrossCards`, `TestTesterPage`, `TestWholeAndPartsExercise` | תבנית שלם–חלק + פסים ועיגולים (העזר השלישי של הגשרים), משוואות `a + __ = c`, והטסטר `dev/part_whole_dev.html` |
| `test_savanna2.py`        | 18 | `TestScene`, `TestAnimals`, `TestFitAndLifecycle`, `TestInGame` | רקע הסוואנה החדש (`savanna2.bg.js` + `savanna/rigs/`): הלהקה על הסלע, מחזור היום, עדרים מכל סוג, תעלולים ולחיצות, טלפון, ושילוב במשחק |
| `test_unicorns4.py`       | 18 | `TestValley`, `TestCast`, `TestFitAndLifecycle`, `TestInGame` | עמק חדי-הקרן החדש (`unicorns4.bg.js` + `unicorns/rigs/`): מחזור היום, לחיצות (מפל, בריכה, טירה, קשת, עץ, פרח, שמיים), הסוסה והסייח, אורחים, המעופפת, ארנבים, ברבורים, טלפון, ושילוב במשחק |
| `test_dinosaurs4.py`      | 23 | `TestValley`, `TestCast`, `TestFitAndLifecycle`, `TestInGame` | עמק הדינוזאורים החדש (`dinosaurs4.bg.js` + `dinosaurs/rigs/`): מחזור היום, שני המופעים של הר הגעש (התפרצות ומטר מטאורים) והבהלה, השוחה באגם, קוקוס, משפחה מכל מין, תעלולים וצבע חדש בלחיצה, הפטרנודון, הביצה והגוזל, טלפון, ושילוב במשחק |
| `test_space4.py`          | 20 | `TestBlackHole`, `TestWorlds`, `TestSky`, `TestDeepSky`, `TestTheHolePulls`, `TestRenderingCost`, `TestFitAndLifecycle`, `TestInGame` | רקע החלל המחודש (`space4.bg.js`): החור השחור נשאר במקומו ובגודלו, סעודת החור, שבתאי וכדור הארץ, מצעד כוכבי הלכת, גלקסיות, קבוצות כוכבים, סופרנובה, שביט, חללית ואסטרונאוטית, ירח ולוויין שמאחורי כדור הארץ לא חוטפים הקשה עליו — ותקרה למספר קריאות הקנבס לפריים |
| `test_reef4.py`           | 18 | `TestPicture`, `TestCheapToRender`, `TestCast`, `TestTaps`, `TestFitAndLifecycle`, `TestInGame` | השונית החדשה (`reef4.bg.js` + `reef/rigs/`): היום כשכבת צבע ולא כצביעה מחדש, תקציב הציור (כל יצור תמונה אחת, מעט פיקסלים בפריים, דרגות איכות), התושבים, תעלולים, מבקרים וענקים, לחיצות, טלפון, ושילוב במשחק |
| `test_petpark.py`         | 29 | `TestPark`, `TestCast`, `TestPlayground`, `TestTaps`, `TestFitAndLifecycle`, `TestInGame` | רקע פארק החיות 🐱 (`petpark.bg.js` + `petpark/rigs/`): הפארק והמתקנים, החתולים, כלבי הנקניק והארנבים, התסריטים והלחיצות, מחזור היום, ההתאמה לטלפון (הרמת הפארק מעל לוח המספרים), ניקוי, והמשחק האמיתי עם העור והעזרים |
| `test_reef_station.py`    | 3  | (functions) | תחנת הניקוי של השונית: הדג המנוקד, הוורס המנקה, שלט הניאון, ולחיצה שמזמינה לקוח |
| `test_aurora3.py`         | 45 | `TestPicture`, `TestSisters`, `TestAnimals`, `TestOlaf`, `TestChristmas`, `TestFitAndLifecycle`, `TestInGame` | עולם הקרח החדש (`aurora3.bg.js`, ממלכת הבדולח): ארבע שכבות הבמה, השמיים והזוהר לפי שעה, הארמון והמגדלור, עץ הבדולח, שתי האחיות — אנה ואלזה (הדמויות של `anna/` ו-`elza/` כספרייטים על הקנבס: מי הן, הצבעים שלהן על המסך, אלזה מרחפת ואנה עומדת על הקרח, בלילה הן שומרות על הצבעים שלהן, מודולי ה-art מעודכנים מול דפי העיצוב) — קישוטי חג המולד (הערכה, הנורות של הבקתה והארמון, הצבעים ביום, הקשה שמדליקה את הנורות) וכל אחת מהפעולות שלהן (החלקה, קסם קרח, כדורי שלג, בניית איש השלג, ואלס, ליטוף, מזחלת…), לחיצה על אחות (בועת דיבור), החיות והטריקים שלהן, איש השלג (`characters/olaf/olaf.js` כמו שהוא), התאמה לארבעה גדלי מסך, אתחול וניקוי, וטעינה במשחק מעל הכרטיס ולוח המספרים |
| `test_dubai4.py`          | 10 | `TestPicture`, `TestLife`, `TestFitAndLifecycle`, `TestInGame` | העיר שנבנתה מחדש (`dubai4.bg.js`): המפרץ הרחב, שעות היום, המים, אורות המגדלים בלילה, כל המופעים, הצי מרחוק ועד קרוב, לחיצה על הבורג', טלפון, אתחול, וטעינה במשחק |
| `test_var_unknown.py`     | 10 | `TestVarOneUnknown` | נעלם־צורה יחיד (⃝ = N, אח"כ a ± ⃝ = ?) |
| `test_dynamic.py`         | 9  | `TestDynamicExercises` | טעינה דינמית של `exercises/*.ex.js` |
| `test_big_step.py`        | 6  | `TestBigStepMode` | מספרים גדולים ±1/2 (עַד 100 / TBG) |
| `test_columns.py`         | 35 | `TestSupermanColumnAdd`, `TestSupermanDigitPreview`, `TestColumnSubtraction` | חיבור/חיסור בטור + תצוגת ספרות |
| `test_superman.py`        | 19 | `TestCoinMul`, `TestBagelCost` | תרגילי סופרמן — כפל מטבעות ועלות בייגלה |
| `test_aids.py`            | 5  | `TestJarStageDisplay`, `TestAidToggleIcons` | מודול צנצנת השלב + אייקוני עזר קבועים |
| `test_ui.py`             | 2  | `TestAnswerBorders` | חוזה מסגרת ירוקה/אדומה של תיבת התשובה |
| `test_settings.py`        | 17 | `TestSettingsModalFlow`, `TestSettingsTabs`, `TestModePersistence`, `TestScoreHistory` | מודל ההגדרות, לשוניות, persistence, היסטוריית ציונים |
| `test_gifts.py`           | 12 | `TestGiftReward`, `TestPrizeConfig` | פרסי 🎁 — זכאות, מסך מתנה, קונפיג לכל משחק |
| `test_success_screens.py` | 8  | `TestPraiseText`, `TestSuccessDuration` | מסכי ההצלחה — טקסט שבח + משך תצוגה |
| `test_champion.py`        | 31 | `TestChampMultiplication`, `TestPerimeter`, `TestCompare`, `TestStagedColumnSub`, `TestTripleSum` | קטגוריית אַלּוּפָה 🏆 (הרמה הקשה) — כל תרגילי ה־mulc + פונקציות העזר הייעודיות שלהם |
| `test_champion2.py`       | 20 | `TestChampion2Registration`, `TestChampion2Deck`, `TestChampion2Harder`, `TestChampion2WordMatchPlain`, `TestChampion2LogicUnchanged` | אַלּוּפָה 2 🥇 (`mulc2`) — אותה חפיסה כמו אלופה, קשה יותר: רישום ברמה הקשה + ניקוד 25 + פרס; מבנה החפיסה (15, כפל ראשון, קריאה ב־4/8/12); טווחי המספרים של כל סוג תרגיל (יעד דו־ספרתי ב־`__+__+__`, בעיות מילוליות עם כפל, היקף עם צלעות 4..9 ועוד); גרירת מילים לתמונות בלי ניקוד; חידות ההיגיון זהות לאלופה |
| `test_num_range.py`       | 19 | `TestCard`, `TestGenerator`, `TestDecks`, `TestPhone` | כַּרְטִיס הַטְּוָח 🎯 (`num_range.ex.js`): הדוגמה של המשתמש (65–75 → 66, 71), סימון וביטול, ✓ ריק רק מזכיר, טעות — מספר מחוץ לטווח מאדים עם הסבר, מספר חסר רק ברמז, וישר עם פס הטווח; המחולל בשתי הרמות ותור בלי חזרות; מלכה 18 קלפים (שאלה 15), אלופה — כרטיס בכל משחק; גשר 10 וגשר 20 — טווח שחוצה את העשרת, שאלה 15 (גשר 10 נשאר 15, גשר 20 — 18), ומשחק אמיתי; טלפון |
| `test_times_table.py`     | 20 | `TestTable`, `TestNearFact`, `TestWhereTheyAppear` | שני כרטיסי לוח הכפל של אלופה + אלופה 2: 🔲 לוח עם חורים (`times_table.ex.js`) — הקשה, גרירה בעכבר ובמגע, החלפה, נדנוד, העזרה בשלושה שלבים שלא מגלה את התשובה, המחולל; 🪜 עובדה שעוזרת (`near_fact.ex.js`) — הציור ואז התרגיל הקטן, לכל סוג צעד; אחד מהשניים בכל משחק, לסירוגין |
| `test_sort_table.py`      | 32 | `TestTheCard`, `TestTheCrossing`, `TestMistakes`, `TestGenerator`, `TestWhereItAppears` | טַבְלַת הַמִּיּוּן 🗂️ (`sort_table.ex.js`, אלופה + אלופה 2): דף החוברת של המשתמש (ספרת העשרות / היחידות היא 6 × קטנים / גדולים מ-65), הקשה-הקשה, גרירה בעכבר ובמגע (PointerEvents אמיתיים), מקום מלא, ✓ עם מספרים במגש רק מזכיר; העזרה — ההצלבה של כלל הטור וכלל השורה (הקשה על מקום / כלל, 💡 שמתנגן לבד רק בפעם הראשונה), אחרי טעות: מספרים אדומים עם ✓ / ✗ על כל כלל והסיבה, אחרי שתי טעויות: המספר מדליק את הטור והשורה שלו; המחולל (300 כרטיסים); כרטיס אחד בכל משחק אלופה ואלופה 2, וסבב הסוגים האחרים בתוך ארבעה משחקים; שורת הדוח |
| `test_layout.py`          | 8  | `TestLayout` | מבנה התיקיות של הפרויקט (בלי דפדפן): כל רקע נמצא בתיקייה שהמשחק מחפש בה (`backgrounds/<עולם>/`), אין קבצים זרוקים ב־`backgrounds/` ובשורש הפרויקט, יש README בכל תיקייה, ואין הפניות לשמות התיקיות הישנים |
| `test_chibi.py`           | 37 | `TestCast`, `TestWalking`, `TestActions`, `TestLoading`, `TestTogether`, `TestInTheScenes` | שלישיית הקיי־פופ (`backgrounds/characters/kpop/`): רומי, זואי ומירה על מנוע אחד (`chibi-walker.js`) — עומדות זו לצד זו, כל אחת בציור ובצבעים משלה, לזואי ולמירה ראש בגודל של רומי (קו העיניים באותו גובה), הליכה לשני הכיוונים, מצב שחייה, לבבות / ברק / קפיצה / תעופה, לחיצה שלא עוברת לרקע, וטעינה עצמית של קובץ הדמות; שלושתן יחד בשורה (`group`, `together`) — רווחים קבועים, מבנה V בשחייה, סיבוב שמביא את שלושתן כל פעם, ובכל אחד מחמשת הרקעים (חדי קרן, סוואנה, דינוזאורים, שונית, סתיו) |
|  | **295** | | |

`test_champion.py` הוא בלוק רציף אחד: הוא כולל את חמש מחלקות אַלּוּפָה יחד עם תשע
פונקציות העזר הצמודות שלהן (`_enter_mulc`, `_enter_perim`, `_dispatch_enter`,
`_enter_compare`, `_drag_sign`, `_enter_staged_sub`, `_solve_column_87_23`,
`_enter_triple`, `_triple_submit`) — הן משותפות בין המחלקות בקובץ הזה בלבד.
