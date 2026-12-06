/* audio.js — synthesized WebAudio blips only, fail-safe.
   Every call is wrapped so a missing or blocked AudioContext can never
   stop the game. Sounds are never synced to visuals. */

var LighthouseAudio = (function () {
  var ctx = null;

  function ensureContext() {
    if (ctx) { return ctx; }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { return null; }
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  // Short tone: freq in Hz, seconds long, quiet sine blip.
  function blip(freq, seconds, when) {
    try {
      var ac = ensureContext();
      if (!ac) { return; }
      if (ac.state === "suspended") { ac.resume(); }
      var t0 = ac.currentTime + (when || 0);
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.12, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + seconds + 0.05);
    } catch (e) {
      /* sound is decoration; never let it break play */
    }
  }

  function click() { blip(660, 0.08, 0); }

  function pour() {
    blip(300, 0.18, 0);
    blip(240, 0.22, 0.12);
  }

  function crankTurn() {
    blip(180, 0.12, 0);
    blip(220, 0.12, 0.12);
    blip(260, 0.16, 0.24);
  }

  function signalTap() {
    blip(880, 0.1, 0);
    blip(880, 0.22, 0.2);
    blip(880, 0.1, 0.52);
  }

  function lampLit() {
    blip(392, 0.3, 0);
    blip(523, 0.3, 0.18);
    blip(659, 0.5, 0.36);
  }

  function fail() { blip(140, 0.25, 0); }

  return {
    click: click,
    pour: pour,
    crankTurn: crankTurn,
    signalTap: signalTap,
    lampLit: lampLit,
    fail: fail
  };
})();
