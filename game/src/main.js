// Lentera Pelabuhan Tua — bootstrap, input and the render loop.
// Wires mouse + keyboard to the hotspots and the inventory, draws the scene
// every frame, and renders the win banner. A `?shot=` query freezes the
// game into one of four deterministic states so screenshots are reproducible:
// start, dialog, inventory, win. `window.LENTERA` exposes the live state and
// the hotspot actions for automated play-testing.
(function () {
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var statusEl = document.getElementById('status');
  var W = Lentera.W;
  var H = Lentera.H;

  var params = new URLSearchParams(window.location.search);
  var shotName = params.get('shot');
  var SHOT_TIME = 2.0; // frozen clock for deterministic screenshots
  var running = true;
  var lastStatus = '';

  function applyShotState(name) {
    var st = Lentera.state;
    if (name === 'start') {
      // Fresh game, intro line already set by freshState().
      st.hoverHotspot = 'lantern';
      st.mouse = { x: 250, y: 210 };
    } else if (name === 'dialog') {
      st.chestOpen = true;
      st.hasKey = true;
      st.selectedItem = 'key';
      st.steps = 2;
      Lentera.dialogue.say('Pak Darma', 'Itu dia kuncinya! Kotak minyakku akhirnya terbuka. Nih — minyak lentera, masih penuh. Nyalakan lenteranya, Nak!');
      st.hasOil = true;
      st.selectedItem = 'oil';
      st.steps = 3;
      st.hoverHotspot = 'boat';
      st.mouse = { x: 1000, y: 520 };
    } else if (name === 'inventory') {
      st.chestOpen = true;
      st.hasKey = true;
      st.metFisherman = true;
      st.hasOil = true;
      st.selectedItem = 'oil';
      st.steps = 3;
      Lentera.dialogue.say('Nara', 'Minyak lentera dipilih. Sekarang klik lentera mercusuar untuk menyalakannya!');
      st.hoverHotspot = null;
      st.mouse = { x: -1, y: -1 };
    } else if (name === 'win') {
      st.chestOpen = true;
      st.hasKey = true;
      st.metFisherman = true;
      st.hasOil = true;
      st.selectedItem = 'oil';
      st.lanternLit = true;
      st.won = true;
      st.steps = 4;
      Lentera.dialogue.say('Nara', 'Lentera menyala! Cahayanya menyapu laut — pelabuhan tua aman malam ini.');
      st.hoverHotspot = null;
      st.mouse = { x: -1, y: -1 };
    }
  }

  function drawTitleBar(ctx) {
    ctx.fillStyle = 'rgba(8,14,30,0.72)';
    ctx.fillRect(0, 0, 1280, 40);
    ctx.fillStyle = '#e8b93c';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('LENTERA PELABUHAN TUA', 24, 27);
    ctx.fillStyle = '#c8d4ea';
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Nyalakan lentera sebelum kapal-kapal pulang', 1256, 26);
    ctx.textAlign = 'left';
  }

  function drawWinBanner(ctx, t) {
    var st = Lentera.state;
    if (!st.won) return;
    var pulse = 0.85 + 0.15 * Math.sin(t * 2.4);
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#0a1230';
    ctx.fillRect(0, 0, 1280, 602);
    ctx.restore();
    var bw = 640;
    var bh = 150;
    var bx = (1280 - bw) / 2;
    var by = 190;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = 'rgba(20,28,52,0.96)';
    ctx.strokeStyle = '#e8b93c';
    ctx.lineWidth = 3;
    Lentera.hotspots.roundRect(ctx, bx, by, bw, bh, 16);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('LENTERA MENYALA!', 640, by + 58);
    ctx.fillStyle = '#f4e9c8';
    ctx.font = '17px Georgia, serif';
    ctx.fillText('Pelabuhan tua aman malam ini. Terima kasih, Nara.', 640, by + 94);
    ctx.fillStyle = '#8fa3c8';
    ctx.font = '14px Georgia, serif';
    ctx.fillText('Selesai dalam ' + st.steps + ' langkah — tekan R untuk bermain lagi.', 640, by + 122);
    ctx.textAlign = 'left';
  }

  function render(t) {
    ctx.clearRect(0, 0, W, H);
    Lentera.scene.paintScene(ctx, t);
    Lentera.characters.drawCharacters(ctx, t);
    Lentera.hotspots.drawHotspotRings(ctx, t);
    drawTitleBar(ctx);
    Lentera.dialogue.drawDialogueBox(ctx);
    Lentera.inventory.drawInventoryStrip(ctx);
    drawWinBanner(ctx, t);
    // Screen-reader status line, updated only when the dialogue changes.
    var line = Lentera.state.dialogue.speaker + ': ' + Lentera.state.dialogue.text;
    if (line !== lastStatus) {
      lastStatus = line;
      statusEl.textContent = line;
    }
  }

  function toSceneCoords(ev) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (W / rect.width),
      y: (ev.clientY - rect.top) * (H / rect.height),
    };
  }

  function updateHover(p) {
    var st = Lentera.state;
    st.mouse = { x: p.x, y: p.y };
    var h = Lentera.hotspots.hotspotAt(p.x, p.y);
    st.hoverHotspot = h ? h.id : null;
    canvas.style.cursor = h ? 'pointer' : 'default';
  }

  function clickAt(p) {
    var st = Lentera.state;
    if (Lentera.inventory.clickInventory(p.x, p.y)) return;
    var h = Lentera.hotspots.hotspotAt(p.x, p.y);
    if (h) {
      Lentera.audio.playClick();
      Lentera.dialogue.activateHotspot(h.id);
      return;
    }
    // Clicking empty water/sky: Nara looks around, nothing happens.
    Lentera.audio.playClick();
  }

  canvas.addEventListener('mousemove', function (ev) { updateHover(toSceneCoords(ev)); });
  canvas.addEventListener('click', function (ev) { clickAt(toSceneCoords(ev)); });
  document.addEventListener('keydown', function (ev) {
    var st = Lentera.state;
    if (ev.key === '1' || ev.key === '2' || ev.key === '3') {
      var hs = Lentera.hotspots.HOTSPOTS[Number(ev.key) - 1];
      if (hs) {
        Lentera.audio.playClick();
        Lentera.dialogue.activateHotspot(hs.id);
      }
    } else if (ev.key === 'q' || ev.key === 'Q') {
      Lentera.inventory.selectItem('key');
    } else if (ev.key === 'w' || ev.key === 'W') {
      Lentera.inventory.selectItem('oil');
    } else if (ev.key === 'm' || ev.key === 'M') {
      var muted = Lentera.audio.toggleMute();
      Lentera.dialogue.say('Nara', muted ? 'Suara dimatikan.' : 'Suara dinyalakan.');
    } else if (ev.key === 'r' || ev.key === 'R') {
      Lentera.resetGame();
    }
  });

  // Deterministic screenshot states render once at a frozen clock.
  if (shotName) {
    applyShotState(shotName);
    render(SHOT_TIME);
    document.title = 'Lentera Pelabuhan Tua — shot:' + shotName;
  } else {
    (function loop(now) {
      if (!running) return;
      render(now / 1000);
      requestAnimationFrame(loop);
    })(0);
  }

  // Test hooks: real play-test drivers click through these.
  window.LENTERA = {
    state: function () { return Lentera.state; },
    clickHotspot: function (id) { Lentera.dialogue.activateHotspot(id); },
    clickInventoryAt: function (x, y) { return Lentera.inventory.clickInventory(x, y); },
    selectItem: function (id) { Lentera.inventory.selectItem(id); },
    reset: function () { Lentera.resetGame(); },
    shot: shotName,
  };
})();
