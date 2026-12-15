
import express from "express";
import { sessions } from "./linkedin.js";
import { createLinkedInPost } from "../services/linkedinPosts.js";

const router = express.Router();

router.post("/", async (req, res) => {
    try {
        // The CLI sends its saved session ID as a bearer credential.
        const sessionId = req.headers.authorization
            ?.replace(/^Bearer\s+/i, "");

        if (!sessionId) {
            return res.status(401).json({
                message: "Authentication required."
            });
        }

        const session = sessions.get(sessionId);

        if (!session || session.status !== "authenticated") {
            return res.status(401).json({
                message: "LinkedIn account is not connected. Run commitlinks login."
            });
        }

        if (
            !session.token ||
            !session.memberId ||
            !session.tokenExpiresAt ||
            Date.now() >= session.tokenExpiresAt
        ) {
            return res.status(401).json({
                message: "LinkedIn access token expired. Please login again."
            });
        }

        const { commentary } = req.body;

        if (
            typeof commentary !== "string" ||
            !commentary.trim()
        ) {
            return res.status(400).json({
                message: "Post content cannot be empty."
            });
        }

        const result = await createLinkedInPost(
            session.token,
            session.memberId,
            commentary
        );

        return res.status(201).json({
            success: true,
            message: "LinkedIn post published successfully!",
            postId: result.postId
        });

    } catch (error) {
        console.error("Post publishing error:", error.message);

        return res.status(500).json({
            message: error.message || "Could not publish post."
        });
    }
});

export default router;
