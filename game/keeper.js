/* keeper.js — the lighthouse keeper, rebuilt for the v2 repaint:
   drawn at 1.28 scale so he stands about 28% of the frame height,
   with a readable face (skin, eyes, a grey-white beard), a peaked
   cap, brass buttons down his coat, and an amber rim light on the
   side he faces — in the story shots he always faces the lamp, so
   the lamp's light cuts his dark figure out of the dark room.
   Poses: 'idle', 'pour' (tilting the oil can, stream visible),
   'card' (holding the code card out), 'raise' (arm up at the lit
   lamp). Walking stays deliberately simple: a straight lerp to the
   target in at most 0.5 seconds, two leg poses, no pathfinding. */

var LighthouseKeeper = (function () {

  var WALK_MS = 450;
  var SCALE = 1.28;

  function freshKeeper(x, y) {
    return {
      x: x, y: y,            // feet position, canvas pixels
      targetX: x, targetY: y,
      fromX: x, fromY: y,
      walkStart: 0,
      walking: false,
      facing: 1,             // 1 = right, -1 = left
      holding: null,         // 'oil' | 'card' | null, drawn in hand
      pose: "idle"           // 'idle' | 'pour' | 'card' | 'raise'
    };
  }

  function walkTo(keeper, x, y, now) {
    if (x === keeper.x && y === keeper.y) { return; }
    keeper.fromX = keeper.x;
    keeper.fromY = keeper.y;
    keeper.targetX = x;
    keeper.targetY = y;
    keeper.walkStart = now;
    keeper.walking = true;
    keeper.facing = (x < keeper.x) ? -1 : 1;
  }

  // Advance the lerp. Call every frame; snaps to the target on time.
  function update(keeper, now) {
    if (!keeper.walking) { return; }
    var k = (now - keeper.walkStart) / WALK_MS;
    if (k >= 1) {
      keeper.x = keeper.targetX;
      keeper.y = keeper.targetY;
      keeper.walking = false;
      return;
    }
    keeper.x = keeper.fromX + (keeper.targetX - keeper.fromX) * k;
    keeper.y = keeper.fromY + (keeper.targetY - keeper.fromY) * k;
  }

  // Pose 0: legs together. Pose 1: one leg forward, one back.
  function legPose(keeper, now) {
    if (!keeper.walking) { return 0; }
    return Math.floor(now / 140) % 2;
  }

  // The oil can, drawn centred at (0,0), tilted by `tilt` radians.
  function drawOilCan(ctx, tilt) {
    ctx.save();
    ctx.rotate(tilt);
    ctx.fillStyle = "#c98f1b";
    ctx.fillRect(-11, -13, 22, 27);
    ctx.fillStyle = "#ffcf6e";
    ctx.fillRect(-11, -13, 22, 5);
    ctx.fillStyle = "#8a6d2f";
    ctx.fillRect(-4, -19, 8, 6);
    // Spout, leaning out of the top corner.
    ctx.strokeStyle = "#c98f1b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(9, -10);
    ctx.lineTo(19, -18);
    ctx.stroke();
    ctx.restore();
  }

  // The signal code card, drawn centred at (0,0): cream paper with
  // the long-short-long answer printed on it.
  function drawCodeCard(ctx) {
    ctx.fillStyle = "#f2e3c0";
    ctx.fillRect(-13, -17, 26, 34);
    ctx.strokeStyle = "#8a6d2f";
    ctx.lineWidth = 2;
    ctx.strokeRect(-13, -17, 26, 34);
    ctx.fillStyle = "#1a2c4d";
    ctx.fillRect(-9, -9, 11, 4);
    ctx.beginPath();
    ctx.arc(7, -7, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-9, 3, 11, 4);
  }

  function draw(ctx, keeper, now) {
    var x = keeper.x;
    var y = keeper.y;
    var p = legPose(keeper, now);
    var bob = keeper.walking ? Math.abs(Math.sin(now / 140)) * 3 : 0;
    var poseName = keeper.pose || "idle";

    ctx.save();
    ctx.translate(x, y - bob);
    // Local +x always points the way he faces, so the rim light and
    // the working arm are drawn on the same side in every pose.
    // keeper.scale overrides SCALE for staged shots (the hero cover
    // brings him closer to the viewer); live play never sets it.
    var S = keeper.scale || SCALE;
    ctx.scale(S * keeper.facing, S);

    // Shadow.
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.ellipse(0, 2, 36, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs: two poses only.
    ctx.fillStyle = "#26334c";
    if (p === 0) {
      ctx.fillRect(-14, -58, 11, 58);
      ctx.fillRect(3, -58, 11, 58);
    } else {
      ctx.save();
      ctx.translate(-8, -58);
      ctx.rotate(0.22);
      ctx.fillRect(-5, 0, 11, 58);
      ctx.restore();
      ctx.save();
      ctx.translate(8, -58);
      ctx.rotate(-0.22);
      ctx.fillRect(-5, 0, 11, 58);
      ctx.restore();
    }
    // Boots.
    ctx.fillStyle = "#0d0a06";
    ctx.fillRect(-16, -4, 15, 5);
    ctx.fillRect(2, -4, 15, 5);

    // Long coat. v3 contrast pass: a lighter steel-navy than v2, so
    // the coat separates from the navy wall behind him.
    ctx.fillStyle = "#354e75";
    ctx.beginPath();
    ctx.moveTo(-22, -118);
    ctx.lineTo(22, -118);
    ctx.lineTo(27, 2);
    ctx.lineTo(-27, 2);
    ctx.closePath();
    ctx.fill();
    // Coat front and belt.
    ctx.strokeStyle = "rgba(10, 16, 28, 0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -116);
    ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.fillStyle = "#14100a";
    ctx.fillRect(-24, -62, 48, 7);
    ctx.fillStyle = "#d9a441";
    ctx.fillRect(-4, -62, 9, 7);
    // Brass buttons.
    ctx.fillStyle = "#e8b64c";
    var by;
    for (by = -108; by <= -72; by += 12) {
      ctx.beginPath();
      ctx.arc(5, by, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Back arm: always down at his side.
    ctx.fillStyle = "#2e4470";
    ctx.save();
    ctx.translate(-20, -116);
    ctx.rotate(-0.1);
    ctx.fillRect(-5, 0, 11, 46);
    ctx.restore();
    ctx.fillStyle = "#eec39b";
    ctx.beginPath();
    ctx.arc(-22, -68, 5, 0, Math.PI * 2);
    ctx.fill();

    // Working arm and whatever the pose puts in its hand. The arm
    // pivots at the shoulder (19, -116); its hand ends 46px along.
    ctx.save();
    ctx.translate(19, -116);
    if (poseName === "pour") {
      ctx.rotate(-2.0);
    } else if (poseName === "card") {
      ctx.rotate(-1.35);
    } else if (poseName === "raise") {
      ctx.rotate(-2.95);
    } else {
      ctx.rotate(0.12);
    }
    ctx.fillStyle = "#3a5680";
    ctx.fillRect(-5, 0, 11, 46);
    ctx.fillStyle = "#eec39b";
    ctx.beginPath();
    ctx.arc(0, 48, 5, 0, Math.PI * 2);
    ctx.fill();
    if (poseName === "pour") {
      ctx.save();
      ctx.translate(4, 56);
      drawOilCan(ctx, 0.95);
      ctx.restore();
      // The oil stream: a bright arc and falling droplets leaving
      // the can's spout toward the lamp.
      ctx.strokeStyle = "rgba(255, 207, 110, 0.95)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(16, 44);
      ctx.quadraticCurveTo(34, 52, 40, 74);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 207, 110, 0.95)";
      ctx.beginPath();
      ctx.arc(42, 82, 3.4, 0, Math.PI * 2);
      ctx.arc(38, 66, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (poseName === "card") {
      ctx.save();
      ctx.translate(2, 62);
      drawCodeCard(ctx);
      ctx.restore();
    } else if (poseName === "idle" && keeper.holding === "oil") {
      ctx.save();
      ctx.translate(2, 60);
      drawOilCan(ctx, 0);
      ctx.restore();
    } else if (poseName === "idle" && keeper.holding === "card") {
      ctx.save();
      ctx.translate(2, 60);
      ctx.rotate(-0.15);
      drawCodeCard(ctx);
      ctx.restore();
    }
    ctx.restore();

    // Head: skin, eyes, a grey-white beard a man grows at a light.
    ctx.fillStyle = "#eec39b";
    ctx.beginPath();
    ctx.arc(0, -138, 15, 0, Math.PI * 2);
    ctx.fill();
    // Beard.
    ctx.fillStyle = "#eae4d4";
    ctx.beginPath();
    ctx.moveTo(-11, -133);
    ctx.quadraticCurveTo(-12, -114, 0, -106);
    ctx.quadraticCurveTo(12, -114, 11, -133);
    ctx.quadraticCurveTo(0, -124, -11, -133);
    ctx.closePath();
    ctx.fill();
    // Eyes and brows, low on the face so the cap's brass band
    // (which ends at -141) never strikes through them.
    ctx.fillStyle = "#1c2436";
    ctx.beginPath();
    ctx.arc(-5, -135, 1.9, 0, Math.PI * 2);
    ctx.arc(6, -135, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8a7a68";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -139);
    ctx.lineTo(-2, -139);
    ctx.moveTo(3, -139);
    ctx.lineTo(9, -139);
    ctx.stroke();
    // Peaked cap, brim toward the way he faces.
    ctx.fillStyle = "#16233c";
    ctx.beginPath();
    ctx.arc(0, -143, 16, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-2, -145, 24, 5);
    ctx.fillStyle = "#c98f1b";
    ctx.fillRect(-16, -144, 32, 3);

    // Amber rim light down the facing edge: coat, arm side and cap.
    // v3: a soft wide pass under a bright core line, so the cut of
    // light reads even at contact-sheet thumbnail size.
    ctx.strokeStyle = "rgba(255, 176, 66, 0.35)";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(23, -114);
    ctx.lineTo(27, -2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 196, 96, 0.95)";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(23, -114);
    ctx.lineTo(27, -2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -143, 16, -0.5, 0.7);
    ctx.stroke();
    // A warm edge on the face's lit side too.
    ctx.beginPath();
    ctx.arc(0, -138, 15, -0.6, 0.6);
    ctx.stroke();

    ctx.restore();
  }

  return {
    freshKeeper: freshKeeper,
    walkTo: walkTo,
    update: update,
    draw: draw,
    WALK_MS: WALK_MS
  };
})();
