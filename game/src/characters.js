// Lentera Pelabuhan Tua — characters, drawn by silhouette.
// Nara, the young lighthouse keeper (teal jacket, yellow scarf, holding a
// small unlit hand-lantern), stands on the jetty. Pak Darma, the old
// fisherman (white beard, straw hat, striped sarong), sits in his boat.
// Both are original characters drawn with simple readable shapes.
(function () {
  function drawNara(ctx, t) {
    var st = Lentera.state;
    var x = 470;
    var y = 540; // feet on the jetty
    var sway = Math.sin(t * 1.4) * 1.5;
    ctx.save();
    ctx.translate(x + sway, y);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 34, 7, 0, 0, 6.2832);
    ctx.fill();
    // Legs: dark trousers.
    ctx.fillStyle = '#2b2f3a';
    ctx.fillRect(-13, -52, 11, 52);
    ctx.fillRect(3, -52, 11, 52);
    // Boots.
    ctx.fillStyle = '#1c1a16';
    ctx.fillRect(-15, -6, 14, 7);
    ctx.fillRect(2, -6, 14, 7);
    // Teal jacket.
    ctx.fillStyle = '#1f6f6b';
    ctx.beginPath();
    ctx.moveTo(-20, -52);
    ctx.quadraticCurveTo(-24, -104, -12, -108);
    ctx.lineTo(12, -108);
    ctx.quadraticCurveTo(24, -104, 20, -52);
    ctx.closePath();
    ctx.fill();
    // Yellow scarf, fluttering.
    ctx.fillStyle = '#e8b93c';
    ctx.fillRect(-11, -110, 22, 9);
    ctx.beginPath();
    ctx.moveTo(8, -104);
    ctx.quadraticCurveTo(26 + Math.sin(t * 2.2) * 4, -98, 30, -88);
    ctx.lineTo(22, -84);
    ctx.quadraticCurveTo(12, -94, 6, -98);
    ctx.closePath();
    ctx.fill();
    // Head + hair.
    ctx.fillStyle = '#e8b48f';
    ctx.beginPath();
    ctx.arc(0, -126, 15, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#20242e';
    ctx.beginPath();
    ctx.arc(0, -130, 15, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-15, -132, 30, 7);
    // Eyes (looking up at the dark lantern).
    ctx.fillStyle = '#20242e';
    ctx.beginPath();
    ctx.arc(-5, -127, 1.8, 0, 6.2832);
    ctx.arc(5, -127, 1.8, 0, 6.2832);
    ctx.fill();
    // Right arm raised toward the lighthouse when the lantern is dark.
    ctx.strokeStyle = '#1f6f6b';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(16, -96);
    if (!st.lanternLit) ctx.lineTo(44, -128);
    else ctx.lineTo(30, -76);
    ctx.stroke();
    // Hand-lantern in the left hand, glowing only after the win.
    ctx.strokeStyle = '#1f6f6b';
    ctx.beginPath();
    ctx.moveTo(-16, -96);
    ctx.lineTo(-34, -72);
    ctx.stroke();
    ctx.fillStyle = st.lanternLit ? '#ffe9a8' : '#3a3f4a';
    ctx.beginPath();
    ctx.arc(-36, -62, 8, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = '#2c2f36';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (st.lanternLit) {
      var halo = ctx.createRadialGradient(-36, -62, 2, -36, -62, 30);
      halo.addColorStop(0, 'rgba(255,233,168,0.7)');
      halo.addColorStop(1, 'rgba(255,233,168,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(-36, -62, 30, 0, 6.2832);
      ctx.fill();
    }
    // Name tag.
    ctx.fillStyle = 'rgba(10,16,32,0.75)';
    ctx.fillRect(-26, -162, 52, 18);
    ctx.fillStyle = '#f4e9c8';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('NARA', 0, -149);
    ctx.restore();
  }

  function drawFisherman(ctx, t) {
    var bob = Math.sin(t * 1.2) * 3;
    ctx.save();
    ctx.translate(1000, 430 + bob);
    // Seated body: striped sarong + brown shirt.
    ctx.fillStyle = '#5d3a1e';
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.quadraticCurveTo(-28, -44, -12, -46);
    ctx.lineTo(12, -46);
    ctx.quadraticCurveTo(28, -44, 24, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c8b48a';
    ctx.fillRect(-24, -14, 48, 8);
    ctx.fillRect(-24, -2, 48, 6);
    // Arms resting on knees.
    ctx.strokeStyle = '#5d3a1e';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -40);
    ctx.lineTo(-26, -12);
    ctx.moveTo(14, -40);
    ctx.lineTo(26, -12);
    ctx.stroke();
    // Head + white beard.
    ctx.fillStyle = '#d8a878';
    ctx.beginPath();
    ctx.arc(0, -62, 13, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#f0f0ea';
    ctx.beginPath();
    ctx.moveTo(-11, -56);
    ctx.quadraticCurveTo(0, -34, 11, -56);
    ctx.quadraticCurveTo(0, -50, -11, -56);
    ctx.closePath();
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = '#d8b96a';
    ctx.beginPath();
    ctx.ellipse(0, -72, 24, 6, 0, 0, 6.2832);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -73, 12, Math.PI, 0);
    ctx.fill();
    // Eyes.
    ctx.fillStyle = '#20242e';
    ctx.beginPath();
    ctx.arc(-5, -64, 1.6, 0, 6.2832);
    ctx.arc(5, -64, 1.6, 0, 6.2832);
    ctx.fill();
    // Name tag.
    ctx.fillStyle = 'rgba(10,16,32,0.75)';
    ctx.fillRect(-38, -104, 76, 18);
    ctx.fillStyle = '#f4e9c8';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAK DARMA', 0, -91);
    ctx.restore();
  }

  function drawCharacters(ctx, t) {
    drawFisherman(ctx, t);
    drawNara(ctx, t);
  }

  Lentera.characters = {
    drawNara: drawNara,
    drawFisherman: drawFisherman,
    drawCharacters: drawCharacters,
  };
})();
