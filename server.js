const http = require("http");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const PORT = 8787;
const DOWNLOAD_DIR = "/storage/emulated/0/mp4";

fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });

const qualities = {
    "360": "bv*[height<=360]+ba/b[height<=360]/b",
    "480": "bv*[height<=480]+ba/b[height<=480]/b",
    "720": "bv*[height<=720]+ba/b[height<=720]/b",
    "1080": "bv*[height<=1080]+ba/b[height<=1080]/b",
    "best": "bv*+ba/b"
};
const server = http.createServer((req, res) => {

    if (req.method === "GET" && req.url === "/") {
        res.writeHead(200, {
            "Content-Type": "text/html"
        });

        return res.end(
            fs.readFileSync(
                path.join(__dirname, "public/index.html")
            )
        );
    }

    if (req.method === "POST" && req.url === "/download") {
        let body = "";

        req.on("data", chunk => body += chunk);

        req.on("end", () => {
            try {
                const { url, quality } = JSON.parse(body);

                const parsed = new URL(url);

                if (!["http:", "https:"].includes(parsed.protocol)) {
                    throw new Error("Invalid URL protocol");
                }

                if (!qualities[quality]) {
                    throw new Error("Invalid quality selection");
                }

                res.writeHead(200, {
                    "Content-Type": "text/plain; charset=utf-8",
                    "Transfer-Encoding": "chunked"
                });

                const args = [
                    "--no-playlist",
                    "-f", qualities[quality],
                    "--merge-output-format", "mp4",
                    "-P", DOWNLOAD_DIR,
                    "--newline",
                    url
                ];

                const process = spawn("yt-dlp", args);

                process.stdout.on("data", data => {
                    res.write(data.toString());
                });

                process.stderr.on("data", data => {
                    res.write(data.toString());
                });

                process.on("close", code => {
                    res.end(
                        code === 0
                            ? "\nDOWNLOAD COMPLETE!"
                            : `\nDOWNLOAD FAILED (exit code ${code})`
                    );
                });

                process.on("error", error => {
                    res.end(`\nERROR: ${error.message}`);
                });

            } catch (error) {
                res.writeHead(400);
                res.end(error.message);
            }
        });

        return;
    }

    res.writeHead(404);
    res.end("Not found");
});

server.listen(PORT, "127.0.0.1", () => {
    console.log(`YT Downloader running at http://127.0.0.1:${PORT}`);
});
