# Настройка Firebase — MijMary Rose Beauty Studio

Проект уже автоматически подключён к Cloud Firestore (`firebase-applet-config.json`):
- **Project ID:** `gen-lang-client-0565100406`
- **Firestore Database ID:** `ai-studio-613f7696-06f4-4bf9-9b8b-8cc034e102e3`
- **Rules file:** `firestore.rules` (развёрнуты автоматически)

## Оставшиеся ручные шаги в Firebase Console

1. **Email/Password Authentication:**
   - Откройте Firebase Console → Authentication → Sign-in method.
   - Включите **Email/Password**.
   - Перейдите во вкладку Users и создайте владельца `admin@mm.tj`.
   - Подтвердите email (в правилах безопасности требуется `email_verified == true`).

2. **Google Sign-In:**
   - Уже настроен через AI Studio. Если используете вход через Google, убедитесь, что домен вашего сайта добавлен в Authorized domains.

3. **Firebase Realtime Database (опционально для живой синхронизации графиков):**
   - Откройте Firebase Console → Realtime Database → Create Database.
   - Скопируйте URL базы (например, `https://<project>.firebasedatabase.app`).
   - Добавьте `VITE_FIREBASE_DATABASE_URL` в `.env` / настройки хостинга.
   - Примените правила из `database.rules.json` командой:
     ```bash
     firebase deploy --only database
     ```

4. **Первичное наполнение каталога:**
   - Войдите в `/admin/login` под `admin@mm.tj`.
   - Откройте раздел **«Настройки»** и нажмите **«Загрузить стартовые данные»**.
   - Отредактируйте реальный номер телефона (для кнопки «Позвонить»), Instagram и услуги с ценами в TJS.

5. **Переменные окружения для GitHub / Cloud Run:**
   Скопируйте `.env.example` в `.env` и заполните при внешнем деплое:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_DATABASE_URL`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_FIREBASE_FIRESTORE_DATABASE_ID`
