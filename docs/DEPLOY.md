# Деплой: GitHub Pages + Telegram

## 0. Що вже зроблено
Репозиторій `alexsuperbmx/mathland-tg` створено, Pages увімкнено (Source: GitHub Actions).
Адреса застосунку: **https://alexsuperbmx.github.io/mathland-tg/**

Якщо push відхиляється з `refusing to allow an OAuth App to create or update workflow`, потрібен
дозвіл `workflow` для gh: `gh auth refresh -h github.com -s workflow`, потім `git push -u origin main`.

## 1. Репозиторій на GitHub
```bash
cd ~/Development/Apps/Mathland
git init -b main
git add .
git commit -m "Mathland v0.1"
gh repo create mathland-tg --public --source . --push   # або створити репо вручну на github.com
```
> GitHub Pages безкоштовний для **публічних** репозиторіїв. Для приватного потрібен платний план.
> Код Mini App і так видно будь-кому, хто відкриє застосунок, тож публічний репо — нормально.

## 2. Увімкнути GitHub Pages
1. github.com → репозиторій `mathland-tg` → **Settings → Pages**.
2. **Source: GitHub Actions**.
3. Наступний push у `main` (або Actions → *Deploy to GitHub Pages* → *Run workflow*) опублікує теку `app/`.
4. Адреса буде така: `https://<твій-логін>.github.io/mathland-tg/`

## 3. Бот у Telegram
1. Напиши **@BotFather** → `/newbot` → назва (напр. «Маяки») → username (напр. `mayaky_math_bot`).
2. `/mybots` → бот → **Bot Settings → Configure Mini App → Enable Mini App** → встав адресу з Pages.
3. `/mybots` → бот → **Bot Settings → Menu Button** → та сама адреса, текст «Відкрити».
   (На iOS кнопка «Open» у списку чатів зараз глючить; кнопка меню всередині чату працює.)
4. За бажанням: `/setuserpic` (маяк), `/setdescription`, `/setabouttext`.
5. Надішли Ані посилання на бота: `https://t.me/<username_бота>`.

## Оновлення
Будь-який push у `main` → за 1–2 хв нова версія на Pages. Telegram може кешувати сторінку:
якщо зміни не видно, закрий і знову відкрий Mini App.

## Не загубити прогрес Ані
Прогрес лежить у Telegram CloudStorage під ключами `s0..sN`, `sn` і в localStorage `mayaky_v1`.
Змінюючи структуру стану `S` або ID задач, додай міграцію. Перед тим як заливати зміни у збереженні, запусти
`node tools/check-sync.js`: він перевіряє новий телефон, обриви зв’язку, два пристрої одразу й скидання.
