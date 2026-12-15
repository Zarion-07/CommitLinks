
import { getSession } from "../utils/authConfig.js";
import { getPostBody } from "../utils/prompt.js";

const BACKEND_URL = "https://halt-undone-helium.ngrok-free.dev";

export async function publish() {
    try {
        
        const sessionId = await getSession();

        if (!sessionId) {
            throw new Error(
                "No LinkedIn account connected. Run commitlinks login first."
            );
        }

        const commentary = await getPostBody();

        if (!commentary) {
            console.log("Publishing cancelled: empty post.");
            return;
        }

        console.log("\n========== POST PREVIEW ==========\n");
        console.log(commentary);
        console.log("\n==================================\n");

        const answer = await new Promise((resolve) => {
            process.stdout.write("Publish this post? (y/n): ");

            process.stdin.setEncoding("utf8");
            process.stdin.once("data", (input) => {
                resolve(input.trim().toLowerCase());
            });
        });

        if (answer !== "y" && answer !== "yes") {
            console.log("Publishing cancelled.");
            return;
        }

        console.log("\nPublishing to LinkedIn...");

        const response = await fetch(`${BACKEND_URL}/posts`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${sessionId}`
            },
            body: JSON.stringify({ commentary })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Could not publish LinkedIn post."
            );
        }

        console.log("\nSuccessfully published to LinkedIn!");

        if (data.postId) {
            console.log("Post ID:", data.postId);
        }

    } catch (error) {
        console.error("\nPublishing failed:", error.message);
        process.exitCode = 1;
    }
}
