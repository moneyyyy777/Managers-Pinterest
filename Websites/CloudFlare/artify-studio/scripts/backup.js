// scripts/backup.js
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const PROJECT_ROOT = process.cwd();
const BACKUPS_DIR = path.join(PROJECT_ROOT, 'backups');

// Создаем папку backups, если её еще нет
if (!fs.existsSync(BACKUPS_DIR)) {
    fs.mkdirSync(BACKUPS_DIR, { recursive: true });
}

// Формируем имя файла с датой и временем: backup-artify-2025-07-25_14-30.zip
const now = new Date();
const dateStr = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
const backupName = `backup-artify-${dateStr}.zip`;
const backupPath = path.join(BACKUPS_DIR, backupName);

console.log(`\n📦 Создаю легкий ZIP-бэкап проекта...`);

try {
    const exclusions = [
        "node_modules/*", ".astro/*", ".cache/*", ".wrangler/*", "backups/*", "dist/*",
        ".git", ".git/*", ".git_subrepo_backup/*", ".env*", "google-key.json", ".DS_Store"
    ];
    execFileSync("zip", ["-qr", backupPath, ".", "-x", ...exclusions,
        ...exclusions.map(pattern => `*/${pattern}`)]);
    execFileSync("zip", ["-T", backupPath]);
    
    const stats = fs.statSync(backupPath);
    const fileSizeInMB = (stats.size / (1024 * 1024)).toFixed(2);

    console.log(`\n✨ БЭКАП УСПЕШНО СОЗДАН!`);
    console.log(`📁 Файл: backups/${backupName}`);
    console.log(`📊 Размер: ${fileSizeInMB} МБ`);
    console.log(`💡 Подсказка: скопируй этот файл на Яндекс.Диск или Google Drive.\n`);
} catch (e) {
    console.error(`❌ Ошибка создания бэкапа:`, e.message);
    process.exitCode = 1;
}
