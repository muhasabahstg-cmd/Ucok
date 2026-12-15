import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..").replace(/^\/([A-Za-z]:)/, "$1");
const storyPath = path.join(rootDir, "config", "story.json");
const framesDir = path.join(rootDir, "build", "frames");
const outDir = path.join(rootDir, "output");

fs.mkdirSync(framesDir, { recursive: true });
fs.mkdirSync(outDir, { recursive: true });

const story = JSON.parse(fs.readFileSync(storyPath, "utf8"));
const fps = Number(story.fps) || 30;
const totalDuration = story.scenes.reduce((sum, s) => sum + (Number(s.duration) || 5), 0);
const totalFrames = Math.max(1, Math.round(totalDuration * fps));

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8"
};

const server = http.createServer((req, res) => {
  const cleanUrl = decodeURIComponent((req.url || "/").split("?")[0]);
  const relPath = cleanUrl === "/" ? "engine/engine.html" : cleanUrl.replace(/^\/+/, "");
  const filePath = path.join(rootDir, relPath);
  if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end("Not Found");
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}/engine/engine.html`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: story.width || 1080, height: story.height || 1920 } });
await page.addInitScript(() => {
  window.__HEADLESS_RENDER__ = true;
});
await page.goto(baseUrl, { waitUntil: "networkidle" });
await page.waitForFunction(() => window.__RENDER_READY__ === true);

for (let i = 0; i < totalFrames; i++) {
  const t = i / fps;
  await page.evaluate((sec) => window.renderAt(sec), t);
  const frameName = `frame_${String(i).padStart(5, "0")}.png`;
  await page.screenshot({ path: path.join(framesDir, frameName) });
}

await browser.close();
server.close();

const outFile = path.join(outDir, "story-output.mp4");
const ffmpeg = spawnSync("ffmpeg", [
  "-y",
  "-framerate", String(fps),
  "-i", path.join(framesDir, "frame_%05d.png"),
  "-c:v", "libx264",
  "-pix_fmt", "yuv420p",
  outFile
], { stdio: "inherit" });

if (ffmpeg.status !== 0) {
  console.error("FFmpeg gagal atau belum terpasang di PATH.");
  process.exit(ffmpeg.status || 1);
}
console.log("Selesai merender:", outFile);
