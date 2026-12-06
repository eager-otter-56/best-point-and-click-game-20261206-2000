/* inventory.js — the inventory band: exactly two items, always visible.
   Click an item to pick it up (it glows), click it again or use it to
   put it down. The band also carries the objective counter, so the
   goal is readable in every screenshot. */

var LighthouseInventory = (function () {

  var ITEMS = ["oil", "card"];

  function bindButtons(onSelect) {
    ITEMS.forEach(function (item) {
      var el = document.getElementById("item-" + item);
      if (!el) { return; }
      el.addEventListener("click", function () {
        onSelect(item);
      });
    });
  }

  // Refresh the band from game state: selection glow + objective text.
  function render(state) {
    ITEMS.forEach(function (item) {
      var el = document.getElementById("item-" + item);
      if (!el) { return; }
      if (state.selectedItem === item) {
        el.classList.add("selected");
      } else {
        el.classList.remove("selected");
      }
    });
    var obj = document.getElementById("objective");
    if (obj) {
      obj.textContent = LighthousePuzzles.progressLabel(state);
      if (LighthousePuzzles.progress(state) === 3) {
        obj.classList.add("done");
      } else {
        obj.classList.remove("done");
      }
    }
  }

  return {
    items: ITEMS,
    bindButtons: bindButtons,
    render: render
  };
})();
