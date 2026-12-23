# YT Downloader

A small local web page for downloading videos with yt-dlp on Android. It merges video and audio into one file and saves it to your phone's `mp4` folder.

## Features

- Quality choice: 360p, 480p, 720p, 1080p or best available
- "Smaller size" (prefers AV1) or "Plays anywhere" (prefers H.264 and AAC)
- Live download log
- List of downloaded files with sizes, newest first

## Tech stack

- Node.js built-in modules (no npm packages)
- HTML, CSS and JavaScript
- [yt-dlp](https://github.com/yt-dlp/yt-dlp) for downloading
- FFmpeg for merging

## Requirements

- Android with Termux, or a Linux proot inside Termux
- Node.js, Python 3 with pip, and FFmpeg
- Storage permission (run `termux-setup-storage` once in Termux)

`requirements.txt` lists the Python dependency only. Node.js and FFmpeg are installed with your package manager.

## Install

Termux:

```bash
pkg update && pkg install git nodejs python ffmpeg
git clone <your-repo-url>
cd <repo-folder>
pip install -r requirements.txt
```

Ubuntu or Debian proot:

```bash
apt update && apt install git nodejs python3 python3-venv ffmpeg
git clone <your-repo-url>
cd <repo-folder>
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Run

```bash
node server.js
```

Open http://127.0.0.1:8787, paste a link, choose your options and tap **Download MP4**. In a proot with a virtual environment, run `source .venv/bin/activate` first.

## Configuration

`DOWNLOAD_DIR` and `PORT` are at the top of `server.js`. The default folder is `/storage/emulated/0/mp4`.

## Troubleshooting

- **Separate video and audio files:** check that `ffmpeg -version` works in the same environment as the server.
- **YouTube errors or missing formats:** update with `pip install -U "yt-dlp[default]"`. YouTube also needs a JavaScript runtime; to use Node.js (a recent version), add `"--js-runtimes", "node",` to `args` in `server.js`.

## Note

Download only content you have the right to save, and follow each site's terms.
