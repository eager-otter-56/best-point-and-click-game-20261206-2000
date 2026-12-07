/* main.js — boot, game loop, state machine, deterministic shots.
   The game is one lamp-room scene. Click a hotspot to use it; pick an
   inventory item first to use it on a hotspot. The keeper walks to
   what you click (a short lerp, never more than half a second), but
   the answer — the line, the sound, the state change — comes at once.
   ?shot=cover|start|oil|signal|end&seed=1 draws one fixed state
   directly, so screenshots are deterministic per shot. */

(function () {
  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");

  var state = LighthousePuzzles.freshState();
  var keeper = LighthouseKeeper.freshKeeper(510, 500);
  var hoveredId = null;

  // The oil shot uses a closer camera on the scene area only: a
  // scale about the lamp-room floor line. The dialogue and inventory
  // bands are DOM and are never scaled; live play never zooms.
  // v3: 1.15 instead of 1.25, so the lamp's finial stays in frame
  // and the ship is not cut off at the right edge.
  var shotZoom = false;
  var ZOOM_S = 1.15, ZOOM_CX = 430, ZOOM_CY = 560;

  var WALK_SPOTS = {
    lamp: { x: 510, y: 500 },
    crank: { x: 690, y: 500 },
    logbook: { x: 600, y: 500 }
  };

  function setDialogue(line) {
    var speaker = document.getElementById("speaker");
    var text = document.getElementById("dialogue-text");
    if (speaker) { speaker.textContent = line.speaker; }
    if (text) { text.textContent = line.text; }
  }

  function playSound(name) {
    if (!name) { return; }
    var fn = LighthouseAudio[name];
    if (typeof fn === "function") { fn(); }
  }

  function render(t) {
    ctx.save();
    if (shotZoom) {
      ctx.translate(ZOOM_CX, ZOOM_CY);
      ctx.scale(ZOOM_S, ZOOM_S);
      ctx.translate(-ZOOM_CX, -ZOOM_CY);
    }
    LighthouseScene.drawBackground(ctx, state, t);
    LighthouseKeeper.draw(ctx, keeper, t);
    LighthouseScene.drawBeam(ctx, state, t);
    LighthouseScene.drawLogbookPanel(ctx, state);
    LighthouseHotspots.drawAll(ctx, state, hoveredId, t);
    ctx.restore();
  }

  function loop(t) {
    LighthouseKeeper.update(keeper, t);
    render(t);
    window.requestAnimationFrame(loop);
  }

  // Apply one puzzle outcome: line to the band, sound, band refresh.
  function applyOutcome(outcome) {
    if (!outcome) { return; }
    if (outcome.line) { setDialogue(outcome.line); }
    playSound(outcome.sound);
    LighthouseInventory.render(state);
    keeper.holding = state.selectedItem;
  }

  function onCanvasClick(ev) {
    var rect = canvas.getBoundingClientRect();
    var x = (ev.clientX - rect.left) * (canvas.width / rect.width);
    var y = (ev.clientY - rect.top) * (canvas.height / rect.height);
    if (shotZoom) {
      x = ZOOM_CX + (x - ZOOM_CX) / ZOOM_S;
      y = ZOOM_CY + (y - ZOOM_CY) / ZOOM_S;
    }

    var hotspot = LighthouseHotspots.hitAt(x, y);
    if (hotspot) {
      var spot = WALK_SPOTS[hotspot.id];
      if (spot) {
        LighthouseKeeper.walkTo(keeper, spot.x, spot.y, performance.now());
      }
      applyOutcome(LighthousePuzzles.clickHotspot(state, hotspot.id));
      return;
    }

    // Clicking the window hails the captain: he answers with a line
    // that remembers what the keeper has already done.
    if (x >= 920 && x <= 1260 && y >= 40 && y <= 410) {
      setDialogue(LighthouseDialogue.captainLine(state));
      playSound("signalTap");
      return;
    }

    LighthouseAudio.click();
  }

  function onCanvasMove(ev) {
    var rect = canvas.getBoundingClientRect();
    var x = (ev.clientX - rect.left) * (canvas.width / rect.width);
    var y = (ev.clientY - rect.top) * (canvas.height / rect.height);
    var hotspot = LighthouseHotspots.hitAt(x, y);
    hoveredId = hotspot ? hotspot.id : null;
    if (hoveredId) {
      canvas.classList.add("hover-hotspot");
    } else {
      canvas.classList.remove("hover-hotspot");
    }
  }

  function onSelectItem(item) {
    var line = LighthousePuzzles.selectItem(state, item);
    keeper.holding = state.selectedItem;
    if (line) { setDialogue(line); }
    LighthouseAudio.click();
    LighthouseInventory.render(state);
  }

  function onKey(ev) {
    if (ev.key === "Escape" && state.logbookOpen) {
      state.logbookOpen = false;
      setDialogue(LighthouseDialogue.line("lookLogbook"));
      LighthouseInventory.render(state);
    } else if (ev.key === "1") {
      onSelectItem("oil");
    } else if (ev.key === "2") {
      onSelectItem("card");
    }
  }

  function placeKeeper(x, y, facing, poseName, holding, scale) {
    keeper.x = x; keeper.y = y;
    keeper.targetX = x; keeper.targetY = y;
    keeper.facing = facing;
    keeper.pose = poseName;
    keeper.holding = holding;
    keeper.scale = scale || null;
  }

  // Deterministic shots: one fixed state per shot, same playthrough.
  // v2 repaint: each shot is composed to read differently at
  // thumbnail size — the keeper's place, pose and the camera differ.
  // v3 re-stage: the COVER is the lit hero moment (the climax sells
  // the game on the contact sheet), and the row behind it walks the
  // story in order: start (0/3), oil (1/3), signal (2/3). The
  // objective counters keep the progression legible.
  function applyShot(shot) {
    shotZoom = false;
    if (shot === "oil") {
      // Closer framing on lamp + keeper, the can tilted, the oil
      // stream falling, the lens half gold.
      state.oiled = true;
      shotZoom = true;
      placeKeeper(500, 502, -1, "pour", "oil");
      setDialogue(LighthouseDialogue.line("oilDone"));
    } else if (shot === "signal") {
      state.oiled = true;
      state.crankOiled = true;
      state.crankTurned = true;
      state.logbookRead = true;
      state.logbookOpen = true;
      state.signalReplied = true;
      state.selectedItem = "card";
      placeKeeper(540, 500, 1, "card", "card");
      setDialogue(LighthouseDialogue.captainLine(state));
    } else if (shot === "end") {
      state.oiled = true;
      state.crankOiled = true;
      state.crankTurned = true;
      state.logbookRead = true;
      state.signalReplied = true;
      state.lit = true;
      placeKeeper(505, 502, -1, "raise", null);
      setDialogue(LighthouseDialogue.line("lampLit"));
    } else if (shot === "start") {
      // The dim beginning: fresh state, the keeper foreground-left
      // in the lamp's faint pool, facing the lamp; opening line.
      placeKeeper(238, 508, 1, "idle", null);
      setDialogue(LighthouseDialogue.line("intro"));
    } else {
      // cover (v3 hero): the lamp LIT, the beam crossing to the
      // window, the ship past the rocks with her captain on deck.
      // The keeper stands at the lamp, brought close to the viewer
      // (scale 1.8, about 40% of the frame height), arm raised; the
      // captain's memory line runs in the dialogue band.
      state.oiled = true;
      state.crankOiled = true;
      state.crankTurned = true;
      state.logbookRead = true;
      state.signalReplied = true;
      state.lit = true;
      state.heroCover = true;
      placeKeeper(532, 524, -1, "raise", null, 1.8);
      setDialogue(LighthouseDialogue.captainLine(state));
    }
    LighthouseInventory.render(state);
  }

  function boot() {
    var params = new URLSearchParams(window.location.search);
    var shot = params.get("shot") || "cover";
    applyShot(shot);

    canvas.addEventListener("click", onCanvasClick);
    canvas.addEventListener("mousemove", onCanvasMove);
    document.addEventListener("keydown", onKey);
    LighthouseInventory.bindButtons(onSelectItem);

    render(performance.now());
    window.requestAnimationFrame(loop);
  }

  boot();
})();
