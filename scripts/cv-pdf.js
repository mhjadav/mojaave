// Prints the built /cv/ page to src/mahipat-jadav-cv.pdf with headless Chrome,
// so the download always matches the CV page. Run `pnpm build` first.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { execFile } = require("node:child_process");

const PUBLIC_DIR = path.join(__dirname, "..", "public");
const OUTPUT_FILE = path.join(__dirname, "..", "src", "mahipat-jadav-cv.pdf");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TYPES = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml" };

function serveFile(request, response) {
    let filePath = path.join(PUBLIC_DIR, decodeURIComponent(request.url.split("?")[0]));
    if (filePath.endsWith("/")) filePath = path.join(filePath, "index.html");
    if (!fs.existsSync(filePath)) {
        response.writeHead(404).end();
        return;
    }
    response.writeHead(200, { "Content-Type": TYPES[path.extname(filePath)] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(response);
}

const server = http.createServer(serveFile).listen(0, () => {
    const url = `http://localhost:${server.address().port}/cv/`;
    const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "cv-chrome-"));
    execFile(CHROME, [
        "--headless",
        `--user-data-dir=${profileDir}`,
        "--disable-gpu",
        "--no-pdf-header-footer",
        "--virtual-time-budget=5000",
        `--print-to-pdf=${OUTPUT_FILE}`,
        url,
    ], (error) => {
        server.close();
        fs.rmSync(profileDir, { recursive: true, force: true });
        if (error) throw error;
        console.log(`CV saved to ${path.relative(process.cwd(), OUTPUT_FILE)}`);
    });
});
