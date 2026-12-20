---
version: "alpha"
name: Artify Studio
description: Светлая витрина подборок для дизайнеров. Иллюстрации и шрифты товаров задают цвет страницы.
colors:
  canvas: "#FFF9F1"
  surface: "#FFFFFF"
  ink: "#281B2D"
  muted: "#625468"
  line: "#E6DBE7"
  lavender: "#E9DDF8"
  accent: "#FFD447"
  primary: "#6634B8"
  hover-line: "#BD9EDB"
  download: "#2DDD12"
  download-hover: "#3CEC21"
  black: "#000000"
  offer-orange: "#EC5812"
  offer-hover: "#F7651B"
  offer-wall: "#BD432D"
  offer-title: "#CE4400"
  offer-emphasis: "#B63800"
  offer-copy: "#554160"
typography:
  h1-mobile:
    fontFamily: Fredoka
    fontSize: 2rem
    fontWeight: 600
    lineHeight: 1.05
  h1-max:
    fontFamily: Fredoka
    fontSize: 3.5rem
    fontWeight: 600
    lineHeight: 1.05
  intro:
    fontFamily: Manrope
    fontSize: 0.9375rem
    fontWeight: 400
  collection-title:
    fontFamily: Manrope
    fontSize: 1.25rem
    fontWeight: 700
  product-title:
    fontFamily: Manrope
    fontSize: 1rem
    fontWeight: 700
    lineHeight: 1.375
  product-description:
    fontFamily: Manrope
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.625
  download:
    fontFamily: Manrope
    fontSize: 0.875rem
    fontWeight: 700
    letterSpacing: 0.045em
  offer-action:
    fontFamily: Manrope
    fontSize: 1rem
    fontWeight: 800
rounded:
  action: 0.75rem
  card: 1.25rem
  offer: 1.5rem
  dialog: 2rem
  pill: 999px
spacing:
  xs: 0.25rem
  sm: 0.5rem
  button-y: 0.75rem
  card-y: 0.875rem
  gutter: 1rem
  grid: 1.5rem
  grid-wide: 2rem
components:
  page:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
  intro:
    textColor: "{colors.muted}"
    typography: "{typography.intro}"
  collection-link:
    textColor: "{colors.primary}"
  card-outline-hover:
    backgroundColor: "{colors.hover-line}"
    width: 1px
  card-outline:
    backgroundColor: "{colors.line}"
    width: 1px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
  filter-active:
    backgroundColor: "{colors.lavender}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
  download:
    backgroundColor: "{colors.download}"
    textColor: "{colors.black}"
    typography: "{typography.download}"
    rounded: "{rounded.action}"
  offer-action:
    backgroundColor: "{colors.offer-orange}"
    textColor: "{colors.ink}"
    typography: "{typography.offer-action}"
    rounded: "{rounded.pill}"
  download-hover:
    backgroundColor: "{colors.download-hover}"
    textColor: "{colors.black}"
  offer-action-hover:
    backgroundColor: "{colors.offer-hover}"
    textColor: "{colors.ink}"
  offer-art:
    backgroundColor: "{colors.offer-wall}"
  offer-copy:
    backgroundColor: "{colors.lavender}"
    textColor: "{colors.offer-copy}"
  offer-title-accent:
    textColor: "{colors.offer-title}"
  offer-description-accent:
    textColor: "{colors.offer-emphasis}"
  search-more:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
---

# Artify Studio

## Overview

Посетитель приходит выбрать шрифт, иллюстрацию или кисть. Первый экран помогает сразу увидеть работы. Под закреплённой лентой категорий идут короткий заголовок, пояснение и сетка. Внутри подборки перед товарами появляются поиск и фильтры. У карточек спокойное белое поле, у бренда — округлые буквы, объёмные иконки и белая звезда в рыжих ботинках.

