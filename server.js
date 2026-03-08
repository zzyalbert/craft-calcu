const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT_DIR = __dirname;
const PUBLIC_DIR = path.join(ROOT_DIR, "public");

function contentTypeFor(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case ".html":
      return "text/html; charset=utf-8";
    case ".css":
      return "text/css; charset=utf-8";
    case ".js":
      return "application/javascript; charset=utf-8";
    case ".json":
      return "application/json; charset=utf-8";
    case ".svg":
      return "image/svg+xml";
    case ".png":
      return "image/png";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".ico":
      return "image/x-icon";
    default:
      return "application/octet-stream";
  }
}

function safeResolvePublic(requestPathname) {
  const decoded = decodeURIComponent(requestPathname);
  const cleaned = decoded.replace(/\\/g, "/");
  const withoutQuery = cleaned.split("?")[0].split("#")[0];
  const rel = withoutQuery.replace(/^\/+/, "");
  const abs = path.join(PUBLIC_DIR, rel);
  const normalized = path.normalize(abs);
  if (!normalized.startsWith(PUBLIC_DIR + path.sep) && normalized !== PUBLIC_DIR) return null;
  return normalized;
}

function send(res, status, headers, body) {
  res.writeHead(status, headers);
  res.end(body);
}

const server = http.createServer((req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const pathname = url.pathname || "/";

    if (pathname === "/" || pathname === "/index.html") {
      const indexPath = path.join(PUBLIC_DIR, "index.html");
      const html = fs.readFileSync(indexPath);
      return send(
        res,
        200,
        { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" },
        html
      );
    }

    const filePath = safeResolvePublic(pathname);
    if (!filePath) return send(res, 400, { "Content-Type": "text/plain; charset=utf-8" }, "Bad Request");

    if (!fs.existsSync(filePath)) {
      return send(res, 404, { "Content-Type": "text/plain; charset=utf-8" }, "Not Found");
    }

    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      return send(res, 403, { "Content-Type": "text/plain; charset=utf-8" }, "Forbidden");
    }

    const buf = fs.readFileSync(filePath);
    return send(
      res,
      200,
      { "Content-Type": contentTypeFor(filePath), "Cache-Control": "no-cache" },
      buf
    );
  } catch (err) {
    return send(res, 500, { "Content-Type": "text/plain; charset=utf-8" }, "Internal Server Error");
  }
});

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "127.0.0.1";
server.listen(port, host, () => {
  // eslint-disable-next-line no-console
  console.log(`H5 running: http://${host === "0.0.0.0" ? "localhost" : host}:${port}`);
});
