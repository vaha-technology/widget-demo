// Production server for the built app (dist/), used by `npm start` on Heroku.
// HTTP Basic Auth is enabled when BASIC_AUTH_USER and BASIC_AUTH_PASSWORD are set.
import { createServer } from "node:http";
import { timingSafeEqual } from "node:crypto";
import serveHandler from "serve-handler";

const PORT = Number(process.env.PORT) || 3000;
const USER = process.env.BASIC_AUTH_USER;
const PASSWORD = process.env.BASIC_AUTH_PASSWORD;
const authEnabled = Boolean(USER && PASSWORD);

const safeEqual = (a, b) => {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
};

const isAuthorized = (header = "") => {
  const [scheme, encoded] = header.split(" ");
  if (scheme !== "Basic" || !encoded) return false;
  const decoded = Buffer.from(encoded, "base64").toString();
  const sep = decoded.indexOf(":");
  if (sep === -1) return false;
  // Evaluate both so the response time doesn't reveal which one was wrong.
  const userOk = safeEqual(decoded.slice(0, sep), USER);
  const passOk = safeEqual(decoded.slice(sep + 1), PASSWORD);
  return userOk && passOk;
};

const server = createServer((req, res) => {
  if (authEnabled && !isAuthorized(req.headers.authorization)) {
    res.writeHead(401, {
      "WWW-Authenticate": 'Basic realm="Bioniq Widget Demo", charset="UTF-8"',
      "Content-Type": "text/plain",
    });
    res.end("Authentication required");
    return;
  }

  return serveHandler(req, res, {
    public: "dist",
    // Single-page app: unknown paths fall back to index.html.
    rewrites: [{ source: "**", destination: "/index.html" }],
  });
});

server.listen(PORT, () => {
  console.log(
    `Serving dist/ on port ${PORT} (basic auth ${authEnabled ? "on" : "off"})`,
  );
});
