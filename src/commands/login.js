import { loginWithLinkedIn } from "../auth/linkedinAuth.js";

export async function login() {

    try {

        const credentials = await loginWithLinkedIn();

        console.log("Access token received.");
        console.log("Expires at:", new Date(credentials.expiresAt));


    }
    catch (error) {
        console.error("LinkedIn login failed:", error.message);
        process.exitCode = 1;
    }
}