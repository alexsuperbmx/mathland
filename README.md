# Mathland

Telegram Mini App для підготовки до **НМТ з математики**, зроблений під одну людину — Аню.
Відкривається з чату бота в Telegram і виглядає як маленька гра: Аня запалює маяки на чотирьох
островах, розв'язуючи задачі, а помилки повертаються до неї саме тоді, коли починають забуватися.

> *A Telegram Mini App for Ukrainian NMT math prep, built for one learner.
> Story-driven islands, NMT-format tasks, trap explanations and spaced repetition.*

Робоча назва всередині застосунку — **«Маяки»**.

## Що вже є (v0.1)
- 4 острови = 4 блоки НМТ: рівняння й нерівності · функції, степені, тригонометрія · геометрія · задачі з життя
- 12 рівнів, 61 задача у форматах НМТ: вибір із 5 (А–Д), відкрита відповідь, відповідність
- Шпаргалка перед кожним рівнем, підказки, повне розв'язання
- **Розбір пасток:** окреме пояснення для кожної типової неправильної відповіді
- Інтервальне повторення помилок (1 → 3 → 7 → 14 → 30 днів), «П'ятихвилинка»
- Стріки, досвід, зірки, спринт 90 секунд із рекордом
- Сюжет із провідницею Адою, персоналізація під Аню
- Telegram: вібровідгук, кнопка «Назад», прогрес у Telegram CloudStorage (+ localStorage)

## Технології
| | |
|---|---|
| Фронтенд | Один `app/index.html`: HTML + CSS + vanilla JS, без збірки |
| Платформа | Telegram Mini Apps (`telegram-web-app.js`) |
| Збереження | Telegram CloudStorage (шматки по 3800 символів) + localStorage |
| Хостинг | GitHub Pages через GitHub Actions (`.github/workflows/pages.yml`) |
| Шрифт | Manrope (Google Fonts) |

## Структура
```
app/                 те, що публікується на GitHub Pages
  index.html         увесь застосунок: зміст задач, рушій, екрани
docs/
  CONCEPT.md         концепція, педагогіка, сюжет, roadmap
  DEPLOY.md          GitHub → Pages → @BotFather, крок за кроком
.github/workflows/   автодеплой на кожен push у main
CLAUDE.md            контекст для Claude Code
```

## Запуск локально
```bash
cd app && python3 -m http.server 8000
# відкрити http://localhost:8000
```
Поза Telegram застосунок працює як звичайна сторінка (прогрес лише в localStorage).

## Деплой
Див. [`docs/DEPLOY.md`](docs/DEPLOY.md).
