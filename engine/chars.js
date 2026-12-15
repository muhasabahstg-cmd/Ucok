export const LIGHTING_PRESETS = {
  "night-moon-lantern": {
    skyTop: "#141b2d",
    skyBottom: "#2b2438",
    ambientTint: "rgba(255, 196, 110, 0.14)",
    moonGlow: "rgba(175, 210, 255, 0.22)",
    subtitleBg: "rgba(10, 13, 22, 0.78)"
  },
  "cool-moonbeam": {
    skyTop: "#10192b",
    skyBottom: "#1f324d",
    ambientTint: "rgba(150, 195, 255, 0.16)",
    moonGlow: "rgba(190, 225, 255, 0.28)",
    subtitleBg: "rgba(9, 15, 26, 0.78)"
  },
  "warm-lamp-shiver": {
    skyTop: "#24161c",
    skyBottom: "#422324",
    ambientTint: "rgba(255, 145, 85, 0.22)",
    moonGlow: "rgba(255, 180, 120, 0.14)",
    subtitleBg: "rgba(22, 10, 12, 0.82)"
  },
  "morning-clear": {
    skyTop: "#4c8ec9",
    skyBottom: "#d8ecf8",
    ambientTint: "rgba(255, 244, 210, 0.18)",
    moonGlow: "rgba(255, 250, 220, 0.12)",
    subtitleBg: "rgba(15, 23, 36, 0.75)"
  },
  "sunset-warm": {
    skyTop: "#4a2c5e",
    skyBottom: "#e38b52",
    ambientTint: "rgba(255, 168, 92, 0.2)",
    moonGlow: "rgba(255, 200, 130, 0.16)",
    subtitleBg: "rgba(20, 14, 24, 0.78)"
  }
};

export function getLightingPreset(key, fallbackKey = "night-moon-lantern") {
  return LIGHTING_PRESETS[key] || LIGHTING_PRESETS[fallbackKey] || LIGHTING_PRESETS["night-moon-lantern"];
}

export function drawFlatCharacter(ctx, charCfg, t, centerX, baseY, isShaking) {
  const bob = Math.sin(t * 4.5) * 8;
  const shakeX = isShaking ? Math.sin(t * 38) * 7 : 0;
  const x = centerX + shakeX;
  const y = baseY + bob;

  ctx.save();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#141418";

  ctx.fillStyle = charCfg.shirtColor || "#3b6998";
  ctx.beginPath();
  ctx.roundRect(x - 115, y - 220, 230, 240, 36);
  ctx.fill();
  ctx.stroke();

  const armLift = charCfg.pose === "stand-wave"
    ? Math.sin(t * 7) * 28
    : charCfg.pose === "hug-shiver"
    ? -25
    : 0;

  ctx.fillStyle = charCfg.headColor || "#f4c79c";
  ctx.beginPath();
  ctx.roundRect(x - 165, y - 205 + armLift, 52, 150, 24);
  ctx.roundRect(x + 113, y - 205 - armLift * 0.4, 52, 150, 24);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x, y - 355, 145, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const eyeScaleY = charCfg.expression === "shocked" ? 1.25 : 1.0;
  for (const offset of [-52, 52]) {
    ctx.save();
    ctx.translate(x + offset, y - 365);
    ctx.scale(1, eyeScaleY);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#141418";
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.beginPath();
  if (charCfg.expression === "shocked") {
    ctx.arc(x, y - 295, 22, 0, Math.PI * 2);
    ctx.fillStyle = "#8a2c2c";
    ctx.fill();
  } else {
    ctx.moveTo(x - 32, y - 295);
    ctx.quadraticCurveTo(x, y - 278, x + 32, y - 295);
  }
  ctx.stroke();

  ctx.restore();
}
