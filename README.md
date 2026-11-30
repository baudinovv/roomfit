# RoomFit

**Know the place and the person before you move in.**
Проверенное студенческое жильё и подбор соседа по образу жизни для студентов Алматы.

- `backend/` — Spring Boot 3.5, Java 21, Maven. H2 по умолчанию, PostgreSQL через профиль.
- `mobile/` — React Native (Expo SDK 58, TypeScript), языки kk / ru / en.

## Что есть в MVP

| Функция из контекста (TSIS 1–2) | Где в коде |
|---|---|
| Верификация по университетской почте (6-значный код) | `backend/.../auth`, экраны `Email`, `Code` |
| Согласие на обработку данных, минимум данных | `WelcomeScreen`, `User.consentAt` |
| Профиль образа жизни: 8 вопросов (бюджет, район, сон, гости, чистота, курение, шум, питомцы) | `LifestyleScreen`, `PUT /api/me/lifestyle` |
| Матчинг с объяснением «Why you match / Potential conflicts», без процента | `match/MatchEngine.java`, `MatchCardView` |
| Оценка объяснения 1–5 (метрика пилота) | `POST /api/matches/{id}/rating` |
| «Introduce us»: чат открывается только при взаимном согласии | `MatchService.intro` |
| Подсказки для первого разговора по найденным конфликтам | `ChatScreen` (блок «Что обсудить до переезда») |
| Лента объявлений с фильтрами, бейдж «проверено» | `listing/*`, `ListingsScreen` |
| Report и Block, совет встречаться в публичном месте | `safety/*`, `ReportScreen`, `ChatScreen` |
| Удаление аккаунта со всеми данными | `DELETE /api/me` |
| Фильтр «только мой пол» (безопасность) | `RoommateGender` |

Матчинг учитывает **только** образ жизни. Национальность, религию и регион приложение не собирает.

**Пока не сделано:** оплата Verified+, check-in через 30 дней, сохранённые поиски и пуш-уведомления, карта (OpenStreetMap), альтернативная верификация по студенческому билету, админ-панель (модерация пока через API).

## Требования

- **JDK 21** и **Maven 3.9+**. Или IntelliJ IDEA: открыть `backend/pom.xml`, Maven там встроенный.
- **Node.js 20+**.
- На телефоне **Expo Go** (или Android-эмулятор / iOS-симулятор).

Установка на Windows через winget:

```powershell
winget install EclipseAdoptium.Temurin.21.JDK
winget install Apache.Maven
winget install OpenJS.NodeJS.LTS
```

## Запуск бэкенда

```bash
cd backend
mvn spring-boot:run
```

Сервер стартует на `http://localhost:8080`. В dev-режиме (по умолчанию):
- код подтверждения печатается в лог **и** показывается в приложении, почтовый сервер не нужен;
- создаются 10 вымышленных демо-студентов и 6 объявлений;
- демо-студенты сразу соглашаются на «Познакомить нас» и пишут первое сообщение, чтобы весь сценарий можно было показать одному человеку.

Тесты движка матчинга: `mvn test`.

### Настройки (переменные окружения)

| Переменная | Назначение |
|---|---|
| `ROOMFIT_DEV_MODE=false` | Выключить демо-режим (обязательно в продакшене) |
| `ROOMFIT_JWT_SECRET` | Ключ для JWT, минимум 32 символа |
| `ROOMFIT_ADMIN_EMAILS=a@kbtu.kz,b@kbtu.kz` | Кто может проверять объявления и читать жалобы |
| `ROOMFIT_MAIL_ENABLED=true` + `SPRING_MAIL_HOST`, `SPRING_MAIL_USERNAME`, `SPRING_MAIL_PASSWORD` | Отправлять коды по почте |
| `SPRING_PROFILES_ACTIVE=postgres` + `DB_URL`, `DB_USER`, `DB_PASSWORD` | PostgreSQL вместо H2 |

### Через Docker (бэкенд + PostgreSQL)

Нужен только Docker Desktop, без JDK и Maven.

```bash
cp .env.example .env        # вписать ROOMFIT_JWT_SECRET (32+ символа)
docker compose up --build
```

API будет на `http://localhost:8080`, данные хранятся в томах `pgdata` и `uploads`. По умолчанию включён демо-режим (`ROOMFIT_DEV_MODE=true` в `.env`); для реального пилота поставьте `false` и настройте почту (`SPRING_MAIL_*`).

Только образ бэкенда, без compose: `docker build -t roomfit-backend ./backend`. Без `SPRING_PROFILES_ACTIVE=postgres` он работает на H2 в `/app/data`.

## Запуск мобильного приложения

```bash
cd mobile
npm install
npx expo install --fix     # выровнять версии пакетов под Expo SDK
npx expo start
```

Отсканируйте QR-код в Expo Go. Телефон и компьютер должны быть в одной Wi-Fi сети: приложение само берёт IP компьютера из Metro и стучится на порт 8080. Если не получается, создайте `mobile/.env`:

```
EXPO_PUBLIC_API_URL=http://192.168.1.10:8080
```

Если Expo Go просит более новую версию SDK: `npx expo install expo@latest && npx expo install --fix`.

## Демо-сценарий

1. Выбрать язык, принять условия, нажать «Начать».
2. Ввести почту вида `ваше.имя@kbtu.kz`. Код появится на экране (dev-режим).
3. Заполнить «О себе» и 8 вопросов про образ жизни.
4. **Матчи**: карточки с «Почему вы подходите» и «Возможные конфликты», оценка объяснения, «Познакомить нас».
5. Откроется чат с подсказками, что обсудить до переезда.
6. **Жильё**: фильтры, проверенные объявления, «Написать владельцу», своё объявление с фото.

Можно войти и как демо-студент, например `demo.dana@kbtu.kz`.

## Модерация (ADMIN)

```bash
# отметить объявление как проверенное
curl -X PATCH localhost:8080/api/admin/listings/3/verify \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" -d '{"verified":true}'

# открытые жалобы
curl localhost:8080/api/admin/reports -H "Authorization: Bearer <token>"
```

Токен — поле `token` из ответа `POST /api/auth/verify` для почты из `ROOMFIT_ADMIN_EMAILS`.

## API

| Метод | Путь | |
|---|---|---|
| POST | `/api/auth/request-code` | `{email}` → код на почту |
| POST | `/api/auth/verify` | `{email, code, consent}` → `{token, user}` |
| GET / PUT / DELETE | `/api/me` | профиль, удаление аккаунта |
| PUT | `/api/me/lifestyle` | 8 ответов |
| GET | `/api/matches` | матчи с reasons / conflicts |
| POST | `/api/matches/{userId}/intro` · `/skip` · `/rating` | действия |
| GET / POST | `/api/listings` | лента (`maxPrice`, `district`, `type`, `verifiedOnly`) / создать |
| GET / PUT / DELETE | `/api/listings/{id}` | |
| POST | `/api/listings/{id}/contact` | открыть чат с владельцем |
| GET | `/api/conversations`, `/api/conversations/{id}` | |
| GET / POST | `/api/conversations/{id}/messages?afterId=` | сообщения (приложение опрашивает раз в 3 с) |
| POST | `/api/reports`, `/api/blocks/{userId}` | безопасность |
| POST | `/api/files` | загрузка фото (multipart `file`) |
