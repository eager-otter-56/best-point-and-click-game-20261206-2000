/* puzzles.js — the three-puzzle causality, as a pure state machine.
   Order matters, and the story says why:
     1. oil can -> lamp      (a dry lamp cannot light)
     2. oil can -> crank, then turn the crank (rust will not turn dry)
     3. read the logbook, then answer the ship with the code card
        (long-short-long), and only then light the lamp.
   The machine knows nothing about drawing; main.js renders its state.
   It asks LighthouseDialogue for the spoken line of each outcome. */

var LighthousePuzzles = (function () {

  function freshState() {
    return {
      oiled: false,        // lamp has oil
      crankOiled: false,   // crank has oil
      crankTurned: false,  // lens swung into place
      logbookRead: false,  // code learned from the logbook
      logbookOpen: false,  // logbook panel showing
      signalReplied: false,
      lit: false,
      selectedItem: null   // 'oil' | 'card' | null
    };
  }

  function progress(state) {
    var n = 0;
    if (state.oiled) { n += 1; }
    if (state.crankTurned) { n += 1; }
    if (state.lit) { n += 1; }
    return n;
  }

  function progressLabel(state) {
    return "LIGHT THE LAMP \u2014 " + progress(state) + "/3";
  }

  function lampLabel(state) {
    if (state.lit) { return "LIT"; }
    if (state.oiled) { return "READY"; }
    return "DRY";
  }

  function crankLabel(state) {
    if (state.crankTurned) { return "TURNED"; }
    if (state.crankOiled) { return "OILED"; }
    return "RUSTED";
  }

  function logbookLabel(state) {
    return state.logbookRead ? "CODE KNOWN" : "READ THE CODE";
  }

  function say(key, sound) {
    return { line: LighthouseDialogue.line(key), sound: sound || null };
  }

  function useItemOn(state, item, hotspot) {
    if (item === "oil" && hotspot === "lamp") {
      if (state.lit) { return say("lampAlreadyLit", "fail"); }
      if (state.oiled) { return say("lookLampOiled", null); }
      state.oiled = true;
      return say("oilDone", "pour");
    }
    if (item === "oil" && hotspot === "crank") {
      if (state.crankTurned) { return say("crankDone", null); }
      if (state.crankOiled) { return say("oilOnCrank", null); }
      state.crankOiled = true;
      return say("oilOnCrank", "pour");
    }
    if (item === "oil" && hotspot === "logbook") {
      return say("oilOnLogbook", "fail");
    }
    if (item === "card" && hotspot === "lamp") {
      if (state.lit) { return say("lampAlreadyLit", "fail"); }
      if (!state.logbookRead) { return say("cardNeedsLogbook", "fail"); }
      if (!state.crankTurned) { return say("lampNeedsCrank", "fail"); }
      state.signalReplied = true;
      return say("signalDone", "signal");
    }
    if (item === "card" && hotspot === "crank") {
      return say("cardOnCrank", "fail");
    }
    if (item === "card" && hotspot === "logbook") {
      state.logbookOpen = true;
      state.logbookRead = true;
      return say("cardOnLogbook", "click");
    }
    return say("intro", null);
  }

  function clickHotspot(state, hotspot) {
    if (state.selectedItem) {
      var used = useItemOn(state, state.selectedItem, hotspot);
      state.selectedItem = null;
      return used;
    }
    if (hotspot === "lamp") {
      if (state.lit) { return say("lampAlreadyLit", null); }
      if (!state.oiled) { return say("dryLamp", "fail"); }
      if (!state.crankTurned) { return say("lampNeedsCrank", "fail"); }
      if (!state.signalReplied) { return say("lampNeedsSignal", "fail"); }
      state.lit = true;
      return say("lampLit", "lit");
    }
    if (hotspot === "crank") {
      if (state.crankTurned) { return say("crankDone", null); }
      if (!state.crankOiled) { return say("crankRusted", "fail"); }
      state.crankTurned = true;
      return say("crankDone", "crank");
    }
    if (hotspot === "logbook") {
      state.logbookOpen = !state.logbookOpen;
      if (state.logbookOpen) {
        state.logbookRead = true;
        return say("logbookOpen", "click");
      }
      return say("lookLogbook", "click");
    }
    return say("intro", null);
  }

  function selectItem(state, item) {
    if (state.selectedItem === item) {
      state.selectedItem = null;
      return null;
    }
    state.selectedItem = item;
    return LighthouseDialogue.line(item === "oil" ? "selectOil" : "selectCard");
  }

  return {
    freshState: freshState,
    progress: progress,
    progressLabel: progressLabel,
    lampLabel: lampLabel,
    crankLabel: crankLabel,
    logbookLabel: logbookLabel,
    useItemOn: useItemOn,
    clickHotspot: clickHotspot,
    selectItem: selectItem
  };
})();

/* Node test hook: let the logic test load this file in a vm context. */
if (typeof module !== "undefined" && module.exports) {
  module.exports = LighthousePuzzles;
}
