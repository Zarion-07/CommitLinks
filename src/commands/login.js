import { loginWithLinkedIn } from "../auth/linkedinAuth.js";
import { saveSession } from "../utils/authConfig.js";
export async function login() {

    try {

        const sessionId = await loginWithLinkedIn();
        await saveSession(sessionId);
        console.log("Access token received.");
        console.log("Expires at:", new Date(sessionId.expiresAt));


    }
    catch (error) {
        console.error("LinkedIn login failed:", error.message);
        process.exitCode = 1;
    }
}