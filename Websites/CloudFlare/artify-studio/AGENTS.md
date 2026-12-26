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

## CTR карточек по всему каталогу

[BaseLayout.astro](src/layouts/BaseLayout.astro) подключает [catalog-analytics.ts](src/scripts/catalog-analytics.ts). [Шаблон подборки](src/pages/%5Bcategory%5D/%5Bcollection%5D.astro) после поиска или фильтрации обновляет `data-list-mode` и вызывает `catalog:updated`. Сохраняй этот вызов при изменении сортировки. Учитываются карточки главной, категорий и товарных подборок. Навигация, Fiverr, Telegram и Search More в нумерацию не входят.

- `view_item_list` отправляет массив видимых карточек. Порог — 50% площади карточки в области просмотра при открытой видимой вкладке. Повторная прокрутка не добавляет показ той же карточки на той же позиции в том же режиме до перезагрузки. Поиск передаёт только режим `search`, без запроса. Для разных запросов действует та же дедупликация.
- `select_item` учитывает каждый переход по ссылке карточки, включая клавиатуру и среднюю кнопку. Стрелки галереи не считаются. Для детализации клика используй `customEvent:product_slug`, `customEvent:offer_surface` (image, copy, cta), `customEvent:slide_number` (с 1, только галерея) и `customEvent:collection`. На внутренних карточках вместо slug товара передаётся путь назначения.
- При запросе статистики используй Google Analytics by Loopthink без браузера, ресурс Artify Studio `554908190`. В `ga4_report` задай даты, метрики `itemsViewedInList`, `itemsClickedInList` и разрезы ниже. Для одной подборки используй `dimensionFilter` с полями `field=itemListId`, `matchType=EXACT`, `value=christmas/bundles`. Проверяй полноту выдачи и пагинацию. Для итогов по сайту убери фильтр подборки.

| Поле отчёта | Что содержит |
| --- | --- |
| `hostName` | Для публичной витрины оставь `artifystudio.cv` и при необходимости `www.artifystudio.cv`. Новые события отключены на localhost и loopback. |
| `itemListId` | Путь без крайних слешей, например `christmas/bundles`, `fonts` или `home`. |
| `itemListName` | `all` для основной выдачи, ID фильтра или `search`. |
| `itemListPosition` | Поле `index`, с 1 в текущей выдаче с учётом CSS order, без скрытых товаров. |
| `itemId` | Slug товара, например `groovy-retro-christmas`, или путь категории/подборки. В покупках Ko-fi используется другой ID — код Ko-fi. |
| `itemBrand`, `itemCategory` | Площадка Ko-fi, Creative Fabrica, Pixelbuddha или Artify Studio и тип `product`, `collection` или `category`. |

**CTR = 100 × сумма itemsClickedInList / сумма itemsViewedInList**. При нуле показов укажи «нет данных». Не дели на page_view или eventCount, один пакет может учитывать несколько карточек. Для сравнения товаров выбирай одинаковые даты, подборку и режим, показывай позицию и объём выборки. При необходимости добавь `deviceCategory` отдельным разрезом. Повторные и быстрые клики возможны даже без зарегистрированного показа. События `kofi_product_*` и автоматический `click` оставлены для прежних отчётов, не суммируй их с новой серией. Данные появятся только после публикации, прошлые показы восстановить нельзя.

## Журнал Harry Potter 2027 · The Owl Post

