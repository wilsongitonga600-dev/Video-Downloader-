const http = require("http");
const { spawn, spawnSync } = require("child_process");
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

    if (req.method === "GET" && req.url === "/files") {
        try {
            const files = fs.readdirSync(DOWNLOAD_DIR)
                .filter(name => /\.(mp4|mkv|webm|m4a|mp3)$/i.test(name))
                .filter(name => !/\.(f[\w-]+|temp)\.\w+$/i.test(name))
                .map(name => ({ name, stat: fs.statSync(path.join(DOWNLOAD_DIR, name)) }))
                .filter(file => file.stat.isFile())
                .sort((a, b) => b.stat.mtimeMs - a.stat.mtimeMs)
                .map(file => ({ name: file.name, size: file.stat.size }));

            res.writeHead(200, { "Content-Type": "application/json" });
            return res.end(JSON.stringify(files));
        } catch (error) {
            res.writeHead(500);
            return res.end(error.message);
        }
    }

    if (req.method === "POST" && req.url === "/download") {
        let body = "";

        req.on("data", chunk => body += chunk);

        req.on("end", () => {
            try {
                const { url, quality, format } = JSON.parse(body);

                const parsed = new URL(url);

                if (!["http:", "https:"].includes(parsed.protocol)) {
                    throw new Error("Invalid URL protocol");
                }

                if (!qualities[quality]) {
                    throw new Error("Invalid quality selection");
                }

                if (spawnSync("ffmpeg", ["-version"]).status !== 0) {
                    throw new Error("ffmpeg not found. In Termux run: pkg install ffmpeg");
                }

                res.writeHead(200, {
                    "Content-Type": "text/plain; charset=utf-8",
                    "Transfer-Encoding": "chunked"
                });

                const args = [
                    "--no-playlist",
                    "-f", qualities[quality],
                    "-S", format === "compat"
                        ? "res,fps,vcodec:h264,acodec:m4a"
                        : "res,fps,vcodec:av01",
                    "--merge-output-format", "mp4",
                    "-P", DOWNLOAD_DIR,
                    "-o", "%(title).150B.%(ext)s",
                    "--restrict-filenames",
                    "--newline",
                    url
                ];

                const child = spawn("yt-dlp", args);

                child.stdout.on("data", data => {
                    res.write(data.toString());
                });

                child.stderr.on("data", data => {
                    res.write(data.toString());
                });

                child.on("close", code => {
                    res.end(
                        code === 0
                            ? "\nDOWNLOAD COMPLETE!"
                            : `\nDOWNLOAD FAILED (exit code ${code})`
                    );
                });

                child.on("error", error => {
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
