
import express from "express";
import { randomBytes, timingSafeEqual } from "node:crypto";

import {
    generateAuthorizationUrl,
    exchangeCodeForToken,
    getLinkedInMember
} from "../services/linkedinOAuth.js";

const router = express.Router();

export const sessions = new Map();

router.post("/start", (req, res) => {

    const sessionId = randomBytes(32).toString("hex");
    const state = randomBytes(32).toString("hex");

    sessions.set(sessionId, {
        state,
        status: "pending",
        token: null,
        memberId: null,
        sessionExpiresAt: Date.now() + 5 * 60 * 1000,
        tokenExpiresAt: null
    });

    const authorizationUrl =
        generateAuthorizationUrl(state);

    res.json({
        sessionId,
        authorizationUrl
    });

});


router.get("/callback", async (req, res) => {

    console.log("========== LINKEDIN CALLBACK RECEIVED ==========");

    const { code, state, error, error_description } = req.query;

    console.log("Code received:", !!code);
    console.log("State received:", !!state);
    console.log("OAuth error:", error || "None");

    if (typeof state !== "string") {
        return res.status(400).send("Missing OAuth state.");
    }

    const session = [...sessions.values()].find(
        item => item.state === state
    );

    if (!session || session.sessionExpiresAt < Date.now()) {
        return res.status(400).send(
            "Invalid or expired OAuth session."
        );
    }

    const expected = Buffer.from(session.state);
    const received = Buffer.from(state);

    if (
        expected.length !== received.length ||
        !timingSafeEqual(expected, received)
    ) {
        session.status = "failed";

        return res.status(401).send("Invalid OAuth state.");
    }

    if (error) {
        session.status = "failed";

        console.error(
            "LinkedIn authorization denied:",
            error,
            error_description || ""
        );

        return res.status(400).send(
            "LinkedIn authorization was denied."
        );
    }

    if (typeof code !== "string") {
        session.status = "failed";

        return res.status(400).send(
            "Authorization code missing."
        );
    }

    try {

        const tokenData = await exchangeCodeForToken(code);

        const member = await getLinkedInMember(
            tokenData.access_token
        );

        session.token = tokenData.access_token;
        session.memberId = member.id;
        session.memberName = member.name;

        session.tokenExpiresAt =
            Date.now() + tokenData.expires_in * 1000;

        session.status = "authenticated";

        console.log("LinkedIn authentication successful.");

        return res.send(`
            <h2>CommitLinks connected successfully!</h2>
            <p>You can return to your terminal.</p>
        `);

    } catch (err) {

        session.status = "failed";

        console.error(
            "LinkedIn callback failed:",
            err.message
        );

        return res.status(500).send(
            "Could not complete LinkedIn authentication."
        );
    }
});

router.get("/status/:sessionId", (req, res) => {

    const session = sessions.get(req.params.sessionId);

    if (!session) {
        return res.status(404).json({
            message: "Session not found."
        });
    }

    if (
        session.status === "pending" &&
        Date.now() > session.sessionExpiresAt
    ) {
        session.status = "failed";
    }

    res.json({
        status: session.status
    });
});
export default router;
