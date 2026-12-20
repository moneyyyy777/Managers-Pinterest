#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const workspaceRoot = path.resolve(__dirname, "../../../../../");
const launcherPath = path.join(workspaceRoot, "start_all_background.sh");

function writeMessage(message) {
    const payload = Buffer.from(JSON.stringify(message), "utf8");
    const header = Buffer.alloc(4);
    header.writeUInt32LE(payload.length, 0);
    process.stdout.write(Buffer.concat([header, payload]));
}

function startAllServices() {
    // Keep service processes outside Chrome's native-host process group.
    const result = spawnSync("/bin/bash", [launcherPath], {
        cwd: workspaceRoot,
        detached: true,
        timeout: 8000,
        encoding: "utf8"
    });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(result.stderr.trim() || "Ошибка запуска сервисов");
}

let input = Buffer.alloc(0);

process.stdin.on("data", (chunk) => {
    input = Buffer.concat([input, chunk]);

    while (input.length >= 4) {
        const messageLength = input.readUInt32LE(0);
        if (messageLength > 4096) {
            writeMessage({ success: false, error: "Слишком длинное сообщение" });
            process.stdin.destroy();
            return;
        }
        if (input.length < messageLength + 4) return;

        const rawMessage = input.subarray(4, messageLength + 4).toString("utf8");
        input = input.subarray(messageLength + 4);

        let message;
        try {
            message = JSON.parse(rawMessage);
        } catch {
            writeMessage({ success: false, error: "Некорректное сообщение от расширения" });
            continue;
        }

        if (message?.action === "ping") {
            writeMessage({ success: true, launcher: "artify", platform: process.platform });
            continue;
        }

        if (message?.action === "start_all") {
            try {
                startAllServices();
                writeMessage({ success: true });
            } catch (error) {
                writeMessage({ success: false, error: error?.message || "Не удалось запустить сервисы" });
            }
            continue;
        }

        writeMessage({ success: false, error: "Неизвестное действие launcher" });
    }
});

process.stdin.on("error", () => process.exit(1));
