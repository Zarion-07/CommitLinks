
import open from "open";

const BACKEND_URL = "https://halt-undone-helium.ngrok-free.dev";

export async function loginWithLinkedIn() {

    const startResponse = await fetch(
        `${BACKEND_URL}/auth/linkedin/start`,
        {
            method: "POST"
        }
    );

    if (!startResponse.ok) {
        throw new Error("Could not start LinkedIn authentication.");
    }

    const { sessionId, authorizationUrl } =
        await startResponse.json();

    console.log("Opening LinkedIn authentication...");

    await open(authorizationUrl);

    console.log("Waiting for authorization...");

    const timeout = Date.now() + 5 * 60 * 1000;

    while (Date.now() < timeout) {

        await new Promise(resolve =>
            setTimeout(resolve, 2000)
        );

        const response = await fetch(
            `${BACKEND_URL}/auth/linkedin/status/${sessionId}`
        );

        if (!response.ok) {
            throw new Error("Authentication session expired.");
        }

        const data = await response.json();

        if (data.status === "authenticated") {
            console.log("LinkedIn connected successfully!");
            return;
        }

        if (data.status === "failed") {
            throw new Error("LinkedIn authentication failed.");
        }
    }

    throw new Error("Authentication timed out.");
}
