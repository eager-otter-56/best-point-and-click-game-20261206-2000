/* keeper.js — the lighthouse keeper: silhouette-readable (peaked cap,
   long coat), drawn in canvas vector art. Walking is deliberately
   simple: a straight lerp to the target in at most 0.5 seconds, with
   exactly two leg poses that alternate while moving. No pathfinding. */

var LighthouseKeeper = (function () {

  var WALK_MS = 450;

  function freshKeeper(x, y) {
    return {
      x: x, y: y,            // feet position, canvas pixels
      targetX: x, targetY: y,
      fromX: x, fromY: y,
      walkStart: 0,
      walking: false,
      facing: 1,             // 1 = right, -1 = left
      holding: null         // 'oil' | 'card' | null, drawn in hand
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
  function pose(keeper, now) {
    if (!keeper.walking) { return 0; }
    return Math.floor(now / 140) % 2;
  }

  function draw(ctx, keeper, now) {
    var x = keeper.x;
    var y = keeper.y;
    var p = pose(keeper, now);
    var bob = keeper.walking ? Math.abs(Math.sin(now / 140)) * 3 : 0;
    var f = keeper.facing;

    ctx.save();
    ctx.translate(x, y - bob);

    // Shadow.
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.ellipse(0, 2, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs: two poses only.
    ctx.fillStyle = "#1c2436";
    if (p === 0) {
      ctx.fillRect(-14, -58, 11, 58);
      ctx.fillRect(3, -58, 11, 58);
    } else {
      ctx.save();
      ctx.translate(-8, -58);
      ctx.rotate(0.22 * f);
      ctx.fillRect(-5, 0, 11, 58);
      ctx.restore();
      ctx.save();
      ctx.translate(8, -58);
      ctx.rotate(-0.22 * f);
      ctx.fillRect(-5, 0, 11, 58);
      ctx.restore();
    }

    // Long coat.
    ctx.fillStyle = "#2b3a55";
    ctx.beginPath();
    ctx.moveTo(-22, -58);
    ctx.lineTo(22, -58);
    ctx.lineTo(26, 2);
    ctx.lineTo(-26, 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#c98f1b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.lineTo(0, 0);
    ctx.stroke();

    // Arms; right arm reaches forward when holding something.
    ctx.fillStyle = "#2b3a55";
    ctx.fillRect(-30, -118, 11, 46);
    ctx.save();
    ctx.translate(19, -118);
    ctx.rotate(keeper.holding ? -0.9 * f : 0.12 * f);
    ctx.fillRect(-5, 0, 11, 46);
    ctx.restore();

    // Head.
    ctx.fillStyle = "#e8c39a";
    ctx.beginPath();
    ctx.arc(0, -138, 15, 0, Math.PI * 2);
    ctx.fill();
    // Beard.
    ctx.fillStyle = "#d8d2c4";
    ctx.beginPath();
    ctx.moveTo(-10, -130);
    ctx.lineTo(10, -130);
    ctx.lineTo(0, -112);
    ctx.closePath();
    ctx.fill();
    // Peaked cap.
    ctx.fillStyle = "#16233c";
    ctx.beginPath();
    ctx.arc(0, -142, 16, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-17, -144, 34, 5);
    ctx.fillStyle = "#c98f1b";
    ctx.fillRect(-17, -140, 34, 2);

    // Held item, drawn in the reaching hand.
    if (keeper.holding === "oil") {
      ctx.fillStyle = "#c98f1b";
      ctx.fillRect(24 * f, -108, 22, 26);
      ctx.fillStyle = "#ffcf6e";
      ctx.fillRect(24 * f, -108, 22, 5);
    } else if (keeper.holding === "card") {
      ctx.fillStyle = "#f2e3c0";
      ctx.fillRect(22 * f, -112, 16, 22);
      ctx.fillStyle = "#1a2c4d";
      ctx.fillRect(25 * f, -108, 10, 3);
      ctx.fillRect(25 * f, -101, 10, 3);
    }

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
