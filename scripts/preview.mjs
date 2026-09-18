import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve("dist");
const base = "/MangoMesa/";
const port = 4321;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".ico": "image/x-icon",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

const server = http.createServer((req, res) => {
  let urlPath = decodeURIComponent(req.url.split("?")[0].split("#")[0]);

  // Root redirect to base
  if (urlPath === "/" || urlPath === "") {
    res.writeHead(302, { Location: base });
    res.end();
    return;
  }

  let relPath = urlPath;
  if (urlPath.startsWith(base)) {
    relPath = urlPath.slice(base.length);
  } else {
    // Accessing invalid path outside base -> serve 404
    serve404(res);
    return;
  }

  if (!relPath || relPath.endsWith("/")) {
    relPath += "index.html";
  }

  let filePath = path.join(distDir, relPath);

  if (!fs.existsSync(filePath) && fs.existsSync(path.join(distDir, relPath, "index.html"))) {
    filePath = path.join(distDir, relPath, "index.html");
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  } else {
    serve404(res);
  }
});

function serve404(res) {
  const file404 = path.join(distDir, "404.html");
  res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
  if (fs.existsSync(file404)) {
    fs.createReadStream(file404).pipe(res);
  } else {
    res.end("404 Not Found");
  }
}

server.listen(port, "0.0.0.0", () => {
  console.log(`Local accurate preview server listening on http://0.0.0.0:${port}${base}`);
});
