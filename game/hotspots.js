/* hotspots.js — the three hotspots: lens lamp, rusted crank, logbook.
   v2 repaint: the debug-style gold rings and black pill labels are
   gone. Each hotspot object carries a soft amber glow halo of its
   own, and a small BRASS PLAQUE — a dark brass plate with screw
   heads and engraved-feeling light lettering — that names the
   object and its current state (DRY / READY / LIT, RUSTED / OILED /
   TURNED, READ THE CODE / CODE KNOWN).
   v3: the plaques no longer sit in a row on the floorboards. Each
   is mounted ON its object: the lamp's is screwed to the front of
   the pedestal, the logbook's hangs on the front of the desk, and
   the crank's stands on a short post at the wheel's base. The text
   is shortened (LAMP / CRANK / LOG) so the plates stay small.
   Hover only brightens the halo and changes the cursor. */

var LighthouseHotspots = (function () {

  // Positions are in canvas pixels (1280x720), scene area y < 560.
  // plaque.stemFrom is the y the mounting stem starts from (the
  // object the plate belongs to); lamp and logbook plates sit flush
  // on their furniture, so their stems are invisible.
  var HOTSPOTS = [
    { id: "lamp",    name: "LAMP",   x: 400, y: 215, r: 108,
      plaque: { mode: "center", x: 400, y: 418, stemFrom: 418 } },
    { id: "crank",   name: "CRANK",  x: 622, y: 448, r: 52,
      plaque: { mode: "center", x: 622, y: 520, stemFrom: 484 } },
    { id: "logbook", name: "LOG",    x: 782, y: 452, r: 56,
      plaque: { mode: "center", x: 790, y: 486, stemFrom: 482 } }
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

  // Draw halo + brass plaque for one hotspot.
  function drawOne(ctx, state, hotspot, hovered, t) {
    var pulse = 0.6 + 0.4 * Math.sin(t / 450 + hotspot.x);
    ctx.save();

    // The object's own amber glow halo.
    var haloR = hotspot.r + 30;
    var haloA = (hovered ? 0.30 : 0.16) * pulse + 0.06;
    var halo = ctx.createRadialGradient(
      hotspot.x, hotspot.y, hotspot.r * 0.35,
      hotspot.x, hotspot.y, haloR);
    halo.addColorStop(0, "rgba(255, 181, 46, " + haloA.toFixed(3) + ")");
    halo.addColorStop(1, "rgba(255, 181, 46, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(hotspot.x, hotspot.y, haloR, 0, Math.PI * 2);
    ctx.fill();

    // The brass plaque: plate, screws, engraved lettering.
    var text = labelText(state, hotspot);
    ctx.font = "bold 17px Verdana, Geneva, sans-serif";
    var tw = ctx.measureText(text).width;
    var w = tw + 30;
    var h = 30;
    var lx;
    if (hotspot.plaque.mode === "right") {
      lx = hotspot.plaque.x - w;
    } else if (hotspot.plaque.mode === "left") {
      lx = hotspot.plaque.x;
    } else {
      lx = hotspot.plaque.x - w / 2;
    }
    var ly = hotspot.plaque.y;

    // The mounting stem: from the object down to its plate (the
    // crank's plate stands on a post at the wheel's base).
    ctx.strokeStyle = "rgba(20, 14, 6, 0.8)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(hotspot.plaque.x, hotspot.plaque.stemFrom);
    ctx.lineTo(hotspot.plaque.x, ly);
    ctx.stroke();

    var plate = ctx.createLinearGradient(lx, ly, lx, ly + h);
    plate.addColorStop(0, "#5a4218");
    plate.addColorStop(0.5, "#3d2c10");
    plate.addColorStop(1, "#2c2008");
    ctx.fillStyle = plate;
    ctx.strokeStyle = hovered ? "#e8b64c" : "#b98c2e";
    ctx.lineWidth = 2;
    roundRect(ctx, lx, ly, w, h, 5);
    ctx.fill();
    ctx.stroke();
    // Screw heads.
    ctx.fillStyle = "#120c04";
    ctx.beginPath();
    ctx.arc(lx + 9, ly + h / 2, 2.4, 0, Math.PI * 2);
    ctx.arc(lx + w - 9, ly + h / 2, 2.4, 0, Math.PI * 2);
    ctx.fill();
    // Engraved lettering: a dark cut above, the light face below.
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
    ctx.fillText(text, lx + 15, ly + h / 2 - 1);
    ctx.fillStyle = "#ffe9b0";
    ctx.fillText(text, lx + 15, ly + h / 2 + 1);
    ctx.restore();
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
