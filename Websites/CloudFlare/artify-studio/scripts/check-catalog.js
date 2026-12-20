// Read-only check. Never call the admin API here, as it reconciles data on read.
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';

const files = readdirSync('content', { recursive: true }).map(name => join('content', name));
const products = new Set(files.filter(file => basename(dirname(file)) === 'products' && file.endsWith('.json')));
const collections = new Map();
const exclusions = new Map();
const errors = [];
let checked = 0;

function read(file) {
    const text = readFileSync(file, 'utf8');
    if (/^(?:<<<<<<< |=======$|>>>>>>> )/m.test(text)) throw new Error('незавершённое слияние Git');
    return file.endsWith('.json') ? JSON.parse(text) : text;
}

for (const file of files) {
    if (!/\.(json|txt)$/.test(file)) continue;
    try {
        const data = read(file);
        if (basename(file) === 'collection.json') collections.set(file, data?.items);
        if (basename(file) === 'delete_links.txt') {
            const slugs = [...data.matchAll(/https?:\/\/(?:www\.)?creativefabrica\.com\/product\/([^/?#\s]+)/gi)];
            exclusions.set(dirname(file), new Set(slugs.map(match => match[1])));
        }
        if (products.has(file) && data.slug !== basename(file, '.json')) {
            errors.push(`${file} — slug не совпадает с именем файла`);
        }
        if (basename(file) === 'links.txt' && /https?:\/\/.*https?:\/\//i.test(data)) {
            errors.push(`${file} — проверь склеенные URL`);
        }
    } catch (error) {
        errors.push(`${file} — ${error.message}`);
    }
}

for (const [file, items] of collections) {
    if (!Array.isArray(items)) {
        errors.push(`${file} — отсутствует массив items`);
        continue;
    }
    const excluded = exclusions.get(dirname(file));
    const overlap = excluded ? items.filter(slug => excluded.has(slug)) : [];
    if (overlap.length) {
        console.warn(`${file} — активные товары в delete_links.txt (${overlap.length}) — ${overlap.join(', ')}`);
    }
    for (const slug of items) {
        const product = join(dirname(file), 'products', `${slug}.json`);
        if (!products.delete(product)) errors.push(`${file} — отсутствует файл или повторяется slug ${slug}`);
        else checked++;
    }
}
for (const file of products) errors.push(`${file} — нет в списке подборки, сверь с корзиной и источниками`);
if (!collections.size) errors.push('Подборки не найдены');
console.log(`Подборок — ${collections.size}, товаров — ${checked}, ошибок — ${errors.length}`);
if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
}
