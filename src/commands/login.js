import { loginWithLinkedIn } from "../auth/linkedinAuth.js";
import { saveSession } from "../utils/authConfig.js";
export async function login() {

    try {

        const sessionId = await loginWithLinkedIn();
        await saveSession(sessionId);
        console.log("Access token received.");
        console.log("Token response fields:", Object.keys(tokenData));
        console.log("Token expiry duration:", tokenData.expires_in);
        console.log("Expires at:", new Date(sessionId.expiresAt));


    }
    catch (error) {
        console.error("LinkedIn login failed:", error.message);
        process.exitCode = 1;
    }
}