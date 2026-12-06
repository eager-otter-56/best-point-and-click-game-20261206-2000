/* scene.js — the lamp room, the night sea and the ship.
   Canvas vector art only: no external assets, no images. The scene
   fills the top 560px of the 1280x720 canvas; the bands below it are
   DOM. The window and the ship take the right ~30% of the picture.
   Stars are seeded, so every render of the same state is identical. */

var LighthouseScene = (function () {

  var W = 1280;
  var SCENE_H = 560;

  // Seeded stars inside the window sky, fixed for every render.
  function mulberry32(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var stars = (function () {
    var rnd = mulberry32(1);
    var list = [];
    for (var i = 0; i < 42; i++) {
      list.push({
        x: 936 + rnd() * 306,
        y: 56 + rnd() * 220,
        r: 0.8 + rnd() * 1.6
      });
    }
    return list;
  })();

  function drawWall(ctx) {
    var g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
    g.addColorStop(0, "#0d2242");
    g.addColorStop(0.75, "#0b1e3a");
    g.addColorStop(1, "#081426");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, SCENE_H);

    // Wall planks.
    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
    ctx.lineWidth = 2;
    for (var x = 120; x < W; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 480);
      ctx.stroke();
    }
    // Floor.
    ctx.fillStyle = "#241a12";
    ctx.fillRect(0, 480, W, 80);
    ctx.strokeStyle = "rgba(255, 207, 110, 0.12)";
    for (var fx = 0; fx < W; fx += 90) {
      ctx.beginPath();
      ctx.moveTo(fx, 480);
      ctx.lineTo(fx - 24, 560);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(0, 476, W, 5);
  }

  function drawWindow(ctx, state, t) {
    var x0 = 920, y0 = 40, x1 = 1260, y1 = 410;

    // Sea and sky inside the window.
    var sky = ctx.createLinearGradient(0, y0, 0, y1);
    sky.addColorStop(0, "#050d1f");
    sky.addColorStop(0.6, "#0a1c38");
    sky.addColorStop(0.6, "#0d2a4a");
    sky.addColorStop(1, "#123a5c");
    ctx.fillStyle = sky;
    ctx.fillRect(x0 + 8, y0 + 8, x1 - x0 - 16, y1 - y0 - 16);

    // Stars.
    ctx.fillStyle = "#dfe9ff";
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t / 700 + i);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Moon.
    ctx.fillStyle = "#e8e4d2";
    ctx.beginPath();
    ctx.arc(1180, 110, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0a1c38";
    ctx.beginPath();
    ctx.arc(1190, 104, 22, 0, Math.PI * 2);
    ctx.fill();

    // Sea horizon and waves.
    ctx.fillStyle = "#0d2a4a";
    ctx.fillRect(x0 + 8, 296, x1 - x0 - 16, y1 - y0 - 16 - 296 + 8);
    ctx.strokeStyle = "rgba(180, 210, 255, 0.25)";
    ctx.lineWidth = 2;
    for (var wy = 312; wy < 400; wy += 18) {
      ctx.beginPath();
      for (var wx = x0 + 16; wx < x1 - 8; wx += 14) {
        var yy = wy + Math.sin(wx / 26 + wy) * 2;
        if (wx === x0 + 16) { ctx.moveTo(wx, yy); } else { ctx.lineTo(wx, yy); }
      }
      ctx.stroke();
    }

    drawShip(ctx, state, t);

    // Window frame.
    ctx.strokeStyle = "#3a2c18";
    ctx.lineWidth = 14;
    ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
    ctx.strokeStyle = "#c98f1b";
    ctx.lineWidth = 2;
    ctx.strokeRect(x0 + 7, y0 + 7, x1 - x0 - 14, y1 - y0 - 14);
    ctx.beginPath();
    ctx.moveTo((x0 + x1) / 2, y0);
    ctx.lineTo((x0 + x1) / 2, y1);
    ctx.moveTo(x0, 296);
    ctx.lineTo(x1, 296);
    ctx.strokeStyle = "#3a2c18";
    ctx.lineWidth = 6;
    ctx.stroke();

    // Signal panel above the window: the captain's dots and dashes,
    // always readable as text, never only a blink.
    var panelY = 8;
    ctx.fillStyle = "rgba(6, 13, 29, 0.92)";
    ctx.strokeStyle = "#ffb52e";
    ctx.lineWidth = 2;
    roundRect(ctx, x0, panelY, x1 - x0, 26, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffcf6e";
    ctx.font = "bold 16px Verdana, Geneva, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    var signalText = state.signalReplied
      ? "ANSWER: \u2014  \u2022  \u2014   \u00b7   LIGHT HER UP"
      : "SHIP SIGNALS:  \u2022 \u2022 \u2022   \u2014 \u2014 \u2014   \u2022 \u2022 \u2022";
    ctx.fillText(signalText, x0 + 10, panelY + 14);
  }

  function drawShip(ctx, state, t) {
    // Before the lamp is lit the ship creeps toward the rocks;
    // once lit, she is past them and clear.
    var shipX = state.lit ? 1160 : 1010;
    var shipY = 330;
    var blink = state.signalReplied ? 1 : (Math.sin(t / 240) > 0 ? 1 : 0.25);

    // Rocks.
    ctx.fillStyle = "#05080f";
    ctx.beginPath();
    ctx.moveTo(1052, 402);
    ctx.lineTo(1084, 322);
    ctx.lineTo(1112, 402);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1104, 402);
    ctx.lineTo(1132, 344);
    ctx.lineTo(1158, 402);
    ctx.closePath();
    ctx.fill();

    // The ship herself, drawn a quarter larger so she reads as a
    // character in the window, not a speck.
    ctx.save();
    ctx.translate(shipX, shipY);
    ctx.scale(1.25, 1.25);
    ctx.translate(-shipX, -shipY);

    // Hull.
    ctx.fillStyle = "#0a0f1c";
    ctx.beginPath();
    ctx.moveTo(shipX - 62, shipY);
    ctx.lineTo(shipX + 62, shipY);
    ctx.lineTo(shipX + 44, shipY + 22);
    ctx.lineTo(shipX - 44, shipY + 22);
    ctx.closePath();
    ctx.fill();
    // Masts and sails.
    ctx.strokeStyle = "#0a0f1c";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(shipX - 20, shipY);
    ctx.lineTo(shipX - 20, shipY - 72);
    ctx.moveTo(shipX + 22, shipY);
    ctx.lineTo(shipX + 22, shipY - 58);
    ctx.stroke();
    ctx.fillStyle = "#e8e0c8";
    ctx.beginPath();
    ctx.moveTo(shipX - 20, shipY - 70);
    ctx.lineTo(shipX + 8, shipY - 58);
    ctx.lineTo(shipX - 20, shipY - 40);
    ctx.closePath();
    ctx.fill();
    // Signal lamp on the mast, blinking the captain's message.
    ctx.fillStyle = "rgba(255, 207, 110, " + blink.toFixed(2) + ")";
    ctx.beginPath();
    ctx.arc(shipX - 20, shipY - 78, 7, 0, Math.PI * 2);
    ctx.fill();
    // Cabin light.
    ctx.fillStyle = "rgba(255, 181, 46, 0.8)";
    ctx.fillRect(shipX - 8, shipY - 12, 16, 10);
    ctx.restore();
  }

  function drawLamp(ctx, state, t) {
    var cx = 400, cy = 205;

    // Pedestal.
    ctx.fillStyle = "#1a2436";
    ctx.fillRect(330, 330, 140, 150);
    ctx.fillStyle = "#2b3a55";
    ctx.fillRect(318, 318, 164, 16);
    ctx.fillStyle = "#c98f1b";
    ctx.fillRect(318, 330, 164, 4);

    // Lamp glow when lit.
    if (state.lit) {
      var glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 260);
      glow.addColorStop(0, "rgba(255, 196, 66, 0.55)");
      glow.addColorStop(1, "rgba(255, 196, 66, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 260, 0, Math.PI * 2);
      ctx.fill();
    } else if (state.oiled) {
      var ready = ctx.createRadialGradient(cx, cy, 10, cx, cy, 120);
      ready.addColorStop(0, "rgba(255, 196, 66, 0.18)");
      ready.addColorStop(1, "rgba(255, 196, 66, 0)");
      ctx.fillStyle = ready;
      ctx.beginPath();
      ctx.arc(cx, cy, 120, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fresnel lens: concentric glass rings.
    var lensColor = state.lit ? "#ffd76a" : (state.oiled ? "#e8b64c" : "#7a6a4a");
    ctx.fillStyle = lensColor;
    ctx.beginPath();
    ctx.arc(cx, cy, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(20, 28, 48, 0.85)";
    ctx.lineWidth = 5;
    for (var r = 92; r > 12; r -= 16) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = "#3a2c18";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, 96, 0, Math.PI * 2);
    ctx.stroke();
    // Lens core.
    ctx.fillStyle = state.lit ? "#fff3c4" : "#3d3424";
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.fill();

    // Lamp cap and base: the cap sits on the lens rim, no floating gap.
    ctx.fillStyle = "#3a2c18";
    ctx.fillRect(cx - 34, cy - 116, 68, 26);
    ctx.fillStyle = "#c98f1b";
    ctx.fillRect(cx - 34, cy - 92, 68, 6);

    // Oil streak: visible proof the lamp was oiled.
    if (state.oiled) {
      ctx.strokeStyle = "rgba(255, 207, 110, 0.9)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx + 40, cy + 40);
      ctx.quadraticCurveTo(cx + 70, cy + 90, cx + 52, cy + 128);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 207, 110, 0.9)";
      ctx.beginPath();
      ctx.arc(cx + 52, cy + 132, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Oil can resting by the pedestal once the lamp is oiled.
    if (state.oiled) {
      ctx.fillStyle = "#c98f1b";
      ctx.fillRect(492, 440, 34, 40);
      ctx.fillStyle = "#ffcf6e";
      ctx.fillRect(492, 440, 34, 8);
      ctx.strokeStyle = "#c98f1b";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(526, 448);
      ctx.lineTo(544, 432);
      ctx.stroke();
    }
  }

  function drawCrank(ctx, state) {
    var cx = 622, cy = 448;
    // Wall bracket.
    ctx.fillStyle = "#2b3a55";
    ctx.fillRect(cx - 12, cy - 70, 24, 78);
    // Wheel.
    ctx.strokeStyle = state.crankTurned ? "#ffcf6e" : "#8a7a5c";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.stroke();
    var angle = state.crankTurned ? 1.9 : 0.5;
    for (var i = 0; i < 4; i++) {
      var a = angle + i * Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34);
      ctx.stroke();
    }
    ctx.fillStyle = "#c98f1b";
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fill();
    // Handle.
    ctx.strokeStyle = "#c98f1b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * 34, cy + Math.sin(angle) * 34);
    ctx.lineTo(cx + Math.cos(angle) * 48, cy + Math.sin(angle) * 48);
    ctx.stroke();
  }

  function drawDesk(ctx, state) {
    // Small table with the logbook on it.
    ctx.fillStyle = "#3a2c18";
    ctx.fillRect(700, 470, 180, 12);
    ctx.fillRect(712, 482, 10, 66);
    ctx.fillRect(856, 482, 10, 66);
    // Open logbook on the desk.
    ctx.fillStyle = "#f2e3c0";
    ctx.beginPath();
    ctx.moveTo(730, 452);
    ctx.lineTo(790, 442);
    ctx.lineTo(790, 468);
    ctx.lineTo(730, 470);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(790, 442);
    ctx.lineTo(850, 452);
    ctx.lineTo(850, 470);
    ctx.lineTo(790, 468);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#1a2c4d";
    ctx.lineWidth = 1.5;
    for (var i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(738, 452 + i * 6);
      ctx.lineTo(782, 450 + i * 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(798, 450 + i * 6);
      ctx.lineTo(842, 452 + i * 6);
      ctx.stroke();
    }
  }

  function drawBeam(ctx, state, t) {
    if (!state.lit) { return; }
    var cx = 400, cy = 205;
    var flicker = 0.85 + 0.1 * Math.sin(t / 300);
    var g = ctx.createLinearGradient(cx, cy, 1260, cy + 60);
    g.addColorStop(0, "rgba(255, 214, 106, " + (0.55 * flicker).toFixed(3) + ")");
    g.addColorStop(1, "rgba(255, 214, 106, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx + 60, cy - 42);
    ctx.lineTo(1260, cy - 110);
    ctx.lineTo(1260, cy + 190);
    ctx.lineTo(cx + 60, cy + 42);
    ctx.closePath();
    ctx.fill();
  }

  function drawLogbookPanel(ctx, state) {
    if (!state.logbookOpen) { return; }
    var x = 660, y = 60, w = 250, h = 240;
    ctx.save();
    ctx.fillStyle = "rgba(242, 227, 192, 0.97)";
    ctx.strokeStyle = "#8a6d2f";
    ctx.lineWidth = 3;
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1a2c4d";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = "bold 21px Georgia, serif";
    ctx.fillText("LOGBOOK", x + 18, y + 36);
    ctx.font = "17px Georgia, serif";
    ctx.fillText("Signal code — 7th night", x + 18, y + 64);
    ctx.font = "bold 19px Georgia, serif";
    ctx.fillText("Ship signals: S O S", x + 18, y + 98);
    ctx.font = "20px Georgia, serif";
    ctx.fillText("\u2022 \u2022 \u2022  \u2014 \u2014 \u2014  \u2022 \u2022 \u2022", x + 18, y + 128);
    ctx.font = "bold 19px Georgia, serif";
    ctx.fillText("Our answer:", x + 18, y + 164);
    ctx.font = "bold 24px Georgia, serif";
    ctx.fillText("\u2014   \u2022   \u2014", x + 18, y + 198);
    ctx.font = "16px Georgia, serif";
    ctx.fillText("Light only after oil and crank.", x + 18, y + 226);
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  function drawBackground(ctx, state, t) {
    drawWall(ctx);
    drawWindow(ctx, state, t);
    drawLamp(ctx, state, t);
    drawCrank(ctx, state);
    drawDesk(ctx, state);
  }

  return {
    drawBackground: drawBackground,
    drawBeam: drawBeam,
    drawLogbookPanel: drawLogbookPanel
  };
})();
