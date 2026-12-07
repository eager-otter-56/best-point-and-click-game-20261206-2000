/* dialogue.js — every spoken line in the game, and the signal text.
   The captain is an NPC who remembers what the keeper already did:
   his signal lines change after the lamp is oiled, after the crank
   turns, and after his signal is answered. The speaker label is part
   of the line so the captain reads as a character, not decoration. */

var LighthouseDialogue = (function () {

  var LINES = {
    intro: {
      speaker: "KEEPER",
      text: "Tonight the lamp must burn, or the ship hits the rocks."
    },
    oilDone: {
      speaker: "KEEPER",
      text: "The oil is in. Now the crank will turn."
    },
    oilOnCrank: {
      speaker: "KEEPER",
      text: "Oil on the crank — the rust gives way. Now turn it."
    },
    crankDone: {
      speaker: "KEEPER",
      text: "The crank groans, the lens swings round. Now the ship's signal."
    },
    crankRusted: {
      speaker: "KEEPER",
      text: "The crank is rusted solid. It will not turn without oil."
    },
    dryLamp: {
      speaker: "KEEPER",
      text: "The lamp is dry — it sputters and dies. It needs oil first."
    },
    lampNeedsCrank: {
      speaker: "KEEPER",
      text: "The lamp is oiled, but the lens sits crooked. The crank must turn first."
    },
    lampNeedsSignal: {
      speaker: "KEEPER",
      text: "The lamp is ready, but the ship is still signalling. Answer her first — the code is in the logbook."
    },
    logbookOpen: {
      speaker: "KEEPER",
      text: "The logbook says it plain: the ship signals S-O-S, and we answer long-short-long."
    },
    cardNeedsLogbook: {
      speaker: "KEEPER",
      text: "These dots and dashes mean nothing until I read the code in the logbook."
    },
    cardOnCrank: {
      speaker: "KEEPER",
      text: "A paper card will not oil a crank. The oil can will."
    },
    cardOnLogbook: {
      speaker: "KEEPER",
      text: "The card matches the logbook page: long-short-long. That is the answer."
    },
    oilOnLogbook: {
      speaker: "KEEPER",
      text: "Oil on the logbook would only ruin the page. The lamp is thirsty, not the book."
    },
    signalDone: {
      speaker: "KEEPER",
      text: "Long-short-long, flashed back. The captain sees us. Now light her!"
    },
    lampLit: {
      speaker: "KEEPER",
      text: "The lamp burns. The ship is safe."
    },
    lampAlreadyLit: {
      speaker: "KEEPER",
      text: "She burns bright. The ship is already past the rocks."
    },
    lookLamp: {
      speaker: "KEEPER",
      text: "The great lens. Dry as a bone — no oil, no light."
    },
    lookLampOiled: {
      speaker: "KEEPER",
      text: "The lamp is oiled and ready. The lens still needs the crank."
    },
    lookCrank: {
      speaker: "KEEPER",
      text: "The crank that turns the lens. Rusted fast since the spring gales."
    },
    lookLogbook: {
      speaker: "KEEPER",
      text: "My logbook. The signal code is written on the open page."
    },
    selectOil: {
      speaker: "KEEPER",
      text: "Oil can in hand. The lamp first — then the crank."
    },
    selectCard: {
      speaker: "KEEPER",
      text: "Signal code card in hand. Long-short-long, if the logbook is right."
    }
  };

  // The captain's signal, as dots and dashes, for the signal panel.
  var CAPTAIN_SIGNAL = "\u2022 \u2022 \u2022  \u2014 \u2014 \u2014  \u2022 \u2022 \u2022";
  var OUR_REPLY = "\u2014  \u2022  \u2014";

  // Captain lines that prove he remembers what the keeper did.
  function captainLine(state) {
    if (state.signalReplied) {
      return {
        speaker: "CAPTAIN (signal):",
        text: "You fed her oil before the crank — a keeper who knows the order. Light her up — we are coming home."
      };
    }
    if (state.crankTurned) {
      return {
        speaker: "CAPTAIN (signal):",
        text: "The lens turns! Now answer my signal — the code is in your logbook."
      };
    }
    if (state.oiled) {
      return {
        speaker: "CAPTAIN (signal):",
        text: "Your lamp is fed now — but the lens sits crooked. Turn the crank, keeper."
      };
    }
    return {
      speaker: "CAPTAIN (signal):",
      text: "Saw your light sputter — no oil, eh? Feed her first, keeper."
    };
  }

  function line(key) {
    return LINES[key] || LINES.intro;
  }

  return {
    line: line,
    captainLine: captainLine,
    captainSignal: CAPTAIN_SIGNAL,
    ourReply: OUR_REPLY
  };
})();

/* Node test hook: let the logic test load this file in a vm context. */
if (typeof module !== "undefined" && module.exports) {
  module.exports = LighthouseDialogue;
}
