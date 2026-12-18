# מִשְׂחֲקֵי חֶשְׁבּוֹן (Math Game)

משחק חשבון לילדים (גן עד כיתה א׳): חיבור, חיסור, כפל ראשון, בעיות מילוליות ועוד, בעשרה עולמות מצוירים.
כולו HTML + CSS + JavaScript רגיל, בלי התקנה ובלי שרת.

- **להריץ:** לפתוח את `index.html` בדפדפן (עובד גם ישירות מהדיסק).
- **האתר החי:** GitHub Pages של המאגר. כל דחיפה ל-`main` מעדכנת אותו.
- **הגרסה הנוכחית** רשומה ב-`index.html` (ה-`title` של כותרת המשחק) וב-`docs/subtraction_game_docs.md`.

## מה יש בכל תיקייה

| תיקייה | מה יש בה | תיעוד |
|---|---|---|
| `index.html` | דף המשחק. נקודת הכניסה היחידה | |
| `game/` | המנוע: `js/` (הלוגיקה), `css/` (העיצוב הבסיסי), `skins/` (המראה של המשחק מעל כל רקע) | `game/js/README.md`, `game/css/README.md`, `game/skins/README.md` |
| `exercises/` | סוגי התרגילים, קובץ אחד לכל סוג (`<name>.ex.js`) | `exercises/README.md` |
| `aids/` | העזרים: ציר המספרים, קופסת הספירה, לוח שלם־חלק, והציור שלהם לכל עולם | `aids/README.md` |
| `backgrounds/` | הרקעים: תיקייה לכל עולם, ועוד `shared/` (קוד משותף), `characters/` (דמויות אורחות), `legacy/` (גרסאות ישנות) | `backgrounds/README.md` |
| `success_screens/` | מסכי ההצלחה (`success-*.js`) והמפרט לבניית חדשים | `success_screens/README.md` |
| `tests/` | הבדיקות האוטומטיות (pytest + Playwright) | `tests/README.md` |
| `docs/` | תיעוד כללי: ארכיטקטורה, התיעוד הטכני המלא עם יומן הגרסאות | `docs/README.md` |
| `dev/` | דפי פיתוח: בודק ידני לכל הממשק, דף בדיקה ללוח שלם־חלק | `dev/README.md` |

## הרקעים בקצרה

כל עולם יושב בתיקייה משלו תחת `backgrounds/`, בשם הרקע בלי ספרת הגרסה:

| עולם | תיקייה | הקובץ שהמשחק טוען |
|---|---|---|
| 🌌 חלל | `backgrounds/space/` | `space4.bg.js` |
| 🦄 חדי קרן | `backgrounds/unicorns/` | `unicorns4.bg.js` |
| 🐠 שונית | `backgrounds/reef/` | `reef4.bg.js` |
| 🏙️ דובאי | `backgrounds/dubai/` | `dubai4.bg.js` |
| 🦁 סוואנה | `backgrounds/savanna/` | `savanna2.bg.js` |
| 🦕 דינוזאורים | `backgrounds/dinosaurs/` | `dinosaurs4.bg.js` |
| ❄️ עולם הקרח | `backgrounds/aurora/` | `aurora3.bg.js` |
| 🏝️ מלדיביים | `backgrounds/maldives/` | `maldives2.bg.js` |
| 🍂 סתיו | `backgrounds/autumn/` | `autumn.bg.js` |
| 🐱 פארק החיות | `backgrounds/petpark/` | `petpark.bg.js` |

בכל תיקייה כזאת: הרקע עצמו (`.bg.js`), דף לצפייה בו לבד (`.html`), `README.md`, `rigs/` (החיות והדמויות שרק הרקע הזה מצייר) ו-`tools/` (כלי פיתוח).
הדמויות האורחות (רומי, זואי ומירה, אנה ואלזה, אולף, הפוקימונים) נמצאות ב-`backgrounds/characters/`.

## בדיקות

```powershell
python -m pytest tests -q -p no:cacheprovider        # הכול (כחצי שעה)
python -m pytest tests/test_layout.py -q             # רק שמבנה התיקיות תקין
```

## איך שומרים על הסדר

- אין קבצים זרוקים: קובץ ששייך לרקע אחד נמצא בתיקייה של אותו רקע; קוד שכמה רקעים משתמשים בו נמצא ב-`backgrounds/shared/`.
- גרסה חדשה של רקע מחליפה את הישנה בתיקייה שלו, והישנה עוברת ל-`backgrounds/legacy/`.
- לכל תיקייה יש `README.md` משלה. תיעוד של רקע נכתב ב-README של התיקייה שלו.
- כל שינוי מקבל שורה ביומן הגרסאות (`docs/subtraction_game_docs.md`) ומספר גרסה חדש ב-`index.html`.
- `tests/test_layout.py` נכשל אם קובץ נשאר זרוק ב-`backgrounds/`, אם רקע לא נמצא במקום שהמשחק מחפש אותו, או אם חסר README בתיקייה.
