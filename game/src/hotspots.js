// Lentera Pelabuhan Tua — the three visible hotspots.
// Each hotspot is a circle in scene space with a label chip. A slow pulsing
// gold ring tells the player it can be used; hovering brightens the ring,
// changes the cursor and shows a hint. Keyboard: 1/2/3 activate them.
(function () {
  var HOTSPOTS = [
    {
      id: 'lantern', label: 'Lentera Mercusuar', hint: 'Klik untuk memeriksa lentera',
      x: 250, y: 140, r: 62, key: '1',
    },
    {
      id: 'chest', label: 'Peti Kayu Tua', hint: 'Klik untuk membuka peti',
      x: 640, y: 572, r: 62, key: '2',
    },
    {
      id: 'boat', label: 'Perahu Nelayan', hint: 'Klik untuk bicara dengan Pak Darma',
      x: 1000, y: 440, r: 84, key: '3',
    },
  ];

  function hotspotAt(x, y) {
    for (var i = HOTSPOTS.length - 1; i >= 0; i--) {
      var h = HOTSPOTS[i];
      var dx = x - h.x;
      var dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return h;
    }
    return null;
  }

  function hotspotById(id) {
    for (var i = 0; i < HOTSPOTS.length; i++) {
      if (HOTSPOTS[i].id === id) return HOTSPOTS[i];
    }
    return null;
  }

  function drawHotspotRings(ctx, t) {
    var st = Lentera.state;
    for (var i = 0; i < HOTSPOTS.length; i++) {
      var h = HOTSPOTS[i];
      var hovered = st.hoverHotspot === h.id;
      var pulse = 0.5 + 0.5 * Math.sin(t * 2.0 + i * 2.1);
      var alpha = hovered ? 0.95 : 0.35 + 0.3 * pulse;
      var rr = h.r + (hovered ? 4 : pulse * 4);
      // Dashed gold ring.
      ctx.save();
      ctx.strokeStyle = 'rgba(232,185,60,' + alpha.toFixed(3) + ')';
      ctx.lineWidth = hovered ? 4 : 3;
      ctx.setLineDash([10, 7]);
      ctx.beginPath();
      ctx.arc(h.x, h.y, rr, 0, 6.2832);
      ctx.stroke();
      ctx.restore();
      // Label chip above the hotspot.
      var labelY = h.y - h.r - 16;
      ctx.font = 'bold 13px Georgia, serif';
      var w = ctx.measureText(h.label).width + 22;
      ctx.fillStyle = hovered ? 'rgba(232,185,60,0.95)' : 'rgba(10,16,32,0.8)';
      ctx.strokeStyle = 'rgba(232,185,60,0.9)';
      ctx.lineWidth = 1.5;
      roundRect(ctx, h.x - w / 2, labelY - 13, w, 22, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hovered ? '#1a1206' : '#f4e9c8';
      ctx.textAlign = 'center';
      ctx.fillText(h.label, h.x, labelY + 2);
      // Keyboard shortcut badge.
      ctx.fillStyle = 'rgba(10,16,32,0.85)';
      ctx.beginPath();
      ctx.arc(h.x + h.r - 6, h.y - h.r + 8, 10, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = '#f4e9c8';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText(h.key, h.x + h.r - 6, h.y - h.r + 12);
    }
    // Hover hint near the cursor (hidden once the win banner is up, so the
    // banner text is never half-covered by a tooltip).
    if (st.hoverHotspot && !st.won) {
      var hs = hotspotById(st.hoverHotspot);
      if (hs && st.mouse.x >= 0) {
        ctx.font = '13px Georgia, serif';
        var tw = ctx.measureText(hs.hint).width + 18;
        var hx = Math.min(Math.max(st.mouse.x + 14, 8), 1280 - tw - 8);
        var hy = Math.min(st.mouse.y + 18, 690);
        ctx.fillStyle = 'rgba(10,16,32,0.9)';
        roundRect(ctx, hx, hy, tw, 24, 7);
        ctx.fill();
        ctx.fillStyle = '#e8f0ff';
        ctx.textAlign = 'left';
        ctx.fillText(hs.hint, hx + 9, hy + 16);
      }
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  Lentera.hotspots = {
    HOTSPOTS: HOTSPOTS,
    hotspotAt: hotspotAt,
    hotspotById: hotspotById,
    drawHotspotRings: drawHotspotRings,
    roundRect: roundRect,
  };
})();
