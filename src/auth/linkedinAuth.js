
import open from "open";

const BACKEND_URL =
    "https://halt-undone-helium.ngrok-free.dev";

export async function loginWithLinkedIn() {
    // 1. Start authentication
    const startResponse = await fetch(
        `${BACKEND_URL}/auth/linkedin/start`,
        { method: "POST" }
    );

    const startData = await startResponse.json();

    if (!startResponse.ok) {
        throw new Error(
            startData.message || "Could not start authentication."
        );
    }

    const { sessionId, authorizationUrl } = startData;

    if (!sessionId || !authorizationUrl) {
        throw new Error("Invalid authentication response from backend.");
    }

    // 2. Open LinkedIn authorization
    console.log("Opening LinkedIn authentication...");

    await open(authorizationUrl);

    console.log("Waiting for authorization...");
    console.log(authorizationUrl, startData)
    const timeout = Date.now() + 5 * 60 * 1000;
    console.log("Redirect URI:", new URL(authorizationUrl).searchParams.get("redirect_uri"));
    console.log("Requested scopes:", new URL(authorizationUrl).searchParams.get("scope"));
    while (Date.now() < timeout) {
        
        await new Promise(resolve =>
            setTimeout(resolve, 2000)
        );

        const response = await fetch(
            `${BACKEND_URL}/auth/linkedin/status/${sessionId}`
        );
        
        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Authentication session expired."
            );
        }
        console.log("Authentication status:", data.status);
        if (data.status === "authenticated") {
            console.log("LinkedIn connected successfully!");
            return sessionId;
        }

        if (data.status === "failed") {
            throw new Error("LinkedIn authentication failed.");
        }
    }

    throw new Error("Authentication timed out.");
}
