# Free Finance Tracker

Современный и лаконичный сервис для учета личных финансов. Помогает держать руку на пульсе вашего бюджета, предоставляя наглядную аналитику и удобный интерфейс управления транзакциями.

**Ссылка на рабочий проект:** [https://unusualnick.pythonanywhere.com](https://unusualnick.pythonanywhere.com) *(will be deployed)*

## Технологии
*   **Python 3.11** & **uv** (Package Manager)
*   **Django 5.x** + **Django REST Framework**
*   **React** + **Vite** (Hybrid Integration)
*   **PostgreSQL** (Database)
*   **Pandas** (Analytics)
*   **Docker** & **Docker Compose**

## Скриншоты
*(Скриншоты будут добавлены после реализации интерфейса)*
*   *Дашборд с графиком расходов*
*   *Форма добавления транзакции*

## Как запустить проект локально

### Требования
*   Docker & Docker Compose
*   uv (optional, but recommended for local python management)
*   Node.js & npm (for frontend building)

### Инструкция

1.  **Клонируйте репозиторий:**
    ```bash
    git clone https://github.com/unusualnick/free-finance.git
    cd free-finance
    ```

2.  **Настройка окружения:**
    Создайте файл `.env` (если необходимо, хотя дефолтные настройки работают в docker).

3.  **Запуск через Docker (Рекомендуемый способ):**
    ```bash
    make build
    make up
    ```
    Это поднимет базу данных и приложение.

4.  **Применение миграций:**
    ```bash
    make migrate
    ```

5.  **Создание суперпользователя:**
    ```bash
    make superuser
    ```

6.  **Генерация демо-данных:**
    ```bash
    make seed
    ```

7.  **Открытие проекте:**
    Перейдите по ссылке: [http://127.0.0.1:8000](http://127.0.0.1:8000)

### Локальная разработка (без Docker для app)

1.  Установите зависимости: `uv sync`
2.  Запустите БД в докере: `docker-compose up -d db`
3.  Накатите миграции: `uv run python manage.py migrate`
4.  Запустите сервер: `uv run python manage.py runserver`
5.  Запустите фронтенд (в соседнем окне):
    ```bash
    cd frontend
    npm install
    npm run dev
    ```
