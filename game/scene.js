/* scene.js — the lamp room, the night sea and the ship.
   Canvas vector art only: no external assets, no images. The scene
   fills the top 560px of the 1280x720 canvas; the bands below it are
   DOM. The window and the ship take the right ~30% of the picture.
   Stars are seeded, so every render of the same state is identical.

   v2 repaint: the wall falls off in a vertical gradient with a warm
   pool of light around the lamp, the empty wall is furnished (shelf,
   sea chart, rope coil, a hanging lantern), and the lamp is a true
   Fresnel lens — brass housing, vertical glass prisms, a bright
   core — that glows harder as the puzzles are solved. */

var LighthouseScene = (function () {

  var W = 1280;
  var SCENE_H = 560;
  var LAMP_X = 400;
  var LAMP_Y = 215;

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

  function drawWall(ctx, state) {
    var g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
    g.addColorStop(0, "#0c2040");
    g.addColorStop(0.55, "#102a52");
    g.addColorStop(1, "#0a1830");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, SCENE_H);

    // Wall planks, with alternating panel shading so the wall has
    // depth instead of reading as one flat sheet (v3).
    for (var px = 0; px < W; px += 120) {
      if ((px / 120) % 2 === 0) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.10)";
      } else {
        ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
      }
      ctx.fillRect(px, 0, 120, 480);
    }
    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
    ctx.lineWidth = 2;
    for (var x = 120; x < W; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 480);
      ctx.stroke();
    }

    // Moonlight spill from the window across the right-hand wall:
    // a cool wash that fades as it leaves the glass (v3).
    var spill = ctx.createLinearGradient(920, 0, 560, 0);
    spill.addColorStop(0, "rgba(168, 198, 240, 0.10)");
    spill.addColorStop(1, "rgba(168, 198, 240, 0)");
    ctx.fillStyle = spill;
    ctx.fillRect(560, 0, 360, 480);

    // Ambient warm wash around the lamp, even before it is lit:
    // the room is never quite cold on the lamp side.
    var washR = state.lit ? 520 : 460;
    var wash = ctx.createRadialGradient(LAMP_X, LAMP_Y, 40, LAMP_X, LAMP_Y, washR);
    wash.addColorStop(0, state.lit ? "rgba(255, 176, 66, 0.16)" : "rgba(255, 176, 66, 0.08)");
    wash.addColorStop(1, "rgba(255, 176, 66, 0)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, W, SCENE_H);

    // Floor.
    ctx.fillStyle = "#2a1e13";
    ctx.fillRect(0, 480, W, 80);
    ctx.strokeStyle = "rgba(255, 207, 110, 0.13)";
    ctx.lineWidth = 2;
    for (var fx = 0; fx < W; fx += 90) {
      ctx.beginPath();
      ctx.moveTo(fx, 480);
      ctx.lineTo(fx - 24, 560);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 520);
    ctx.lineTo(W, 520);
    ctx.strokeStyle = "rgba(0, 0, 0, 0.25)";
    ctx.stroke();

    // Warm reflection pooled on the floorboards under the lamp.
    var poolA = state.lit ? 0.26 : (state.oiled ? 0.14 : 0.07);
    ctx.save();
    ctx.translate(LAMP_X, 508);
    ctx.scale(1, 0.16);
    var pool = ctx.createRadialGradient(0, 0, 10, 0, 0, 330);
    pool.addColorStop(0, "rgba(255, 196, 66, " + poolA + ")");
    pool.addColorStop(1, "rgba(255, 196, 66, 0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.arc(0, 0, 330, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(0, 476, W, 5);
  }

  function drawChart(ctx) {
    ctx.fillStyle = "#3a2c18";
    ctx.fillRect(560, 72, 312, 162);
    ctx.fillStyle = "#d9c491";
    ctx.fillRect(570, 82, 292, 142);
    ctx.strokeStyle = "#7a6a45";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(570, 150);
    ctx.bezierCurveTo(640, 128, 668, 168, 724, 146);
    ctx.bezierCurveTo(772, 128, 800, 158, 862, 138);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(570, 178);
    ctx.bezierCurveTo(660, 160, 740, 190, 862, 168);
    ctx.stroke();
    // Dashed sailing route.
    ctx.strokeStyle = "rgba(122, 60, 40, 0.8)";
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(596, 200);
    ctx.bezierCurveTo(680, 150, 760, 190, 836, 108);
    ctx.stroke();
    ctx.setLineDash([]);
    // Compass rose.
    ctx.strokeStyle = "#7a6a45";
    ctx.beginPath();
    ctx.arc(824, 116, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(824, 99);
    ctx.lineTo(824, 133);
    ctx.moveTo(807, 116);
    ctx.lineTo(841, 116);
    ctx.stroke();
    ctx.fillStyle = "#7a3a2a";
    ctx.beginPath();
    ctx.arc(836, 108, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawProps(ctx, state) {
    // --- Shelf with jars and books, left wall. ---
    ctx.fillStyle = "#4a3418";
    ctx.fillRect(36, 150, 220, 9);
    ctx.fillRect(36, 214, 220, 9);
    ctx.fillStyle = "#33240f";
    ctx.fillRect(48, 159, 8, 14);
    ctx.fillRect(236, 159, 8, 14);
    ctx.fillRect(48, 223, 8, 14);
    ctx.fillRect(236, 223, 8, 14);
    // Jars on the top shelf: glass over amber stores.
    var jarX = [58, 104, 196];
    for (var j = 0; j < jarX.length; j++) {
      ctx.fillStyle = "rgba(214, 164, 65, 0.85)";
      roundRect(ctx, jarX[j] + 3, 122, 24, 28, 5);
      ctx.fill();
      ctx.fillStyle = "rgba(190, 215, 235, 0.35)";
      roundRect(ctx, jarX[j], 116, 30, 34, 6);
      ctx.fill();
      ctx.fillStyle = "#c8ccd4";
      ctx.fillRect(jarX[j] + 4, 110, 22, 7);
    }
    // A squat bottle beside the jars.
    ctx.fillStyle = "rgba(90, 140, 90, 0.6)";
    roundRect(ctx, 152, 120, 20, 30, 4);
    ctx.fill();
    ctx.fillRect(158, 112, 8, 9);
    // Books on the lower shelf: muted spines, one stack lying flat.
    var spines = ["#6e3a2e", "#33503a", "#54426e", "#71562a", "#3e5a74"];
    var bx = 56;
    for (var b = 0; b < spines.length; b++) {
      var bh = 34 + (b % 3) * 5;
      ctx.fillStyle = spines[b];
      ctx.fillRect(bx, 214 - bh, 15, bh);
      ctx.fillStyle = "rgba(255, 220, 150, 0.5)";
      ctx.fillRect(bx + 2, 214 - bh + 5, 11, 2);
      bx += 19;
    }
    ctx.fillStyle = "#54426e";
    ctx.fillRect(176, 206, 52, 8);
    ctx.fillStyle = "#6e3a2e";
    ctx.fillRect(182, 197, 44, 8);

    // --- Framed sea chart, wall between lamp and window. ---
    drawChart(ctx);

    // --- Rope coil on a peg, low left wall. ---
    ctx.fillStyle = "#241a10";
    ctx.fillRect(112, 306, 12, 16);
    ctx.strokeStyle = "#7a5c33";
    ctx.lineWidth = 7;
    var rr = [30, 21, 12];
    for (var q = 0; q < rr.length; q++) {
      ctx.beginPath();
      ctx.arc(118, 356, rr[q], 0, Math.PI * 2);
      ctx.stroke();
    }

    // --- Hanging lantern just left of the window: the room's
    //     excuse for its warm ambient light. ---
    ctx.strokeStyle = "#14100a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(898, 40);
    ctx.lineTo(898, 76);
    ctx.stroke();
    var lg = ctx.createRadialGradient(898, 96, 4, 898, 96, 46);
    lg.addColorStop(0, "rgba(255, 205, 100, 0.5)");
    lg.addColorStop(1, "rgba(255, 205, 100, 0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(898, 96, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffd76a";
    ctx.fillRect(890, 86, 16, 20);
    ctx.strokeStyle = "#8a6d2f";
    ctx.lineWidth = 3;
    ctx.strokeRect(888, 82, 20, 28);
    ctx.beginPath();
    ctx.moveTo(888, 82);
    ctx.lineTo(908, 82);
    ctx.moveTo(888, 110);
    ctx.lineTo(908, 110);
    ctx.stroke();
  }

  function drawWindow(ctx, state, t) {
    var x0 = 920, y0 = 40, x1 = 1260, y1 = 410;

    // Sea and sky inside the window.
    var sky = ctx.createLinearGradient(0, y0, 0, y1);
    sky.addColorStop(0, "#050d1f");
    sky.addColorStop(0.6, "#0a1c38");
    sky.addColorStop(0.6, "#0d2a4a");
    sky.addColorStop(1, "#14406a");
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

    // Moon path: a broken column of light on the water.
    ctx.fillStyle = "rgba(226, 234, 250, 0.4)";
    for (var my = 302; my < 398; my += 11) {
      var mw = 8 + 16 * Math.abs(Math.sin(my / 23));
      var mx = 1180 - mw / 2 + Math.sin(my / 31) * 5;
      ctx.fillRect(mx, my, mw, 3);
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

    // Signal panel above the window, restyled as a brass plate:
    // the captain's dots and dashes, always readable as text.
    var panelY = 8;
    ctx.fillStyle = "#2e2110";
    ctx.strokeStyle = "#b98c2e";
    ctx.lineWidth = 2;
    roundRect(ctx, x0, panelY, x1 - x0, 26, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#120c04";
    ctx.beginPath();
    ctx.arc(x0 + 9, panelY + 13, 2.2, 0, Math.PI * 2);
    ctx.arc(x1 - 9, panelY + 13, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffe9b0";
    ctx.font = "bold 16px Verdana, Geneva, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    // On the hero cover the plate carries the beat after the reply,
    // not the answer itself: the code is the logbook shot's to show.
    var signalText = state.heroCover
      ? "REPLY SENT  \u2014  COMING HOME"
      : (state.signalReplied
        ? "ANSWER: \u2014  \u2022  \u2014   \u00b7   LIGHT HER UP"
        : "SHIP SIGNALS:  \u2022 \u2022 \u2022   \u2014 \u2014 \u2014   \u2022 \u2022 \u2022");
    ctx.fillText(signalText, x0 + 16, panelY + 14);
  }

  function drawShip(ctx, state, t) {
    // Before the lamp is lit the ship creeps toward the rocks;
    // once lit, she is past them and clear.
    var shipX = state.lit ? 1150 : 1030;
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

    // The ship herself, drawn large enough to read as a character
    // in the window: lit cabin windows, a wake, a tall sail.
    ctx.save();
    ctx.translate(shipX, shipY);
    ctx.scale(1.6, 1.6);
    ctx.translate(-shipX, -shipY);

    // Wake.
    ctx.strokeStyle = "rgba(200, 225, 255, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(shipX - 60, shipY + 24);
    ctx.lineTo(shipX - 92, shipY + 30);
    ctx.moveTo(shipX - 56, shipY + 28);
    ctx.lineTo(shipX - 80, shipY + 36);
    ctx.stroke();

    // Hull.
    ctx.fillStyle = "#0a0f1c";
    ctx.beginPath();
    ctx.moveTo(shipX - 62, shipY);
    ctx.lineTo(shipX + 62, shipY);
    ctx.lineTo(shipX + 44, shipY + 22);
    ctx.lineTo(shipX - 44, shipY + 22);
    ctx.closePath();
    ctx.fill();
    // Lit cabin windows along the hull.
    ctx.fillStyle = "rgba(255, 196, 80, 0.95)";
    for (var cw = -30; cw <= 30; cw += 20) {
      ctx.fillRect(shipX + cw - 4, shipY + 6, 8, 7);
    }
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
    ctx.beginPath();
    ctx.moveTo(shipX + 22, shipY - 56);
    ctx.lineTo(shipX + 40, shipY - 46);
    ctx.lineTo(shipX + 22, shipY - 32);
    ctx.closePath();
    ctx.fill();
    // Signal lamp on the mast, blinking the captain's message.
    ctx.fillStyle = "rgba(255, 207, 110, " + blink.toFixed(2) + ")";
    ctx.beginPath();
    ctx.arc(shipX - 20, shipY - 78, 7, 0, Math.PI * 2);
    ctx.fill();

    // The captain himself, on deck by the foremast with a lantern
    // raised — the NPC as a figure, not just a name in the dialogue
    // band (v3). He shows once he is part of the story: his signal
    // answered, or the lamp lit and his ship safe.
    if (state.lit || state.signalReplied) {
      var capX = shipX - 31, capY = shipY; // feet on the deck line
      // v3.1: drawn ~1.85x up about his feet on the deck, so he
      // reads as a small figure with a raised lantern, not a dot.
      ctx.save();
      ctx.translate(capX, capY);
      ctx.scale(1.85, 1.85);
      ctx.translate(-capX, -capY);
      // Lantern glow first, so the figure stands inside it.
      var capGlow = ctx.createRadialGradient(
        capX - 9, capY - 17, 1, capX - 9, capY - 17, 16);
      capGlow.addColorStop(0, "rgba(255, 207, 110, 0.6)");
      capGlow.addColorStop(1, "rgba(255, 207, 110, 0)");
      ctx.fillStyle = capGlow;
      ctx.beginPath();
      ctx.arc(capX - 9, capY - 17, 16, 0, Math.PI * 2);
      ctx.fill();
      // Coat and legs, a dark figure cut by lantern light.
      ctx.fillStyle = "#131c2e";
      ctx.fillRect(capX - 3, capY - 13, 6, 13);
      // Head with a pale face.
      ctx.fillStyle = "#eec39b";
      ctx.beginPath();
      ctx.arc(capX, capY - 16, 3, 0, Math.PI * 2);
      ctx.fill();
      // Cap.
      ctx.fillStyle = "#0a0f1c";
      ctx.fillRect(capX - 3.5, capY - 19.5, 7, 2.5);
      // Raised arm toward the lantern.
      ctx.strokeStyle = "#131c2e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(capX - 1, capY - 12);
      ctx.lineTo(capX - 8, capY - 16);
      ctx.stroke();
      // The lantern in his hand.
      ctx.fillStyle = "#ffd76a";
      ctx.fillRect(capX - 10.5, capY - 19, 3.5, 4.5);
      ctx.strokeStyle = "#8a6d2f";
      ctx.lineWidth = 1;
      ctx.strokeRect(capX - 10.5, capY - 19, 3.5, 4.5);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawLamp(ctx, state, t) {
    var cx = LAMP_X, cy = LAMP_Y;

    // Pedestal.
    ctx.fillStyle = "#1a2436";
    ctx.fillRect(330, 330, 140, 150);
    ctx.fillStyle = "#2b3a55";
    ctx.fillRect(318, 318, 164, 16);
    ctx.fillStyle = "#c98f1b";
    ctx.fillRect(318, 330, 164, 4);

    // The lamp's own pool of light, growing with its state.
    var glowR = state.lit ? 320 : (state.oiled ? 210 : 150);
    var glowA = state.lit ? 0.5 : (state.oiled ? 0.22 : 0.11);
    var glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, glowR);
    glow.addColorStop(0, "rgba(255, 196, 66, " + glowA + ")");
    glow.addColorStop(1, "rgba(255, 196, 66, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
    ctx.fill();

    // --- Fresnel lens ---
    // Brass finial and top housing.
    var brass = ctx.createLinearGradient(cx - 82, 0, cx + 82, 0);
    brass.addColorStop(0, "#8a6d2f");
    brass.addColorStop(0.5, "#d9a94f");
    brass.addColorStop(1, "#8a6d2f");
    ctx.fillStyle = brass;
    ctx.fillRect(cx - 7, cy - 112, 14, 10);
    ctx.beginPath();
    ctx.arc(cx, cy - 114, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 84, cy - 102);
    ctx.lineTo(cx + 84, cy - 102);
    ctx.lineTo(cx + 68, cy - 76);
    ctx.lineTo(cx - 68, cy - 76);
    ctx.closePath();
    ctx.fill();

    // Glass body: a barrel of vertical prisms in three tiers.
    var glass = ctx.createLinearGradient(0, cy - 76, 0, cy + 76);
    if (state.lit) {
      glass.addColorStop(0, "#ffe08a");
      glass.addColorStop(0.5, "#ffd76a");
      glass.addColorStop(1, "#f0ac3c");
    } else if (state.oiled) {
      glass.addColorStop(0, "#d9b264");
      glass.addColorStop(0.5, "#caa14e");
      glass.addColorStop(1, "#a87f33");
    } else {
      glass.addColorStop(0, "#6e6250");
      glass.addColorStop(0.5, "#5d5138");
      glass.addColorStop(1, "#47402c");
    }
    ctx.fillStyle = glass;
    roundRect(ctx, cx - 78, cy - 76, 156, 152, 26);
    ctx.fill();

    // The prisms: vertical bars, each with a lit left edge.
    var barFill = state.lit ? "rgba(255, 240, 190, 0.5)"
      : (state.oiled ? "rgba(255, 230, 160, 0.32)" : "rgba(220, 210, 180, 0.16)");
    var edgeFill = state.lit ? "rgba(255, 255, 240, 0.9)"
      : (state.oiled ? "rgba(255, 244, 200, 0.65)" : "rgba(230, 225, 205, 0.35)");
    for (var i = 0; i < 7; i++) {
      var bx = cx - 66 + i * 20;
      ctx.fillStyle = barFill;
      roundRect(ctx, bx, cy - 68, 13, 136, 6);
      ctx.fill();
      ctx.fillStyle = edgeFill;
      ctx.fillRect(bx + 2, cy - 62, 3, 124);
    }

    // Central core: the flame heart of the lens.
    ctx.fillStyle = state.lit ? "#fff6d8" : (state.oiled ? "#ffe9a8" : "#77694e");
    ctx.beginPath();
    ctx.ellipse(cx, cy, 15, 50, 0, 0, Math.PI * 2);
    ctx.fill();
    if (state.lit) {
      ctx.fillStyle = "rgba(255, 246, 216, 0.5)";
      ctx.beginPath();
      ctx.ellipse(cx, cy, 26, 62, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Brass bands between the tiers, and the base housing.
    ctx.fillStyle = brass;
    ctx.fillRect(cx - 82, cy - 78, 164, 9);
    ctx.fillRect(cx - 82, cy - 5, 164, 8);
    ctx.fillRect(cx - 82, cy + 68, 164, 9);
    ctx.beginPath();
    ctx.moveTo(cx - 68, cy + 77);
    ctx.lineTo(cx + 68, cy + 77);
    ctx.lineTo(cx + 84, cy + 103);
    ctx.lineTo(cx - 84, cy + 103);
    ctx.closePath();
    ctx.fill();

    // Oil streak: visible proof the lamp was oiled.
    if (state.oiled) {
      ctx.strokeStyle = "rgba(255, 207, 110, 0.9)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx + 52, cy + 62);
      ctx.quadraticCurveTo(cx + 74, cy + 96, cx + 54, cy + 128);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 207, 110, 0.9)";
      ctx.beginPath();
      ctx.arc(cx + 54, cy + 132, 6, 0, Math.PI * 2);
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
    // A warm halo once the crank has turned: it did its work.
    if (state.crankTurned) {
      var cg = ctx.createRadialGradient(cx, cy, 6, cx, cy, 74);
      cg.addColorStop(0, "rgba(255, 196, 66, 0.3)");
      cg.addColorStop(1, "rgba(255, 196, 66, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cy, 74, 0, Math.PI * 2);
      ctx.fill();
    }
    // Wall bracket.
    ctx.fillStyle = "#2b3a55";
    ctx.fillRect(cx - 12, cy - 70, 24, 78);
    ctx.fillStyle = "#c98f1b";
    ctx.fillRect(cx - 12, cy - 70, 24, 5);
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
    // An oily sheen on the rim once the crank has been oiled.
    if (state.crankOiled && !state.crankTurned) {
      ctx.strokeStyle = "rgba(255, 220, 140, 0.75)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 34, -2.4, -1.2);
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
    // Open logbook on the desk, with a gilt page edge.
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
    ctx.strokeStyle = "#c9a44e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(730, 470);
    ctx.lineTo(850, 470);
    ctx.stroke();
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
    // Ink pot and quill at the desk's right end.
    ctx.fillStyle = "#101623";
    ctx.fillRect(862, 456, 14, 14);
    ctx.strokeStyle = "#e8e0c8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(869, 456);
    ctx.quadraticCurveTo(878, 440, 888, 438);
    ctx.stroke();
  }

  function drawBeam(ctx, state, t) {
    if (!state.lit) { return; }
    var cx = LAMP_X, cy = LAMP_Y;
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
    // A wider, fainter outer cone.
    var g2 = ctx.createLinearGradient(cx, cy, 1260, cy + 60);
    g2.addColorStop(0, "rgba(255, 214, 106, " + (0.16 * flicker).toFixed(3) + ")");
    g2.addColorStop(1, "rgba(255, 214, 106, 0)");
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.moveTo(cx + 60, cy - 80);
    ctx.lineTo(1260, cy - 190);
    ctx.lineTo(1260, cy + 280);
    ctx.lineTo(cx + 60, cy + 80);
    ctx.closePath();
    ctx.fill();

    // v3.1: the beam bleaches the sea chart it crosses. Redraw the
    // chart at partial alpha over the beam so its paper tone and
    // lines survive — the wash eases by roughly a third while the
    // beam itself stays strong.
    ctx.save();
    ctx.globalAlpha = 0.4;
    drawChart(ctx);
    ctx.restore();
  }

  function drawLogbookPanel(ctx, state) {
    if (!state.logbookOpen) { return; }
    var x = 650, y = 58, w = 252, h = 244;
    ctx.save();
    // Aged paper: warm cream, a darker worn edge, tea stains and a
    // coffee ring, a red wax seal in the corner.
    ctx.fillStyle = "#ecdcb2";
    ctx.strokeStyle = "#8a6d2f";
    ctx.lineWidth = 3;
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(150, 118, 62, 0.55)";
    ctx.lineWidth = 1.5;
    roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 6);
    ctx.stroke();
    ctx.fillStyle = "rgba(160, 120, 60, 0.16)";
    ctx.beginPath();
    ctx.ellipse(x + 52, y + 52, 34, 20, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + w - 44, y + h - 92, 26, 15, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(140, 100, 50, 0.4)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + w - 34, y + 44, 15, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#3a2c14";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = "bold 21px Georgia, serif";
    ctx.fillText("LOGBOOK", x + 18, y + 38);
    ctx.font = "italic 17px Georgia, serif";
    ctx.fillText("Signal code — 7th night", x + 18, y + 66);
    ctx.font = "bold 19px Georgia, serif";
    ctx.fillStyle = "#1a2c4d";
    ctx.fillText("Ship signals: S O S", x + 18, y + 100);
    ctx.font = "20px Georgia, serif";
    ctx.fillText("\u2022 \u2022 \u2022  \u2014 \u2014 \u2014  \u2022 \u2022 \u2022", x + 18, y + 130);
    ctx.font = "bold 19px Georgia, serif";
    ctx.fillText("Our answer:", x + 18, y + 166);
    ctx.font = "bold 24px Georgia, serif";
    ctx.fillText("\u2014   \u2022   \u2014", x + 18, y + 200);
    // A hand-drawn squiggle under the answer: somebody underlined
    // it in a hurry, long ago.
    ctx.strokeStyle = "rgba(58, 44, 20, 0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 18, y + 210);
    for (var sx = 0; sx <= 96; sx += 8) {
      ctx.lineTo(x + 18 + sx, y + 210 + Math.sin(sx / 7) * 2);
    }
    ctx.stroke();
    ctx.font = "italic 16px Georgia, serif";
    ctx.fillStyle = "#3a2c14";
    ctx.fillText("Light only after oil and crank.", x + 18, y + 234);

    // Wax seal.
    ctx.fillStyle = "#8e2f26";
    ctx.beginPath();
    ctx.arc(x + w - 26, y + h - 24, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 210, 190, 0.6)";
    ctx.beginPath();
    ctx.arc(x + w - 26, y + h - 24, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawVignette(ctx) {
    var v = ctx.createRadialGradient(640, 270, 360, 640, 270, 920);
    v.addColorStop(0, "rgba(2, 6, 14, 0)");
    v.addColorStop(1, "rgba(2, 6, 14, 0.44)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, SCENE_H);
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
    drawWall(ctx, state);
    drawProps(ctx, state);
    drawWindow(ctx, state, t);
    drawLamp(ctx, state, t);
    drawCrank(ctx, state);
    drawDesk(ctx, state);
    drawVignette(ctx);
  }

  return {
    drawBackground: drawBackground,
    drawBeam: drawBeam,
    drawLogbookPanel: drawLogbookPanel
  };
})();
