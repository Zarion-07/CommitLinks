import dotenv from "dotenv"
dotenv.config()
const POSTS_URL = "https://api.linkedin.com/rest/posts";

const LINKEDIN_VERSION = process.env.LINKEDIN_VERSION;

export async function createLinkedInPost(
    accessToken,
    memberId,
    commentary
) {
    if (!accessToken || !memberId) {
        throw new Error("LinkedIn account is not authenticated.");
    }

    if (!commentary || !commentary.trim()) {
        throw new Error("Post content cannot be empty.");
    }

    if (!LINKEDIN_VERSION) {
        throw new Error("LINKEDIN_VERSION is not configured.");
    }
    console.log(LINKEDIN_VERSION)
    const post = {
        author: `urn:li:person:${memberId}`,
        commentary: commentary.trim(),
        visibility: "PUBLIC",
        distribution: {
            feedDistribution: "MAIN_FEED",
            targetEntities: [],
            thirdPartyDistributionChannels: []
        },
        lifecycleState: "PUBLISHED",
        isReshareDisabledByAuthor: false
    };

    const response = await fetch(POSTS_URL, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            "Linkedin-Version": LINKEDIN_VERSION,
            "X-Restli-Protocol-Version": "2.0.0"
        },
        body: JSON.stringify(post)
    });

    const responseText = await response.text();

    if (!response.ok) {
        console.error("LinkedIn API error:", response.status, responseText);

        throw new Error(
            `LinkedIn rejected the post (HTTP ${response.status}).`
        );
    }

    return {
        postId: response.headers.get("x-restli-id")
    };
}
