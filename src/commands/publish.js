import { getSession } from "../utils/authConfig.js";
import { getPostAndConfirmation, getPostBody } from "../utils/prompt.js";

const BACKEND_URL = "https://halt-undone-helium.ngrok-free.dev";

export async function publish() {
    try {
        // Retrieve saved authentication session.
        const sessionId = await getSession();

        if (!sessionId) {
            throw new Error(
                "No LinkedIn account connected. Run commitlinks login first."
            );
        }

        // Collect post and confirmation.
        const result = await getPostAndConfirmation();

        if (!result) {
            console.log("Publishing cancelled: empty post.");
            return;
        }


        console.log("\nPublishing to LinkedIn...");

        const response = await fetch(`${BACKEND_URL}/posts`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${sessionId}`
            },
            body: JSON.stringify({
                commentary: result.body
            })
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