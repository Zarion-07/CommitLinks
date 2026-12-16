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

export async function getPostAndConfirmation() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    const ask = (question) => {
        return new Promise((resolve) => {
            rl.question(question, resolve);
        });
    };

    try {
        console.log("\nWrite your LinkedIn post.");
        console.log("Type a single '.' on a new line to finish.\n");

        const lines = [];

        while (true) {
            const line = await ask("> ");

            if (line.trim() === ".") {
                break;
            }

            lines.push(line);
        }

        const body = lines.join("\n").trim();

        if (!body) {
            console.log("Post cannot be empty.");
            return null;
        }

        console.log("\n========== POST PREVIEW ==========\n");
        console.log(body);
        console.log("\n==================================\n");

        const answer = await ask("Publish this post? (y/n): ");

        const confirmed = ["y", "yes"].includes(
            answer.trim().toLowerCase()
        );

        return {
            body,
            confirmed
        };

    } finally {
        rl.close();
    }
}
