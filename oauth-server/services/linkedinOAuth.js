
const AUTH_URL =
    "https://www.linkedin.com/oauth/v2/authorization";

const TOKEN_URL =
    "https://www.linkedin.com/oauth/v2/accessToken";

export function generateAuthorizationUrl(state) {

    const url = new URL(AUTH_URL);

    url.searchParams.set("response_type", "code");

    url.searchParams.set(
        "client_id",
        process.env.LINKEDIN_CLIENT_ID
    );

    url.searchParams.set(
        "redirect_uri",
        process.env.LINKEDIN_REDIRECT_URI
    );

    url.searchParams.set("state", state);

    url.searchParams.set(
        "scope",
        "w_member_social"
    );

    return url.toString();
}

export async function exchangeCodeForToken(code) {

    const response = await fetch(TOKEN_URL, {

        method: "POST",

        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },

        body: new URLSearchParams({

            grant_type: "authorization_code",

            code,

            client_id: process.env.LINKEDIN_CLIENT_ID,

            client_secret: process.env.LINKEDIN_CLIENT_SECRET,

            redirect_uri: process.env.LINKEDIN_REDIRECT_URI

        })

    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error_description ||
            data.error ||
            "Could not exchange authorization code."
        );
    }

    return data;
}
