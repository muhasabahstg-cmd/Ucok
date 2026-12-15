import { getLightingPreset, drawFlatCharacter } from "./chars.js";

function drawPaperGrain(ctx, width, height, seed = 1) {
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
  for (let i = 0; i < 180; i++) {
    const gx = ((i * 197 + seed * 53) % width);
    const gy = ((i * 313 + seed * 97) % height);
    ctx.fillRect(gx, gy, 3, 3);
  }
  ctx.restore();
}

function drawBackground(ctx, width, height, scene, localTime, lighting) {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, lighting.skyTop);
  grad.addColorStop(1, lighting.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.fillStyle = lighting.moonGlow;
  ctx.beginPath();
  ctx.arc(width * 0.78, height * 0.2, 160, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "#141418";
  ctx.lineWidth = 6;
  ctx.fillStyle = "#4b3226";
  const panY = scene.cameraMotion === "slow-pan-up" ? Math.sin(localTime * 0.8) * 18 : 0;
  ctx.fillRect(90, height * 0.42 + panY, width - 180, height * 0.42);
  ctx.strokeRect(90, height * 0.42 + panY, width - 180, height * 0.42);

  const lanternPulse = 0.85 + Math.sin(localTime * 6) * 0.15;
  ctx.fillStyle = `rgba(255, 210, 115, ${0.45 * lanternPulse})`;
  ctx.beginPath();
  ctx.arc(width * 0.26, height * 0.54 + panY, 72, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = lighting.ambientTint;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  drawPaperGrain(ctx, width, height, scene.id || 1);
}

function drawTopBadges(ctx, width, overlays = []) {
  if (!overlays.length) return;
  ctx.save();
  ctx.font = "700 30px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const gap = 24;
  const pillW = 220;
  const pillH = 62;
  const totalW = overlays.length * pillW + (overlays.length - 1) * gap;
  let startX = (width - totalW) / 2;
  const y = 130;

  for (const label of overlays) {
    ctx.fillStyle = "rgba(20, 20, 26, 0.75)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(startX, y, pillW, pillH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.fillText(label, startX + pillW / 2, y + pillH / 2 + 1);
    startX += pillW + gap;
  }
  ctx.restore();
}

function drawSubtitle(ctx, width, height, text, progress, lighting) {
  if (!text) return;
  const words = text.split(/\s+/);
  const visibleCount = Math.max(1, Math.min(words.length, Math.ceil(words.length * Math.min(1, progress * 1.15))));
  const visibleText = words.slice(0, visibleCount).join(" ");

  ctx.save();
  const boxMargin = 72;
  const boxW = width - boxMargin * 2;
  const boxH = 220;
  const boxY = height - 360;

  ctx.fillStyle = lighting.subtitleBg;
  ctx.beginPath();
  ctx.roundRect(boxMargin, boxY, boxW, boxH, 28);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 44px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const maxChars = 34;
  const lines = [];
  let current = "";
  for (const w of visibleText.split(" ")) {
    const candidate = current ? `${current} ${w}` : w;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = w;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);

  const lineHeight = 58;
  const startTextY = boxY + boxH / 2 - ((lines.length - 1) * lineHeight) / 2;
  lines.slice(0, 3).forEach((line, idx) => {
    ctx.fillText(line, width / 2, startTextY + idx * lineHeight);
  });
  ctx.restore();
}

export function renderFrameAtTime(canvas, story, globalTime) {
  const ctx = canvas.getContext("2d");
  const width = story.width || 1080;
  const height = story.height || 1920;
  canvas.width = width;
  canvas.height = height;

  let elapsed = 0;
  let activeScene = story.scenes[story.scenes.length - 1];
  let localTime = 0;

  for (const scene of story.scenes) {
    const dur = Number(scene.duration) || 5;
    if (globalTime >= elapsed && globalTime < elapsed + dur) {
      activeScene = scene;
      localTime = globalTime - elapsed;
      break;
    }
    elapsed += dur;
  }

  const dur = Number(activeScene.duration) || 5;
  const progress = Math.max(0, Math.min(1, localTime / dur));
  const lighting = getLightingPreset(activeScene.lighting, story.defaultLighting);
  const isShaking = activeScene.cameraMotion === "shake-tension";

  drawBackground(ctx, width, height, activeScene, localTime, lighting);
  drawTopBadges(ctx, width, activeScene.overlays || []);
  drawFlatCharacter(ctx, activeScene.character || {}, localTime, width / 2, height * 0.76, isShaking);
  drawSubtitle(ctx, width, height, activeScene.narration || "", progress, lighting);
}
