# Artify Studio

Рабочая область — каталог `artify-studio/` и его подкаталоги. Все пути ниже отсчитываются от него. В общей рабочей папке Pinterest открой этот файл явно, если сессия началась выше по дереву. Учитывай более локальные инструкции для затронутых файлов.

## Перед изменениями

Artify Studio — англоязычный каталог для дизайнеров. Посетитель приходит из поиска или Pinterest, выбирает подборку, просматривает работы и переходит к партнёру. Сохраняй прямые ссылки на подборки, ручную сортировку, атрибуцию и быструю загрузку на телефонах.

- Сначала проверь состояние Git и прочитай затронутый шаблон вместе с его данными. Кратко объясни пользователю, какие файлы затронет задача, зачем и что может измениться.
- Для интерфейса открой [DESIGN.md](DESIGN.md). Общие ограничения собраны в [PROJECT_RULES.md](PROJECT_RULES.md). Примеры путей и ID в старых документах сверяй с текущим кодом.
- Сохраняй стек статической витрины — Astro 7, TypeScript и JavaScript, Tailwind CSS 4 через Vite, JSON на диске. Переиспользуй текущие компоненты. Новый фреймворк, базу или сервер для витрины добавляй только по явной задаче.
- Разделяй правки кода и массовые изменения данных. Не запускай сбор товаров, пересборку подборок, публикацию или очистку как побочный эффект проверки. Сохраняй уже внесённые изменения и удаления пользователя.

## Запуск и проверка

Запускай команды из папки с [package.json](package.json). Нужен Node.js ≥ 22.12.0. Для чистой установки используй `npm ci` по `package-lock.json`. Команда заменяет локальный `node_modules/`. Если ссылка на Astro повреждена, проверяй новую установку в отдельной копии.

