type Handler = (req: Request) => Response | Promise<Response>;

// Logs "method: X path: /y status: N" for every response from a route handler.
// Skipped outside production because `next dev` already logs every request.
export function withLogging(handler: Handler): (req: Request) => Promise<Response> {
    return async (req) => {
        if (process.env.NODE_ENV !== "production") return handler(req);

        const path = new URL(req.url).pathname;
        try {
            const res = await handler(req);
            console.log(`method: ${req.method} path: ${path} status: ${res.status}`);
            return res;
        } catch (e) {
            console.log(`method: ${req.method} path: ${path} status: 500`);
            throw e;
        }
    };
}
