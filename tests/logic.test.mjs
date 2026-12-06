/* tests/logic.test.mjs — node, no dependencies.
   Loads game/dialogue.js and game/puzzles.js into a shared vm context
   (the same globals the browser gives them) and checks the puzzle
   state machine: oil -> crank order is enforced, a dry lamp fails,
   the signal code comes from the logbook, and the captain's lines
   change with what the keeper has done. */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const context = { console };
vm.createContext(context);
for (const file of ["game/dialogue.js", "game/puzzles.js"]) {
  vm.runInContext(readFileSync(join(root, file), "utf8"), context, { filename: file });
}

const { LighthousePuzzles: P, LighthouseDialogue: D } = context;

let passed = 0;
let failed = 0;

function check(name, cond) {
  if (cond) {
    passed += 1;
    console.log("ok   " + name);
  } else {
    failed += 1;
    console.log("FAIL " + name);
  }
}

function fresh() {
  return P.freshState();
}

// 1. A dry lamp cannot light: the line must say why.
{
  const s = fresh();
  const out = P.clickHotspot(s, "lamp");
  check("dry lamp fails to light", s.lit === false);
  check("dry lamp line names the oil", out.line.text.includes("oil"));
  check("dry lamp plays the fail sound", out.sound === "fail");
}

// 2. Oil first, then the lamp is READY but the crank still blocks.
{
  const s = fresh();
  P.useItemOn(s, "oil", "lamp");
  check("oil marks the lamp oiled", s.oiled === true);
  check("lamp label is READY after oil", P.lampLabel(s) === "READY");
  const out = P.clickHotspot(s, "lamp");
  check("oiled lamp still blocked by crank", s.lit === false);
  check("blocked line names the crank", out.line.text.includes("crank"));
}

// 3. The crank is rusted until oiled; oil then turn is the only order.
{
  const s = fresh();
  const stuck = P.clickHotspot(s, "crank");
  check("rusted crank will not turn", s.crankTurned === false);
  check("rusted line names the rust", stuck.line.text.includes("rust"));
  P.useItemOn(s, "oil", "lamp");
  P.useItemOn(s, "oil", "crank");
  check("crank label is OILED after oil", P.crankLabel(s) === "OILED");
  const turned = P.clickHotspot(s, "crank");
  check("oiled crank turns", s.crankTurned === true);
  check("crank label is TURNED after turning", P.crankLabel(s) === "TURNED");
  check("crank turn plays the crank sound", turned.sound === "crank");
}

// 4. The signal cannot be answered before the logbook is read.
{
  const s = fresh();
  P.useItemOn(s, "oil", "lamp");
  P.useItemOn(s, "oil", "crank");
  P.clickHotspot(s, "crank");
  const early = P.useItemOn(s, "card", "lamp");
  check("card without logbook fails", s.signalReplied === false);
  check("card line points at the logbook", early.line.text.includes("logbook"));
  P.clickHotspot(s, "logbook");
  check("opening the logbook teaches the code", s.logbookRead === true);
  const answered = P.useItemOn(s, "card", "lamp");
  check("card after logbook answers the ship", s.signalReplied === true);
  check("answer plays the signal sound", answered.sound === "signal");
}

// 5. Full playthrough: oil, oil crank, turn crank, read logbook,
//    answer, light — and the lamp ends LIT at 3/3.
{
  const s = fresh();
  P.useItemOn(s, "oil", "lamp");
  P.useItemOn(s, "oil", "crank");
  P.clickHotspot(s, "crank");
  P.clickHotspot(s, "logbook");
  P.useItemOn(s, "card", "lamp");
  const lit = P.clickHotspot(s, "lamp");
  check("full playthrough lights the lamp", s.lit === true);
  check("progress is 3/3 when lit", P.progress(s) === 3);
  check("progress label reads 3/3", P.progressLabel(s).includes("3/3"));
  check("lamp label is LIT at the end", P.lampLabel(s) === "LIT");
  check("lighting plays the lamp sound", lit.sound === "lit");
  check("ending line says the ship is safe", lit.line.text.includes("ship is safe"));
}

// 6. The captain remembers: his line changes after oil, after the
//    crank, and after his signal is answered.
{
  const s = fresh();
  const before = D.captainLine(s).text;
  check("captain mentions the missing oil first", before.includes("no oil"));
  P.useItemOn(s, "oil", "lamp");
  const afterOil = D.captainLine(s).text;
  check("captain line changes after oil", afterOil !== before && afterOil.includes("crank"));
  P.useItemOn(s, "oil", "crank");
  P.clickHotspot(s, "crank");
  const afterCrank = D.captainLine(s).text;
  check("captain line changes after crank", afterCrank !== afterOil && afterCrank.includes("logbook"));
  P.clickHotspot(s, "logbook");
  P.useItemOn(s, "card", "lamp");
  const afterSignal = D.captainLine(s).text;
  check("captain line changes after the answer", afterSignal !== afterCrank && afterSignal.includes("Light her up"));
  check("captain lines carry the speaker label", D.captainLine(s).speaker === "CAPTAIN (signal):");
}

// 7. Wrong combinations are refused, not silently accepted.
{
  const s = fresh();
  const oilBook = P.useItemOn(s, "oil", "logbook");
  check("oil on the logbook is refused", s.oiled === false && oilBook.sound === "fail");
  const cardCrank = P.useItemOn(s, "card", "crank");
  check("card on the crank is refused", s.signalReplied === false && cardCrank.sound === "fail");
}

// 8. Selecting an item toggles; using it clears the selection.
{
  const s = fresh();
  P.selectItem(s, "oil");
  check("selecting oil marks it selected", s.selectedItem === "oil");
  P.selectItem(s, "oil");
  check("selecting again deselects", s.selectedItem === null);
  P.selectItem(s, "oil");
  P.clickHotspot(s, "lamp");
  check("using the item clears the selection", s.selectedItem === null);
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) {
  process.exit(1);
}
