// Lentera Pelabuhan Tua — inventory strip.
// Two slots at the very bottom of the screen. Slot 1: Brass Key (from the
// chest). Slot 2: Lantern Oil (from Pak Darma). Click a filled slot to
// select it — the selected item is the one the lantern hotspot will use.
// Empty slots show a dotted outline so the strip reads as a real inventory
// even before anything is collected.
(function () {
  var STRIP = { x: 0, y: 660, w: 1280, h: 52 };
  var SLOTS = [
    { id: 'key', label: 'Kunci Kuningan', x: 300, y: 664, w: 200, h: 44 },
    { id: 'oil', label: 'Minyak Lentera', x: 520, y: 664, w: 200, h: 44 },
  ];

  function itemOwned(id) {
    var st = Lentera.state;
    if (id === 'key') return st.hasKey;
    if (id === 'oil') return st.hasOil;
    return false;
  }

  function drawKeyIcon(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#e8b93c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, 0, 8, 0, 6.2832);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(18, 0);
    ctx.moveTo(12, 0);
    ctx.lineTo(12, 7);
    ctx.moveTo(18, 0);
    ctx.lineTo(18, 7);
    ctx.stroke();
    ctx.restore();
  }

  function drawOilIcon(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    // Little oil can with a spout.
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath();
    ctx.moveTo(-12, -8);
    ctx.lineTo(8, -8);
    ctx.lineTo(12, 8);
    ctx.lineTo(-12, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a8f99';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8, -6);
    ctx.lineTo(18, -16);
    ctx.moveTo(-8, -8);
    ctx.lineTo(-8, -14);
    ctx.lineTo(2, -14);
    ctx.stroke();
    ctx.fillStyle = '#e8b93c';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, 6.2832);
    ctx.fill();
    ctx.restore();
  }

  function drawInventoryStrip(ctx) {
    var st = Lentera.state;
    // Strip background.
    ctx.fillStyle = '#0d1526';
    ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
    ctx.fillStyle = '#e8b93c';
    ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, 2);
    ctx.fillStyle = '#f4e9c8';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('INVENTORY', 24, STRIP.y + 31);
    ctx.fillStyle = '#8fa3c8';
    ctx.font = '12px Georgia, serif';
    ctx.fillText('klik objek untuk memilih', 24, STRIP.y + 46);
    for (var i = 0; i < SLOTS.length; i++) {
      var slot = SLOTS[i];
      var owned = itemOwned(slot.id);
      var selected = st.selectedItem === slot.id;
      ctx.fillStyle = selected ? 'rgba(232,185,60,0.28)' : 'rgba(255,255,255,0.05)';
      Lentera.hotspots.roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? '#e8b93c' : 'rgba(232,185,60,0.5)';
      ctx.lineWidth = selected ? 3 : 1.5;
      if (!owned) ctx.setLineDash([5, 5]);
      Lentera.hotspots.roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
      ctx.stroke();
      ctx.setLineDash([]);
      if (owned) {
        if (slot.id === 'key') drawKeyIcon(ctx, slot.x + 26, slot.y + 22, 1.1);
        else drawOilIcon(ctx, slot.x + 26, slot.y + 22, 1.1);
        ctx.fillStyle = '#f4e9c8';
        ctx.font = 'bold 13px Georgia, serif';
        ctx.fillText(slot.label, slot.x + 52, slot.y + 27);
        if (selected) {
          ctx.fillStyle = '#e8b93c';
          ctx.font = '11px Georgia, serif';
          ctx.fillText('TERPILIH', slot.x + 52, slot.y + 41);
        }
      } else {
        ctx.fillStyle = '#5a6a8a';
        ctx.font = '13px Georgia, serif';
        ctx.fillText('— kosong —', slot.x + 52, slot.y + 27);
      }
    }
    // Step counter + mute hint on the right.
    ctx.fillStyle = '#8fa3c8';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Langkah: ' + st.steps + '   |   M: suara   R: ulangi', 1256, STRIP.y + 31);
    ctx.textAlign = 'left';
  }

  function slotAt(x, y) {
    for (var i = 0; i < SLOTS.length; i++) {
      var s = SLOTS[i];
      if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
    }
    return null;
  }

  function clickInventory(x, y) {
    var st = Lentera.state;
    var slot = slotAt(x, y);
    if (!slot) return false;
    if (!itemOwned(slot.id)) {
      Lentera.dialogue.say('Nara', 'Slot ini masih kosong.');
      return true;
    }
    st.selectedItem = st.selectedItem === slot.id ? null : slot.id;
    Lentera.audio.playClick();
    if (st.selectedItem) {
      Lentera.dialogue.say('Nara', slot.label + ' dipilih. Sekarang klik lentera mercusuar untuk menggunakannya.');
    }
    return true;
  }

  function selectItem(id) {
    var st = Lentera.state;
    if (itemOwned(id)) st.selectedItem = id;
  }

  Lentera.inventory = {
    STRIP: STRIP,
    SLOTS: SLOTS,
    itemOwned: itemOwned,
    drawInventoryStrip: drawInventoryStrip,
    clickInventory: clickInventory,
    selectItem: selectItem,
    slotAt: slotAt,
  };
})();
