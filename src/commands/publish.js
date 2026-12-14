import { getPostBody } from "../utils/prompt.js";

import { execFileSync } from "node:child_process";

export async function publish() {

    try {

        const commitMessage = execFileSync(
            "git",
            ["log", "-1", "--pretty=%s"],
            { encoding: "utf8" }
        ).trim();

        const postBody = await getPostBody(commitMessage);

        if (!postBody) {
            console.log("Publishing skipped.");
            return;
        }

        console.log("\nYour LinkedIn post:");
        console.log("--------------------");
        console.log(postBody);
        console.log("--------------------");

        console.log("Post ready! LinkedIn integration coming next.");

    }
    catch (error) {
        console.error("Publishing failed:", error.message);
    }
}