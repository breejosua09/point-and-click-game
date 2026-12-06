// Lentera Pelabuhan Tua — painted night-harbour scene.
// Everything is drawn with canvas paths and gradients: a deep-blue night sky
// with fixed stars and a crescent moon, a dark sea with moonlight, a stone
// lighthouse on the left, a wooden jetty across the bottom, and a fishing
// boat on the right. The lantern beam sweeps only when the lantern is lit.
(function () {
  function drawNightSky(ctx, t) {
    var g = ctx.createLinearGradient(0, 0, 0, 430);
    g.addColorStop(0, '#0a1230');
    g.addColorStop(0.55, '#14264d');
    g.addColorStop(1, '#1d3a5f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 432);
    // Fixed stars, gentle twinkle from the frozen/running clock.
    var stars = Lentera.STARS;
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      ctx.globalAlpha = 0.45 + 0.4 * Math.sin(t * 0.9 + s.tw);
      ctx.fillStyle = '#e8f0ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Crescent moon, upper right.
    ctx.fillStyle = '#f4e9c8';
    ctx.beginPath();
    ctx.arc(1085, 92, 42, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#14264d';
    ctx.beginPath();
    ctx.arc(1100, 82, 38, 0, 6.2832);
    ctx.fill();
    // Distant hills on the horizon.
    ctx.fillStyle = '#0d1b33';
    ctx.beginPath();
    ctx.moveTo(0, 430);
    ctx.quadraticCurveTo(220, 360, 470, 428);
    ctx.quadraticCurveTo(760, 372, 1000, 428);
    ctx.quadraticCurveTo(1160, 400, 1280, 426);
    ctx.lineTo(1280, 432);
    ctx.lineTo(0, 432);
    ctx.closePath();
    ctx.fill();
  }

  function drawSea(ctx, t) {
    var g = ctx.createLinearGradient(0, 430, 0, 660);
    g.addColorStop(0, '#16324f');
    g.addColorStop(1, '#0a1a2e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 430, 1280, 172);
    // Moonlight path on the water.
    ctx.fillStyle = 'rgba(244,233,200,0.16)';
    for (var i = 0; i < 7; i++) {
      var w = 60 + i * 26;
      var y = 448 + i * 26;
      var sway = Math.sin(t * 0.7 + i * 1.3) * 8;
      ctx.fillRect(1010 - w / 2 + sway, y, w, 5);
    }
    // Wave strokes.
    ctx.strokeStyle = 'rgba(140,190,230,0.28)';
    ctx.lineWidth = 2;
    for (var r = 0; r < 5; r++) {
      var yy = 470 + r * 36;
      ctx.beginPath();
      for (var x = 0; x <= 1280; x += 32) {
        var y = yy + Math.sin(x * 0.02 + t * 1.1 + r * 2.1) * 4;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  function drawLighthouse(ctx, t) {
    var st = Lentera.state;
    // Rocky base.
    ctx.fillStyle = '#232a35';
    ctx.beginPath();
    ctx.moveTo(120, 544);
    ctx.quadraticCurveTo(180, 470, 260, 480);
    ctx.quadraticCurveTo(330, 490, 360, 544);
    ctx.closePath();
    ctx.fill();
    // Tower: warm white stone with red bands.
    ctx.fillStyle = '#e8ddc8';
    ctx.beginPath();
    ctx.moveTo(196, 500);
    ctx.lineTo(212, 190);
    ctx.lineTo(288, 190);
    ctx.lineTo(304, 500);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a33b2e';
    ctx.fillRect(206, 300, 88, 34);
    ctx.fillRect(201, 410, 98, 30);
    // Gallery railing.
    ctx.fillStyle = '#2c2f36';
    ctx.fillRect(198, 176, 104, 16);
    ctx.fillRect(206, 160, 88, 18);
    // Lamp room: pale glass when dark, warm gold when lit, with frame bars.
    ctx.fillStyle = st.lanternLit ? '#ffe9a8' : '#7d8aa5';
    ctx.beginPath();
    ctx.arc(250, 140, 30, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = '#2c2f36';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(250, 140, 30, 0, 6.2832);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(250, 112);
    ctx.lineTo(250, 168);
    ctx.moveTo(224, 140);
    ctx.lineTo(276, 140);
    ctx.stroke();
    // Roof.
    ctx.fillStyle = '#a33b2e';
    ctx.beginPath();
    ctx.moveTo(206, 162);
    ctx.lineTo(250, 118);
    ctx.lineTo(294, 162);
    ctx.closePath();
    ctx.fill();
    // Light halo + sweeping beam when lit.
    if (st.lanternLit) {
      var halo = ctx.createRadialGradient(250, 140, 8, 250, 140, 120);
      halo.addColorStop(0, 'rgba(255,233,168,0.85)');
      halo.addColorStop(1, 'rgba(255,233,168,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(250, 140, 120, 0, 6.2832);
      ctx.fill();
      // The beam sweeps slowly from up-right down across the sea.
      var ang = -0.5 + 0.9 * Math.sin(t * 0.6);
      ctx.save();
      ctx.translate(250, 140);
      ctx.rotate(ang);
      var beam = ctx.createLinearGradient(0, 0, 620, 0);
      beam.addColorStop(0, 'rgba(255,236,170,0.55)');
      beam.addColorStop(1, 'rgba(255,236,170,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(620, -70);
      ctx.lineTo(620, 70);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawJetty(ctx) {
    // Wooden jetty planks across the bottom of the scene.
    ctx.fillStyle = '#4a3421';
    ctx.fillRect(0, 540, 1280, 62);
    ctx.fillStyle = '#5d4229';
    for (var x = 0; x < 1280; x += 64) {
      ctx.fillRect(x + 2, 544, 60, 54);
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, 544, 60, 54);
    }
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(0, 540, 1280, 8);
  }

  function drawChest(ctx) {
    var st = Lentera.state;
    var cx = 640;
    var cy = 578;
    ctx.save();
    ctx.translate(cx, cy);
    // Body.
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-52, -18, 104, 44);
    ctx.fillStyle = '#7d4f2a';
    ctx.fillRect(-52, -18, 104, 12);
    // Iron bands.
    ctx.fillStyle = '#2c2f36';
    ctx.fillRect(-44, -18, 10, 44);
    ctx.fillRect(34, -18, 10, 44);
    if (st.chestOpen) {
      // Open lid, swung back.
      ctx.fillStyle = '#5d3a1e';
      ctx.beginPath();
      ctx.moveTo(-52, -18);
      ctx.lineTo(-70, -58);
      ctx.lineTo(34, -58);
      ctx.lineTo(52, -18);
      ctx.closePath();
      ctx.fill();
      // Golden glow from inside.
      var glow = ctx.createRadialGradient(0, -14, 2, 0, -14, 46);
      glow.addColorStop(0, 'rgba(255,214,120,0.9)');
      glow.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, -14, 46, 0, 6.2832);
      ctx.fill();
      // Brass key resting in the chest, visible until taken.
      if (!st.hasKey) {
        ctx.strokeStyle = '#e8b93c';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(-14, -16, 9, 0, 6.2832);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-5, -16);
        ctx.lineTo(16, -16);
        ctx.moveTo(10, -16);
        ctx.lineTo(10, -8);
        ctx.moveTo(16, -16);
        ctx.lineTo(16, -8);
        ctx.stroke();
      }
    } else {
      // Closed lid + brass lock.
      ctx.fillStyle = '#7d4f2a';
      ctx.beginPath();
      ctx.moveTo(-52, -18);
      ctx.quadraticCurveTo(0, -52, 52, -18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e8b93c';
      ctx.fillRect(-8, -22, 16, 14);
      ctx.beginPath();
      ctx.arc(0, -24, 7, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = '#3a2a1a';
      ctx.beginPath();
      ctx.arc(0, -24, 3, 0, 6.2832);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBoat(ctx, t) {
    var bob = Math.sin(t * 1.2) * 3;
    ctx.save();
    ctx.translate(1010, 452 + bob);
    // Hull: classic Indonesian wooden fishing boat, teal with red trim.
    ctx.fillStyle = '#1f6f6b';
    ctx.beginPath();
    ctx.moveTo(-120, 0);
    ctx.quadraticCurveTo(-70, 44, 0, 44);
    ctx.quadraticCurveTo(80, 44, 118, -6);
    ctx.lineTo(96, 0);
    ctx.lineTo(-96, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a33b2e';
    ctx.fillRect(-108, -4, 210, 8);
    // Prow curl.
    ctx.strokeStyle = '#1f6f6b';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(118, -6);
    ctx.quadraticCurveTo(138, -34, 118, -52);
    ctx.stroke();
    // Mast + furled sail.
    ctx.strokeStyle = '#4a3421';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -120);
    ctx.stroke();
    ctx.fillStyle = '#e8ddc8';
    ctx.beginPath();
    ctx.moveTo(4, -118);
    ctx.lineTo(52, -78);
    ctx.lineTo(4, -74);
    ctx.closePath();
    ctx.fill();
    // Crates + fishing net.
    ctx.fillStyle = '#7d4f2a';
    ctx.fillRect(-88, -26, 34, 26);
    ctx.strokeStyle = '#d8c9a8';
    ctx.lineWidth = 1.5;
    for (var i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(52 + i * 8, -4);
      ctx.lineTo(40 + i * 10, -30);
      ctx.stroke();
    }
    ctx.restore();
  }

  function paintScene(ctx, t) {
    drawNightSky(ctx, t);
    drawSea(ctx, t);
    drawLighthouse(ctx, t);
    drawBoat(ctx, t);
    drawJetty(ctx);
    drawChest(ctx);
  }

  Lentera.scene = {
    paintScene: paintScene,
    drawNightSky: drawNightSky,
    drawSea: drawSea,
    drawLighthouse: drawLighthouse,
    drawBoat: drawBoat,
    drawJetty: drawJetty,
    drawChest: drawChest,
  };
})();
