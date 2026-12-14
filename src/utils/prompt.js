import prompts from "prompts";

export async function getPostBody(commitMessage) {

    const response = await prompts([
        {
            type: "text",
            name: "body",
            message: `Write your LinkedIn post for: ${commitMessage}`
        }
    ]);

    return response.body?.trim() || null;
}