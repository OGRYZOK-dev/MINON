# MINON AI - Руководство по запуску и развертыванию

Полное руководство по локальному запуску на Windows 11 и развертыванию (deployment) на VPS сервере (Ubuntu).

---

## 1. Запуск локально на ПК (Windows 11)

### Предварительные требования (Prerequisites)
Убедитесь, что у вас установлены:
1. **Node.js** (рекомендуется версия 20 LTS или новее). Скачать: https://nodejs.org/
2. **Git**. Скачать: https://git-scm.com/
3. **PostgreSQL** (Локальная база данных). Скачать: https://www.postgresql.org/download/windows/
   * Во время установки задайте пароль для пользователя `postgres` (например: `postgres`).

### Шаги по запуску

1. **Склонируйте репозиторий (если еще не склонирован) и перейдите в папку проекта:**
   ```bash
   git clone <URL_ВАШЕГО_РЕПОЗИТОРИЯ>
   cd minon-ai
   ```

2. **Установите зависимости:**
   ```bash
   npm install
   ```

3. **Настройте переменные окружения:**
   * В корне папки `minon-ai` создайте файл с именем `.env` (если его нет).
   * Добавьте в него следующие строки, заменив данные на свои (особенно пароль от локального PostgreSQL и API ключ):
   ```env
   DATABASE_URL="postgresql://postgres:ВАШ_ПАРОЛЬ@localhost:5432/minonai?schema=public"
   JWT_SECRET="любая_длинная_случайная_строка_для_токенов"
   ONLYSQ_API_KEY="ваш_api_ключ_от_onlysq"
   ```

4. **Подготовьте базу данных:**
   Откройте терминал (PowerShell или Git Bash) в папке проекта и выполните:
   ```bash
   npx prisma db push
   npx prisma generate
   ```
   *(Эта команда создаст базу данных `minonai` (если её нет) и применит всю структуру таблиц)*

5. **Запустите сервер для разработки:**
   ```bash
   npm run dev
   ```

6. **Готово!**
   Откройте браузер и перейдите по адресу: [http://localhost:3000](http://localhost:3000). Проект готов к работе.

---

## 2. Развертывание (Deployment) на VPS сервере (Ubuntu)

Эти шаги предназначены для production-развертывания на чистом сервере Ubuntu (например, 22.04 или 24.04).

### Шаг 1: Подготовка сервера (Установка зависимостей)

Подключитесь к вашему VPS по SSH:
```bash
ssh root@IP_ВАШЕГО_СЕРВЕРА
```

Обновите систему и установите нужные пакеты:
```bash
# Обновление пакетов
sudo apt update && sudo apt upgrade -y

# Установка Node.js (v20)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Установка PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# Установка Nginx (веб-сервер)
sudo apt install nginx -y

# Установка PM2 (менеджер процессов для удержания Node.js в фоне)
sudo npm install -g pm2
```

### Шаг 2: Настройка базы данных PostgreSQL

Зайдите в консоль управления PostgreSQL:
```bash
sudo -u postgres psql
```

Внутри SQL-консоли создайте базу данных и пользователя для приложения (замените `your_strong_password` на надежный пароль):
```sql
CREATE DATABASE minonai;
CREATE USER minonuser WITH ENCRYPTED PASSWORD 'your_strong_password';
GRANT ALL PRIVILEGES ON DATABASE minonai TO minonuser;
ALTER DATABASE minonai OWNER TO minonuser;
\q
```

### Шаг 3: Скачивание проекта и настройка

```bash
# Клонируем проект (замените URL)
git clone <URL_ВАШЕГО_РЕПОЗИТОРИЯ> /var/www/minon-ai
cd /var/www/minon-ai

# Устанавливаем зависимости
npm install

# Создаем конфигурационный файл
nano .env
```

Вставьте в `.env` файл ваши настройки:
```env
DATABASE_URL="postgresql://minonuser:your_strong_password@localhost:5432/minonai?schema=public"
JWT_SECRET="ОЧЕНЬ_СЕКРЕТНАЯ_СЛУЧАЙНАЯ_СТРОКА_ДЛЯ_ПРОДАКШЕНА"
ONLYSQ_API_KEY="ваш_api_ключ_от_onlysq"
NODE_ENV="production"
```
*(Сохраните и закройте: `Ctrl+O`, `Enter`, `Ctrl+X`)*

Примените миграции базы данных и соберите проект:
```bash
npx prisma db push
npx prisma generate
npm run build
```

### Шаг 4: Запуск приложения через PM2

Чтобы приложение работало даже после закрытия SSH-сессии и автоматически запускалось при перезагрузке сервера:

```bash
pm2 start npm --name "minon-ai" -- start
pm2 save
pm2 startup
```
*(В терминале появится команда, которую нужно скопировать и выполнить для включения автозапуска PM2)*

### Шаг 5: Настройка Nginx (Reverse Proxy)

Настроим Nginx для перенаправления 80 порта на порт 3000 (где работает наше Node.js приложение).

```bash
sudo nano /etc/nginx/sites-available/minon-ai
```

Вставьте следующую конфигурацию (замените `yourdomain.com` на ваш домен или IP-адрес):
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com; # Или IP-адрес вашего VPS

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Активируйте сайт и перезапустите Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/minon-ai /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default # Удаляем дефолтный сайт Nginx
sudo nginx -t # Проверка на ошибки синтаксиса
sudo systemctl restart nginx
```

### Шаг 6: Настройка SSL сертификата (HTTPS) - Опционально, но важно

Если вы привязали домен к вашему VPS:

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Следуйте инструкциям на экране. Сертификат установится автоматически, и ваш сайт будет доступен по безопасному соединению `https://`.

**Готово!** Ваш AI агрегатор успешно развернут и доступен в сети.
