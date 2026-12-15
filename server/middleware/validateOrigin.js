// Extra CSRF protection for requests that change data.
// Browsers always send the Origin header on POST requests, so we reject
// any origin that is not the frontend. Tools like curl may omit the header;
// those requests are allowed because they are not browser-driven.
export function validateOrigin(req, res, next) {
  const isStateChanging = ["POST", "PUT", "PATCH", "DELETE"].includes(req.method);

  if (!isStateChanging) {
    return next();
  }

  const origin = req.headers.origin;
  const allowedOrigin = process.env.CLIENT_URL || "http://localhost:3000";

  if (origin && origin !== allowedOrigin) {
    return res.status(403).json({ error: "Request blocked: unexpected origin." });
  }

  next();
}
