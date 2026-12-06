/* hotspots.js — the three hotspots: lens lamp, rusted crank, logbook.
   Each one is ALWAYS drawn with a glowing amber ring and a name label
   that carries its current state (DRY / READY, RUSTED / OILED /
   TURNED, READ THE CODE / CODE KNOWN), because a still screenshot
   cannot show a hover. Hover only enlarges the ring and changes the
   cursor; the hotspot is readable without it. */

var LighthouseHotspots = (function () {

  // Positions are in canvas pixels (1280x720), scene area y < 560.
  // labelAnchor keeps the two low labels from colliding: the crank's
  // label ends at the crank, the logbook's starts at the logbook.
  var HOTSPOTS = [
    { id: "lamp",    name: "LENS LAMP",    x: 400, y: 205, r: 108, labelAnchor: "center" },
    { id: "crank",   name: "CRANK",        x: 622, y: 448, r: 52,  labelAnchor: "right" },
    { id: "logbook", name: "LOGBOOK",      x: 782, y: 452, r: 56,  labelAnchor: "left" }
  ];

  function stateLabel(state, hotspot) {
    if (hotspot.id === "lamp") {
      return LighthousePuzzles.lampLabel(state);
    }
    if (hotspot.id === "crank") {
      return LighthousePuzzles.crankLabel(state);
    }
    return LighthousePuzzles.logbookLabel(state);
  }

  function labelText(state, hotspot) {
    if (hotspot.id === "crank" && !state.crankTurned && !state.crankOiled) {
      return "RUSTED CRANK \u2014 needs oil";
    }
    return hotspot.name + " \u2014 " + stateLabel(state, hotspot);
  }

  function hitAt(x, y) {
    for (var i = 0; i < HOTSPOTS.length; i++) {
      var h = HOTSPOTS[i];
      var dx = x - h.x;
      var dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) { return h; }
    }
    return null;
  }

  // Draw ring + label for one hotspot. `hovered` only thickens the ring.
  function drawOne(ctx, state, hotspot, hovered, t) {
    var pulse = 0.55 + 0.25 * Math.sin(t / 450 + hotspot.x);
    var ringR = hotspot.r + (hovered ? 6 : 0);
    ctx.save();
    ctx.strokeStyle = "rgba(255, 181, 46, " + pulse.toFixed(3) + ")";
    ctx.lineWidth = hovered ? 5 : 3;
    ctx.beginPath();
    ctx.arc(hotspot.x, hotspot.y, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 207, 110, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(hotspot.x, hotspot.y, ringR + 7, 0, Math.PI * 2);
    ctx.stroke();

    // Label pill under the ring, anchored so neighbours never collide.
    var text = labelText(state, hotspot);
    ctx.font = "bold 19px Verdana, Geneva, sans-serif";
    var w = ctx.measureText(text).width;
    var lx;
    if (hotspot.labelAnchor === "right") {
      lx = hotspot.x - w - 10;
    } else if (hotspot.labelAnchor === "left") {
      lx = hotspot.x;
    } else {
      lx = hotspot.x - w / 2 - 10;
    }
    var ly = hotspot.y + hotspot.r + 10;
    if (ly + 30 > 556) { ly = hotspot.y - hotspot.r - 42; }
    ctx.fillStyle = "rgba(6, 13, 29, 0.88)";
    ctx.strokeStyle = "#ffb52e";
    ctx.lineWidth = 1.5;
    roundRect(ctx, lx, ly, w + 20, 30, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffcf6e";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(text, lx + 10, ly + 16);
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

  function drawAll(ctx, state, hoveredId, t) {
    for (var i = 0; i < HOTSPOTS.length; i++) {
      drawOne(ctx, state, HOTSPOTS[i], HOTSPOTS[i].id === hoveredId, t);
    }
  }

  return {
    list: HOTSPOTS,
    hitAt: hitAt,
    labelText: labelText,
    drawAll: drawAll
  };
})();
