
import http from "node:http";

export function startCallbackServer(timeoutMs = 5 * 60 * 1000) {

    let resolveCallback;
    let rejectCallback;
    let timeout;

    let settled = false;

    const callbackPromise = new Promise((resolve, reject) => {
        resolveCallback = resolve;
        rejectCallback = reject;
    });

    const server = http.createServer((req, res) => {

        const requestUrl = new URL(
            req.url,
            "http://127.0.0.1"
        );

        if (requestUrl.pathname !== "/callback") {
            res.writeHead(404);
            res.end("Not found");
            return;
        }

        if (settled) {
            res.writeHead(400);
            res.end("Authorization request already completed.");
            return;
        }

        const code = requestUrl.searchParams.get("code");
        const state = requestUrl.searchParams.get("state");
        const error = requestUrl.searchParams.get("error");

        const description =
            requestUrl.searchParams.get("error_description");

        if (error) {
            res.writeHead(400, {
                "Content-Type": "text/html"
            });

            res.end("<h2>LinkedIn authorization failed. You may close this tab.</h2>");

            settled = true;
            clearTimeout(timeout);

            rejectCallback(
                new Error(description || error)
            );

            return;
        }

        if (!code || !state) {
            res.writeHead(400);
            res.end("Missing authorization code or state.");

            return;
        }

        res.writeHead(200, {
            "Content-Type": "text/html"
        });

        res.end(`
            <h2>CommitLinks authentication successful!</h2>
            <p>You can return to your terminal.</p>
        `);

        settled = true;
        clearTimeout(timeout);

        resolveCallback({ code, state });

    });

    function close() {
        clearTimeout(timeout);

        if (server.listening) {
            server.close();
        }
    }

    const ready = new Promise((resolve, reject) => {

        server.once("error", reject);

        server.listen(0, "127.0.0.1", () => {

            const address = server.address();

            const redirectUri =
                `http://127.0.0.1:${address.port}/callback`;

            resolve(redirectUri);
        });
    });

    return {
        ready,
        callback: callbackPromise,
        close
    };
}