| Задача | Команда и результат |
| --- | --- |
| Проверить фоновый сервер | `npm run astro -- dev status` |
| Запустить витрину в фоне | `npm run dev -- --background` → [localhost:4321](http://localhost:4321/) |
| Посмотреть журнал или остановить свой сервер | `npm run astro -- dev logs`, `npm run astro -- dev stop` |
| Проверить каталог без записи | `npm run check:catalog` проверяет JSON, следы конфликтов, ссылки и соответствие файлов товаров спискам подборок. |
| Собрать и просмотреть результат | `npm run build` создаёт `dist/`, затем `npm run preview`. Открой адрес из вывода. |
| Запустить локальную админку | `npm run admin` → [localhost:3333](http://localhost:3333/). Проверка доступности — `GET /api/health`. |
| Упаковать расширение | `npm run pack:extension` заменяет `artify-extension.zip` в корне. Нужна утилита `zip`. |
| Сделать локальный архив | `npm run backup` пишет в `backups/`. Скрипт исключает историю Git, кэши, зависимости, сборку, старые копии, `.env*` и `google-key.json`. Проверь содержимое перед передачей третьим лицам. |

Готовых npm-команд `test` и `lint` нет. Для изменений витрины запускай сборку, затем проверяй затронутые сценарии ниже. Для правок документации проверь пути, ссылки, примеры команд и `git diff --check`.

## Где искать реализацию

| Область | Файлы и назначение |
| --- | --- |
| Главная `/` | `src/pages/index.astro` выводит категории в порядке `src/data/categories.json`. Обложка из `src/assets/category/<id>.*` имеет приоритет над полем `image`. |
| Категория `/<category>/` | `src/pages/[category]/index.astro` перечисляет папки подборок. `content/<category>/order.json` задаёт порядок через `order` или `items`. Остальные подборки идут следом. Главная и категория используют `CollectionCard.astro`. |
| Подборка `/<category>/<collection>/` | `src/pages/[category]/[collection].astro` читает товары, расставляет рекламу, строит поиск, фильтры и запасную ссылку Creative Fabrica. `ProductCard.astro` отвечает за галерею и переход. |
| Каркас | `src/layouts/BaseLayout.astro` задаёт язык, метаданные, favicon, GA4, Clarity и стили. Компоненты `Header`, `Wordmark`, `Footer`, `TelegramPromo` находятся в `src/components/`. |
| Оформление | `src/styles/global.css` подключает Tailwind и шрифты. `src/styles/catalog-light.css` переопределяет общие стили для `.catalog-light`. Локальные правила промо и навигации находятся в компонентах. |
| Медиа | `assets/brand/` — оригиналы. `public/images/`, `public/fonts/`, `public/artify-favicon.png`, `public/artify-social-preview.jpg` публикуются по путям от корня. `src/utils/image-optimizer.js` готовит URL внешних изображений. |
| Сборка и адреса | `astro.config.mjs`, `tsconfig.json`, `public/_redirects`. Проверь обе настройки перенаправления `/christmas/christmas-mugs` → `/christmas/laser-cut`, включая вложенные пути. |

## Данные и порядок выдачи

Маршруты создаются через `getStaticPaths()` по папкам `content/`, кроме служебной `content/products/`. Любая вложенная папка на уровне подборки может стать страницей. Храни временные копии вне дерева контента.

1. Для новой категории согласуй имя папки с `id`, ссылкой `href` в `src/data/categories.json`, обложкой и иконкой навигации. Поле `count` задаётся отдельно. Для новой подборки проверь её место в `order.json`.
2. Внутри `content/<category>/<collection>/` файл `info.json` задаёт название, описание, обложку и счётчик. Карточка предпочитает `title`, страница — `title_page`. Используй `src/utils/collection-title.js`, чтобы служебный slug не попал в H1 и строку поиска.
3. Витрина идёт по массиву `collection.json → items` и открывает `products/<slug>.json`. Сохраняй совпадение имени файла, поля `slug` и записи в списке. Ошибки чтения могут пропустить карточку без падения сборки. Сравни количество и порядок до и после изменения.
4. `filters.json` задаёт кнопки, их ID, подписи и ключевые слова. Если загружены статические списки `filter_collections/*.json`, членство определяется по ним для всей подборки. Иначе используется сопоставление по словам. Сохраняй ручной порядок `items` и исключения `excludedItems`. Проверяй прямой вход с `?filter=<id>`.
5. Админка сверяет `products/`, `all_products.json`, `collection.json` и `trash.json`. Чтение списка через админку может обновить файлы. Учитывай `for_links.txt` (источники), `links.txt` (товары), `delete_links.txt` (исключения), `trash_links.json` и `sources_map.json`, если они есть. Сохраняй черновики и возможность восстановления.

## Партнёры и аналитика

- Ссылки карточек формирует `src/utils/build-affiliate-url.js`. ID берутся из `src/utils/creative-fabrica-config.js`. Для Creative Fabrica проверяй `/ref/<id>/`, для Pixelbuddha — параметр `ref`. Сохраняй `campaign=artifystudio-<category>-<collection>`. Отдельно проверяй кнопку Search More в шаблоне подборки и обработчики импорта в `scripts/creative-fabrica/helpers/`.
- [partner-visibility.json](src/data/partner-visibility.json) управляет показом Pixelbuddha во всех подборках. При `false` исключаются товары с `partner: "pixelbuddha"` или доменом Pixelbuddha в `canonical` либо `url`. Данные остаются на диске. Перед включением проверь подпись поставщика, подсказку и лицензию в `ProductCard.astro`, там есть фиксированный текст Creative Fabrica.
- [fiverr-offers.json](src/data/fiverr-offers.json) индексируется по `category/collection`. В `FiverrOffer.astro` приоритет у `affiliateUrl`, запасной адрес — `serviceUrl`. Сохраняй кодирование ссылки и раскрытие комиссии. Основной баннер появляется после третьего видимого товара или в конце более короткого списка. Компактные вставки идут после 24, 72, 120 и далее с шагом 48, если осталось хотя бы шесть товаров. При поиске и активном фильтре баннеры скрыты.
- GA4 получает `design_offer_view` один раз на вставку при видимости от 50% и `design_offer_click` при переходе. Сохраняй `collection`, `offer_id`, `placement`, `affiliate_link` и для клика `offer_surface` (`cta`, `collage`, `mascot`), `link_domain`. Первое размещение называется `after_first_products`. Позиции для повторов кодируются отдельно.
- [telegram.json](src/data/telegram.json) разделяет `popupUrl` и `mascotUrl`. Проверяй `telegram_popup_view`, `telegram_popup_click`, `telegram_floating_click`. При автоматизированной проверке перехвати внешние запросы к аналитике и переходы, чтобы тестовые клики не попали в отчёты.

## Инструменты команды

- `scripts/admin/server.js` и `scripts/admin/index.html` — локальный API и интерфейс. `scripts/admin/rebuild-collection.cjs` переписывает несколько файлов подборки. Уточни целевую папку и сделай копию до запуска. Отдельный менеджер лежит в `../../../manager_gui/` и работает на порту 3001.
- `extension/` — расширение Chrome Manifest V3. `manifest.json` определяет доступы, `popup/` — панель, `content/` — работу на странице, `background/` — фоновую обработку. После правок перезагрузи распакованное расширение. См. [инструкцию](extension/README.md).
- `scripts/creative-fabrica/` — импорт, браузерная сессия, парсер и генераторы. `npm run sync` запускает интерактивную синхронизацию контента. `npm run showcase:quick -- <category> <collection>` создаёт черновики, `npm run drafts:hydrate` дополняет их. `npm run filters:generate` и `npm run tags:generate` меняют данные. Проверь область запуска в соответствующем скрипте.
- `scripts/pinterest/` — поисковые запросы и выгрузки. `scripts/artify_sites_publishing/` — отдельная публикация в Google Sites с очередью задач. `scripts/start-browser.sh` и `ADMIN_CONTROL.bat` — локальные средства запуска.
- `.agents/skills/` содержит сценарии обновления, оценки, переноса и наполнения подборок. Руководства — [работа с контентом](docs/CONTENT_GUIDE.md), [админка](docs/ADMIN_KNOWLEDGE_BASE.md), [импорт](scripts/creative-fabrica/SCRIPT_CONTEXT.md). Исторические планы и аудиты сверяй с реализацией.

## Git и публикация

В рабочей папке Pinterest обычный `git` может обращаться к родительскому репозиторию Managers Pinterest. У Artify Studio здесь отдельная история в `.git_subrepo_backup/`. В самостоятельном клоне с `.git/` используй обычный Git.

```sh
git rev-parse --show-toplevel
git status --short -- .
git --git-dir=.git_subrepo_backup --work-tree=. status --short --branch
git --git-dir=.git_subrepo_backup --work-tree=. diff --stat
```

Две последние команды применимы при наличии `.git_subrepo_backup/`. Сохраняй эту папку. `npm run push` и `npm run push:all` вызывают общий `../../../sync_push.py`, который может добавить все правки обоих репозиториев и отправить их в GitHub. Кнопка расширения обращается к `/api/git/push-all`, резервный маршрут менеджера — `/api/git/push`. При запросе только локальной проверки остановись до публикации. При публикации проверь оба результата в журнале и фактическую версию на Cloudflare Pages.

## Проверки по типу изменения

- **Маршруты и SEO.** Проверь `/`, `/fonts/`, `/fonts/luxury-fonts/`, `/cliparts/watercolor/` и изменённый путь. Сравни title, description, H1, canonical, Open Graph, предпросмотр и внутренние ссылки. В `astro.config.mjs` задан `site` — `https://artifystudio.cv`. В собранном HTML сверяй canonical и og:url с публичным путём без параметров фильтра. При смене домена проверь также `MAIN_DOMAIN` в `scripts/artify_sites_publishing/config.js`.
- **Каталог.** Проверь All, фильтр, поиск по названию, пустой результат, очистку поиска, ручной порядок, первую и последнюю карточки. Проверь ссылку обложки, второго слайда и основного действия. Не создавай все слайды при первом рендере.
- **Интерфейс.** Сверь мобильную и широкую версии по [DESIGN.md](DESIGN.md), навигацию клавиатурой, свайп, закрытие диалога и уменьшение движения. Для сбоя на iPhone укажи отдельно результат на устройстве и в эмуляции.
- **Данные.** Проверь изменённые JSON парсером, наличие файлов для каждого slug и разницу в количестве карточек. При очистке сначала сверяй корзину, фильтры, агрегаты, внешние ссылки на старые изображения и резервные копии. Отсутствие товара в выдаче само по себе не доказывает, что файл лишний.

## Безопасная очистка

- Сначала выполни `npm run check:catalog`. Сверяй лишние файлы с `collection.json`, `all_products.json`, `trash.json`, `delete_links.txt`, источниками и фильтрами. Переноси подтверждённые остатки в архив вне проекта. Не удаляй товары автоматически по одному признаку.
- Админка пропускает оставшийся на диске файл из списка удалённых при восстановлении, если его нет в списке подборки. Импортёр отдельно применяет `delete_links.txt`. Команда `npm run check:catalog` выводит предупреждение при пересечении активных товаров Creative Fabrica со списком удалённых. При осознанном возврате товара сверь исключения до следующего импорта.
- После остановки локальных процессов можно пересоздать `dist/` сборкой, `.astro/` запуском Astro, `node_modules/` через `npm ci`. В `.cache/` может находиться профиль браузера. Сохраняй историю Git, оригиналы, лицензии и резервные копии.
- При замене публичных файлов проверь старые ссылки из Pinterest и других сайтов. Для прежних имён логотипа и превью в `public/_redirects` есть перенаправления на актуальные файлы. Компоненту Wordmark нужны и светлая, и тёмная версии.

Справка Astro — [маршруты](https://docs.astro.build/en/guides/routing/), [компоненты](https://docs.astro.build/en/basics/astro-components/), [данные](https://docs.astro.build/en/guides/content-collections/), [стили](https://docs.astro.build/en/guides/styling/), [локализация](https://docs.astro.build/en/guides/internationalization/). Правила вложенности инструкций — [Codex AGENTS.md](https://developers.openai.com/codex/guides/agents-md/).