На запрос «Статистика Букли», «CTR журнала» или «Статистика Harry Potter» подготовь отчёт в чате через Google Analytics by Loopthink без браузера. Ресурс Artify Studio `554908190`. Если период не задан, покажи сегодня и отдельно последние 30 минут. Уточни охват по последнему доступному `dateHour` сайта, если данных мало. Карточка [Ko-fi](https://ko-fi.com/s/2340685f8f) есть в `christmas/bundles`, `planners/planners`, `planners/bullet-journal`. Для витрины оставляй `hostName` только `artifystudio.cv` и `www.artifystudio.cv`. Платежи поступают с сервера, к ним фильтр домена не применяй.

1. В `ga4_report` используй фильтр `itemId EXACT magical-year-2027`, метрики `itemsViewedInList` и `itemsClickedInList`, разрезы `date`, `hostName`, `itemListId`, `itemListName`, `itemListPosition`, `deviceCategory`. Покажи суммарные показы, все клики и CTR по формуле выше, затем по подборке и устройству. Проверь пагинацию. При пустых строках напиши «пока нет данных».
2. Для детализации используй отдельный отчёт с фильтром `customEvent:product_slug EXACT magical-year-2027`, метрикой `eventCount` и разрезами `date`, `hostName`, `eventName`, `customEvent:collection`, `customEvent:offer_surface`, `customEvent:slide_number`, `deviceCategory`. Клики бери только из `select_item`. Раздели кнопку Free Download, текст и фото 1–8. Не прибавляй `kofi_product_click`, `click` или `owl_post_first_click`. Клик означает переход в Ko-fi. Факт бесплатного скачивания неизвестен.
3. После публикации [journal-analytics.js](src/scripts/journal-analytics.js) считай CTR элемента как 100 × клики по нему / показы этого же элемента при совпадающем периоде. `owl_post_image_view` — показ конкретного слайда с номером, `owl_post_cta_view` — кнопки, `owl_post_copy_view` — блока заголовка и описания. Каждый элемент учитывается один раз за загрузку при видимости от 50% в видимой вкладке. Для дат до запуска новых показов, неполного дня запуска и нулевого знаменателя показывай клики без CTR элемента. Общий CTR карточки всегда бери из п. 1.
4. В `ga4_realtime_report` запроси `eventName`, `deviceCategory`, `eventCount` с фильтром `eventName BEGINS_WITH owl_post_`. `owl_post_first_click` — только первый переход по журналу за загрузку страницы. Показы фото не суммируй как показы карточек. Стандартный отчёт и последние 30 минут не складывай. Не приписывай журналу события других Ko-fi товаров.
5. Для покупок фильтр `itemId EXACT 2340685f8f`, поля `itemId`, `itemName`, метрики `itemsPurchased`, `itemRevenue`. Сверяй валюту и учитывай ограничение для нескольких товаров в одном заказе из раздела ниже. Не связывай конкретный переход с оплатой. Проверка без отправки данных — `node --test tests/*.test.js`.

## Ko-fi — статистика карточек и продаж

На 20.12.2026 вебхук опубликован в режиме `live`. Тестовый Shop Order прошёл проверку Google в режиме `test`, в D1 подтверждена запись `test:…` со статусом `sent`. Первую реальную покупку ещё нужно сверить с GA4. Перед выводами проверяй текущие данные за указанный период.

### Где смотреть статистику

- [GA4 Artify Studio](https://analytics.google.com/analytics/web/#/p554908190/admin) — ресурс `554908190`, веб-поток `15802258727`, идентификатор `G-VWK8W88VNL`. В «Отчётах в реальном времени» смотри последние 30 минут. Для разбивок за период используй «Исследования» → «Свободная форма». В «Администратор» → «Просмотр данных» → «Специальные определения» зарегистрированы четыре параметра уровня события из таблицы ниже.
- Через Google Analytics by Loopthink проверь `connection_status` → `ga4_list_properties` → `ga4_metadata`. Для `ga4_realtime_report` запроси `eventName` и `eventCount`. Для `ga4_report` укажи даты явно, включая `endDate: "today"`, если нужен сегодняшний день. Выполняй запросы отдельно. Пустой отчёт сам по себе не доказывает отсутствие продаж.
- Пример товара — [Groovy Retro Christmas](https://ko-fi.com/s/406b0d1ace), код `406b0d1ace`, slug `groovy-retro-christmas`, подборка `christmas/bundles`. Код берётся из конца `canonical` в [kofi-products.json](src/data/kofi-products.json) и сопоставляется с `shop_items[].direct_link_code`.

| Что проверить | Разрезы GA4 для Loopthink | Метрики и фильтр |
| --- | --- | --- |
| Показы и переходы | `eventName`, `customEvent:product_slug`, `customEvent:collection` | `eventCount`, имя события начинается с `kofi_product_`. Для CTR сложи события каждого типа по одному товару и подборке. |
| Место клика и фото | Добавь `customEvent:offer_surface` и `customEvent:slide_number` | `eventCount` для `kofi_product_click`. Значения `cta` — кнопка, `copy` — текст, `image` — изображение. Номер слайда начинается с 1 и приходит только для фото. |
| Оплаченные заказы и выручка | `transactionId`, `currencyCode` | `ecommercePurchases`, `purchaseRevenue`, ID транзакции начинается с `kofi-`. Уточняй валюту отчёта GA4 при сверке с валютой платежа. |
| Количество купленных единиц | `itemId`, `itemName` | `itemsPurchased`, фильтр по коду товара, например `itemId = 406b0d1ace`. Количество единиц может отличаться от числа заказов. |

[ProductCard.astro](src/components/ProductCard.astro) отправляет `kofi_product_view` один раз при видимости от 50% карточки за загрузку страницы. `kofi_product_click` учитывает каждый переход по ссылке, в том числе средней кнопкой мыши. Перелистывание галереи не считается переходом. CTR = клики / показы × 100% при ненулевом числе показов. Это отношение событий, а не доля уникальных людей. При локальных проверках блокируй запросы аналитики и внешние переходы.

### Как сверять реальные продажи

1. В [Ko-fi → Payments & orders](https://ko-fi.com/manage/supportreceived) проверь оплаченный заказ, дату, сумму, валюту и товары. В [Webhooks](https://ko-fi.com/manage/webhooks) должен стоять `https://artifystudio.cv/api/kofi-webhook`. [Pages Function](functions/api/kofi-webhook.js) принимает POST формы с JSON в поле `data`. [Обработчик](src/utils/kofi-webhook.js) проверяет токен и отправляет `purchase` только для `Shop Order` с положительной суммой. Чаевые, подписки и нулевые заказы пропускаются с HTTP 200.
2. В [Cloudflare → artifystudio → Settings → Production](https://dash.cloudflare.com/592a4873086075a3a248fff434522f43/pages/view/artifystudio/settings/production) проверь `KOFI_MODE=live`, привязку `KOFI_DB` → `artify-kofi-receipts` и наличие Secrets `KOFI_VERIFICATION_TOKEN`, `GA4_API_SECRET`. Источники — Ko-fi Webhooks и GA4 → «Потоки данных» → Artify Studio → «Секретный ключ API для Measurement Protocol». Значения секретов, тело заказа и данные покупателей не копируй в отчёты, Git, логи или чат. После изменения настроек проверь успешный новый деплой в [Deployments](https://dash.cloudflare.com/592a4873086075a3a248fff434522f43/pages/view/artifystudio).
3. В [D1 → Console](https://dash.cloudflare.com/592a4873086075a3a248fff434522f43/workers/d1/databases/0eb29bfb-ee75-48e8-8779-ba86d0f2f5f0/console) выполни запрос ниже. Это сводка последних статусов доставки по ключам за 7 суток UTC. В D1 нет сумм, позиций заказа и истории всех попыток.

```sql
SELECT substr(id, 1, instr(id, ':') - 1) AS mode, state,
       COUNT(*) AS receipts, datetime(MAX(updated), 'unixepoch') AS last_utc
FROM kofi_receipts
WHERE updated >= unixepoch() - 7 * 86400
GROUP BY mode, state
ORDER BY last_utc DESC;
```

4. Для конкретного платежа сопоставь `kofi_transaction_id` (запасной вариант — `message_id`) с `transaction_id = kofi-<id>` в GA4 и ключом `live:kofi-<id>` в D1. В режиме `live` статус `sent` означает ответ HTTP 2xx от Google. Подтверди появление события и выручки в GA4 отдельно. Для одной известной позиции передаётся `product_slug`, цена за единицу вычисляется из общей суммы и количества. В заказе с несколькими позициями проверяй массив `items` по `itemId`. Не приписывай всю сумму каждой позиции.
5. Отдельный `client_id` формируется из ID транзакции. Вебхук охватывает весь магазин, поэтому нельзя установить, какой клик привёл к покупке. Бесплатные скачивания, тип лицензии и возвраты этот обработчик не отслеживает. Не определяй лицензию по цене.

### Диагностика и безопасная проверка

- Начни с `node --test tests/kofi-webhook.test.js` ([тесты](tests/kofi-webhook.test.js) используют SQLite в памяти и подменяют Google). `npm run build` проверяет витрину. Компиляцию Functions отдельно проверяй в журнале Pages. GET на адрес вебхука даёт 405, POST формы без верного токена — 403 при настроенном секрете. Для 400, 413 и 415 проверь структуру, размер и тип запроса.
- При 503 проверь Secrets, режим, D1 и журнал деплоя. `pending` означает обработку, повтор может занять запись через 30 секунд. `network_error`, `timeout` и `http_…` относятся к запросу Google, `invalid_response` или код с путём поля — к проверке ответа, `storage_error` — к записи результата. Ko-fi повторяет доставку при отсутствии 200. Не удаляй записи `sent` для повторной отправки.
- **Не нажимай Send shop order test при live** — демонстрационный заказ может попасть в выручку. Для интеграционного теста используй отдельное тестовое окружение с `KOFI_MODE=test`. В этом режиме все заказы идут только в валидатор Google `/debug/mp/collect`, реальные продажи за это время не попадут в GA4 автоматически. Проверь `test:…` → `sent` в D1 и отсутствие тестовой покупки в GA4. После проверки сверь рабочий URL Ko-fi, режим `live` и активный деплой. В рабочем режиме используй для сверки только настоящие платежи.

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
