const LINKEDIN_USERINFO_URL =
    "https://api.linkedin.com/v2/userinfo";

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
        "openid profile w_member_social"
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

export async function getLinkedInMember(accessToken) {
    const response = await fetch(LINKEDIN_USERINFO_URL, {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Could not retrieve LinkedIn profile."
        );
    }

    if (!data.sub) {
        throw new Error("LinkedIn member ID was not returned.");
    }

    return {
        id: data.sub,
        name: data.name
    };
}