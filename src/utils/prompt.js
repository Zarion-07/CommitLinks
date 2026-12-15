
import readline from "node:readline";

export async function getPostBody() {
    if (!process.stdin.isTTY) {
        throw new Error("Post publishing requires an interactive terminal.");
    }

    console.log("\nWrite your LinkedIn post.");
    console.log("Enter your post below. Type a single '.' on a new line to finish.\n");

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        terminal: true
    });

    const lines = [];

    try {
        for await (const line of rl) {
            if (line === ".") {
                break;
            }

            lines.push(line);
        }
    } finally {
        rl.close();
    }

    const body = lines.join("\n").trim();

    if (!body) {
        return null;
    }

    return body;
}
