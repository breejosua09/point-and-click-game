// Lentera Pelabuhan Tua — game state.
// One global namespace, Lentera, holds the whole play state so every module
// below can read it without imports. All flags start false: the player must
// earn each one by clicking the right hotspot in the story's order.
var Lentera = (function () {
  var W = 1280;
  var H = 720;

  // Fixed star field: precomputed positions, never Math.random at run time,
  // so two renders of the same state are pixel-identical.
  var STARS = [];
  (function seedStars() {
    var s = 1234567;
    function rnd() {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      return s / 0x7fffffff;
    }
    for (var i = 0; i < 90; i++) {
      STARS.push({ x: rnd() * W, y: rnd() * 300, r: 0.6 + rnd() * 1.5, tw: rnd() * 6.28 });
    }
  })();

  function freshState() {
    return {
      chestOpen: false,
      hasKey: false,
      metFisherman: false,
      hasOil: false,
      selectedItem: null, // 'key' | 'oil' | null
      lanternLit: false,
      won: false,
      steps: 0,
      hoverHotspot: null,
      mouse: { x: -1, y: -1 },
      dialogue: {
        speaker: 'Nara',
        text: 'Malam ini lentera padam. Kapal-kapal di laut butuh cahayanya kembali.',
      },
      log: [],
    };
  }

  var state = freshState();

  function note(event) {
    state.log.push(event);
  }

  function resetGame() {
    // Mutate the live object in place so Lentera.state never goes stale.
    var fresh = freshState();
    fresh.log = state.log;
    var k;
    for (k in state) delete state[k];
    for (k in fresh) state[k] = fresh[k];
    note('reset');
  }

  return {
    W: W,
    H: H,
    STARS: STARS,
    state: state,
    freshState: freshState,
    note: note,
    resetGame: resetGame,
    getState: function () { return state; },
    setState: function (s) { state = s; },
  };
})();
