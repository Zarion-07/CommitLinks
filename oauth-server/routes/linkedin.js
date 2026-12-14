
import express from "express";
import { randomBytes, timingSafeEqual } from "node:crypto";

import {
    generateAuthorizationUrl,
    exchangeCodeForToken,
    getLinkedInMember
} from "../services/linkedinOAuth.js";

const router = express.Router();

const sessions = new Map();

router.post("/start", (req, res) => {

    const sessionId = randomBytes(32).toString("hex");
    const state = randomBytes(32).toString("hex");

    sessions.set(sessionId, {
        state,
        status: "pending",
        token: null,
        expiresAt: Date.now() + 5 * 60 * 1000
    });

    const authorizationUrl =
        generateAuthorizationUrl(state);

    res.json({
        sessionId,
        authorizationUrl
    });

});

router.get("/callback", async (req, res) => {

    const { code, state, error } = req.query;

    if (error) {
        return res.status(400).send(
            "LinkedIn authorization was denied."
        );
    }

    const session = [...sessions.values()].find(
        item => item.state === state
    );

    if (!session || session.expiresAt < Date.now()) {
        return res.status(400).send(
            "Invalid or expired OAuth session."
        );
    }

    const expected = Buffer.from(session.state);
    const received = Buffer.from(String(state));

    if (
        expected.length !== received.length ||
        !timingSafeEqual(expected, received)
    ) {
        return res.status(401).send("Invalid OAuth state.");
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
        
        res.send(`
            <h2>CommitLinks connected successfully!</h2>
            <p>You can return to your terminal.</p>
        `);

    }
    catch (error) {

        session.status = "failed";

        console.error("OAuth exchange failed:", error.message);

        res.status(500).send(
            "Could not complete LinkedIn authentication."
        );

    }

});

router.get("/status/:sessionId", (req, res) => {

    const session = sessions.get(req.params.sessionId);

    if (!session || session.expiresAt < Date.now()) {
        return res.status(404).json({
            message: "Session expired or not found."
        });
    }

    res.json({
        status: session.status
    });

});

export default router;
