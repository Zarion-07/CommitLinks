
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const CONFIG_DIR = path.join(os.homedir(), ".commitlinks");
const CONFIG_FILE = path.join(CONFIG_DIR, "auth.json");

export async function saveSession(sessionId) {
    if (!sessionId || typeof sessionId !== "string") {
        throw new Error("Invalid session ID.");
    }

    await fs.mkdir(CONFIG_DIR, {
        recursive: true,
        mode: 0o700
    });

    await fs.writeFile(
        CONFIG_FILE,
        JSON.stringify({ sessionId }, null, 2),
        { mode: 0o600 }
    );

    await fs.chmod(CONFIG_FILE, 0o600);
}

export async function getSession() {
    try {
        const content = await fs.readFile(CONFIG_FILE, "utf8");

        const config = JSON.parse(content);

        if (!config.sessionId || typeof config.sessionId !== "string") {
            return null;
        }

        return config.sessionId;

    } catch (error) {
        if (error.code === "ENOENT") {
            return null;
        }

        if (error instanceof SyntaxError) {
            throw new Error("Authentication configuration is corrupted. Please login again.");
        }

        throw error;
    }
}

export async function clearSession() {
    try {
        await fs.unlink(CONFIG_FILE);
    } catch (error) {
        if (error.code !== "ENOENT") {
            throw error;
        }
    }
}