Область документа — публичная витрина. Эталон главной проверен по полноэкранному снимку и данным Firecrawl. Размеры взяты из CSS и локальной сборки в Chrome при ширине 390, 768 и 1440 px. Рабочие примеры — [главная](https://artifystudio.cv/), [Fonts](https://artifystudio.cv/fonts/), [Luxury Fonts](https://artifystudio.cv/fonts/luxury-fonts/), [Watercolor Cliparts](https://artifystudio.cv/cliparts/watercolor/).

[BaseLayout.astro](src/layouts/BaseLayout.astro) устанавливает `html.catalog-light` и подключает [global.css](src/styles/global.css), затем [catalog-light.css](src/styles/catalog-light.css). Начинай с вычисленных стилей в браузере. В шаблонах встречаются тёмные классы Tailwind, которые светлая тема переопределяет. В YAML основной цвет ссылок `primary` соответствует `--catalog-focus`. Сборка читает значения из CSS. Формат — [спецификация DESIGN.md](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md).

## Colors

| Роль | Где применять |
| --- | --- |
| `--catalog-canvas` · `#FFF9F1` | Тёплая основа страницы, шапки и подвала. Такой же фон появляется при наведении на текстовую часть товара. |
| `--catalog-surface` · `#FFFFFF` | Карточки, поиск, обычные кнопки категорий и фильтров. |
| `--catalog-ink` · `#281B2D` | Заголовки, названия, выбранные пункты и текст на оранжевой кнопке. |
| `--catalog-muted` · `#625468` | Описания, счётчики и второстепенная информация. |
| `--catalog-line` · `#E6DBE7` | Контуры и разделители. При наведении рамка карточки становится `#BD9EDB`. |
| `--catalog-lavender` · `#E9DDF8` | Выбор категории и фильтра, More options, подложка изображений и блока дополнительного поиска. |
| `--catalog-focus` · `#6634B8` | Explore Section, видимый фокус и текстовая ссылка Telegram. |
| `--catalog-accent` · `#FFD447` | Дополнительное действие Search More. |

Зелёный выделяет действие с товаром, оранжевый — предложение услуги. Цвета этих кнопок живут в разных компонентах. Для изменения одной кнопки редактируй её обычное и hover-состояния в соответствующем исходнике.

## Typography

- **Fredoka 600** — H1 и заголовки Fiverr. Для H1 используй `clamp(2rem, 4.1vw, 3.5rem)`, высоту строки 1.05 и плотный трекинг. В проверенных версиях H1 составляет 32 px при 390 и 768 px, 56 px при 1440 px. Оставляй естественный перенос длинных названий.
- **Manrope 400–800** — навигация, заголовки карточек, описания и действия. Вводный абзац 15 px, отступ сверху 6 px. Название подборки 20/700, описание 14 px до двух строк. Название товара 16/700, описание 12 px до трёх строк. Названия категорий в ленте 12/700, с 640 px — 14/700.
- Оба шрифта загружаются локально из [public/fonts](public/fonts) с `font-display: swap`. Храни WOFF2 вместе с лицензиями OFL. Файлы рассчитаны на латиницу, для других символов используется системная подстановка.

## Layout

Основной контейнер центрирован, с ограничением `max-w-7xl` (1280 px) и полями 16 px. Учитывай промежуточные ограничения ширины класса `container`. При 1440 px рабочая ширина сетки равна 1248 px. Вводный блок прижат влево, ограничен 48rem. Его верхний отступ задаёт секция через `clamp(1rem, 2.5vw, 2rem)`.

| Страница | До 640 px | 640–767 | 768–1023 | От 1024 | Промежуток |
| --- | ---: | ---: | ---: | ---: | --- |
| Главная, категории | 1 | 1 | 3 | 3 | `clamp(0.875rem, 2vw, 1.5rem)` |
| Раздел, подборки | 1 | 2 | 2 | 3 | Такой же |
| Подборка, товары | 1 | 1 | 2 | 3 | 24 px, с 640 px — 32 px |

При 390 px ширина карточки равна 358 px. При 768 px на главной помещаются три карточки по 235 px, в разделе две по 360 px, в подборке две по 352 px. Сохраняй эти различия при изменении общих классов.

Шаблоны — [главная](src/pages/index.astro), [категория](src/pages/%5Bcategory%5D/index.astro), [подборка](src/pages/%5Bcategory%5D/%5Bcollection%5D.astro). В большой подборке от 200 товаров браузер может пропускать отрисовку удалённых карточек начиная с седьмого дочернего элемента сетки. Расчётная высота — 29rem, с 768 px — 24rem. При изменении объёма текста проверяй скачки прокрутки.

## Elevation & Depth

Обычную карточку отделяет от фона рамка 1 px. В YAML цвет самой линии вынесен в `card-outline` и `card-outline-hover`. В CSS это `border-color` карточки. При наведении появляется тень `0 6px 18px #281b2d12`. Обложка подборки увеличивается внутри маски до 1.05 за 500 мс. Сильные тени оставлены для кнопки скачивания, бумажных отпечатков коллажа, объёмных маскотов и модального окна. Лицензия и счётчик фото лежат поверх изображения на чёрной подложке с непрозрачностью 80% и размытием.

## Shapes

Карточки имеют радиус 20 px, зелёная кнопка — 12 px, блок Fiverr — 24 px. Поиск, фильтры, категории и оранжевая кнопка закруглены до капсулы. Фотографии внутри коллажа прямоугольные, со светлой печатной рамкой. У диалога Telegram радиус 32 px, при ширине до 760 px — 1.35rem. Все значения в px предполагают базовый размер 16 px.

## Motion & Micro-interaction

- Стрелки шапки проявляются за 160 мс при наведении или фокусе внутри ленты, только если в соответствующую сторону можно прокрутить. Шаг — 75% видимой ширины. На сенсорном экране доступна нативная прокрутка.
- Блик `.btn-sparkle` проходит за первые 1.5 секунды цикла в 20 секунд, при наведении — за 0.8 секунды. Кнопка увеличивается до 1.02. Сохраняй обрезку блика по радиусу.
- В большом объявлении три искры с циклом 4 секунды работают только на видимом коллаже. При наведении на объявление маскот приподнимается на 4 px и слегка поворачивается. Коллаж увеличивается при наведении на его ссылку. Переход занимает 330 мс.
- Telegram использует отдельные искры у ботинок, мягкое появление окна за 430 мс и затемнение за 260 мс. При `prefers-reduced-motion: reduce` проверяй отключение декоративных эффектов и доступность всех действий. Новые анимации должны учитывать эту настройку.

## Voice & Content Strategy

Тексты витрины на английском. H1 называет раздел понятными словами, например **Watercolor Cliparts**. В одном коротком предложении объясни, для какого проекта пригодится подборка. Избегай служебных slug, повторения названия в каждой строке и длинных рекламных вступлений.

Сохраняй понятные действия в их контексте — **Explore Section** для перехода в каталог, **Free Download** на товаре, **Explore logo design** на услуге, **Join on Telegram** в приглашении. При подключении нового поставщика сверь доступность бесплатного скачивания и лицензию с его условиями. Под партнёрской кнопкой Fiverr оставляй видимую подпись о возможной комиссии.

## Components

### Шапка и подвал

[Header.astro](src/components/Header.astro) закреплён сверху. Чёрный [логотип](public/images/artify-wordmark-dark.webp) идёт первым внутри прокручиваемой ленты. Его ширина 76 px, с 640 px — 84 px. [Wordmark.astro](src/components/Wordmark.astro) выбирает вариант изображения. Иконки [nav](public/images/nav) имеют размер 24 × 24 px, для `cliparts` используется `clipart.webp`. В ленте только иконка и название. Счётчики относятся к карточкам. [Footer.astro](src/components/Footer.astro) повторяет навигацию текстом, показывает год и сведения о партнёрстве.

### Подборка и товар

[CollectionCard.astro](src/components/CollectionCard.astro) — единая внутренняя ссылка. Светлая тема задаёт обложку **16:9** поверх исходного класса 16:10. Далее идут счётчик, название, описание и фиолетовая стрелка. Внутренние поля текста — 14 px по вертикали и 16 px по горизонтали.

[ProductCard.astro](src/components/ProductCard.astro) использует **3:2**, `object-fit: cover`, лицензию сверху слева и индикатор позиции снизу справа при нескольких фото. Стрелки галереи доступны с 768 px при наведении. Отдельная ссылка объединяет текст и зелёную кнопку во всю ширину. Цвет кнопки `#2DDD12`, при наведении `#3CEC21`, надпись чёрная с интервалом `0.045em`. Первые четыре обложки приоритетные. В исходном HTML у товара только одно изображение, галерея создаётся при взаимодействии.

### Поиск и фильтры

Поиск занимает доступную ширину. Оставляй 44 px справа под лупу. Ниже идёт горизонтальная лента с All и фильтрами. До 1280 px рядом стоит More options, с 1280 px доступны стрелки. Проверяй раскрывшийся список, повторное сворачивание и длинные подписи. Внизу сетки расположена карточка Search More с дополнительным поиском у партнёра.

### Fiverr

[FiverrOffer.astro](src/components/FiverrOffer.astro) занимает всю строку. С 640 px колонки относятся как 1.4 к 1. При меньшей ширине текст и действие идут перед коллажем. На лавандовой части заголовок Fredoka 600 с размером `clamp(1.65rem, 3.1vw, 2.85rem)`. Подчёркнутый акцент заголовка — `#CE4400`, выделение в абзаце — `#B63800`. Кнопка высотой от 44 px меняет `#EC5812` на `#F7651B`. Компактная версия содержит заголовок и блок действия.

На терракотовой подложке `#BD432D` стоят 12 изображений в три столбца. Сетка наклонена на −3°, края отпечатков обрезаются намеренно. [Маскот с ноутбуком](public/images/design-offers/luxury-fonts/designer-mascot.webp) находится поверх коллажа с центром 56% по горизонтали, 50% по вертикали и поворотом 14°. Ширина — `clamp(9rem, 21.6vw, 14.4rem)`. Заменяй фото и маскота по отдельности в [конфигурации](src/data/fiverr-offers.json), обновляя размеры файлов. Кнопка, коллаж и маскот — три самостоятельные ссылки с общей целью.

### Telegram

[TelegramPromo.astro](src/components/TelegramPromo.astro) использует [прыгающую звезду](public/images/telegram-mascot.webp) внизу справа. В светлом каталоге ширина — `clamp(5.75rem, 12vw, 8.75rem)`. Приглашение открывается по текстовой кнопке или после трёх подходящих взаимодействий с учётом флагов вкладки. У окна отдельная кнопка закрытия. Лавандово-персиковый фон, жёлтое выделение Designers и тёмная кнопка принадлежат этому окну. Между строками заголовка сохраняй зазор `0.18em`. На узком экране иллюстрация переходит наверх, на низком экране действуют отдельные правила высоты.

## Do's and Don'ts

- Используй исходные [материалы бренда](assets/brand) для экспорта. В витрине выбирай оптимизированные WebP. Сохраняй пропорции логотипа и прозрачность маскотов.
- Проверяй видимый фокус, включая фиолетовый контур 2 px с отступом 2 px. Размещай действия так, чтобы ими можно было пользоваться без наведения. Внутри ссылки не вкладывай другие ссылки или кнопки.
- Проверяй 390, 768 и 1440 px, а для диалога ещё 445 × 607 и низкую альбомную ориентацию. Допускай горизонтальную прокрутку только внутри лент и галерей. Сверяй первый и последний товар, положение маскота у CTA и переносы длинных названий.
- Не размножай тяжёлый коллаж на каждой рекламной позиции. Не подгружай все фото длинной подборки при открытии. При смене темы или размеров синхронизируй YAML и описание с итоговым CSS.
