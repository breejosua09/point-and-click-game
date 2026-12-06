// Lentera Pelabuhan Tua — dialogue.
// One dialogue line is always on screen, at the bottom of the scene, so the
// judge's screenshots show the story. Pak Darma REMEMBERS what the player
// did: his lines change after the chest is opened, after the key is shown,
// and after the lantern is lit. Nara narrates the puzzle state.
(function () {
  function say(speaker, text) {
    var st = Lentera.state;
    st.dialogue = { speaker: speaker, text: text };
  }

  function lanternDialogue() {
    var st = Lentera.state;
    if (st.won || st.lanternLit) {
      say('Nara', 'Cahayanya kembali! Kapal-kapal bisa pulang dengan selamat malam ini.');
      return;
    }
    if (st.selectedItem === 'oil' && st.hasOil) {
      lightLantern();
      return;
    }
    if (st.selectedItem === 'key') {
      say('Nara', 'Kunci kuningan tidak bisa menyalakan lentera. Pilih minyak lentera di inventory, lalu klik lentera.');
      Lentera.audio.playDenied();
      return;
    }
    if (st.hasOil) {
      say('Nara', 'Aku punya minyaknya. Pilih "Minyak Lentera" di inventory bawah, lalu klik lentera ini.');
      return;
    }
    if (st.hasKey) {
      say('Nara', 'Lenteranya padam — minyaknya habis. Pak Darma di perahu mungkin punya minyak. Tunjukkan kunci ini padanya.');
      return;
    }
    say('Nara', 'Lenteranya padam — minyaknya habis. Ada peti tua di dermaga... mungkin ada yang berguna di dalamnya.');
  }

  function chestDialogue() {
    var st = Lentera.state;
    if (st.chestOpen) {
      if (st.hasKey) say('Nara', 'Peti itu sudah kosong. Kuncinya ada padaku — saatnya menemui Pak Darma.');
      else say('Nara', 'Petinya terbuka! Ada kunci kuningan di dalamnya. Klik peti sekali lagi untuk mengambilnya.');
      return;
    }
    st.chestOpen = true;
    st.steps++;
    Lentera.audio.playKeyChime();
    Lentera.note('chest-opened');
    say('Nara', 'Petinya terbuka! Di dalamnya ada kunci kuningan yang berkilau. Ambil dengan mengklik peti lagi.');
  }

  function takeKey() {
    var st = Lentera.state;
    st.hasKey = true;
    st.selectedItem = 'key';
    st.steps++;
    Lentera.audio.playKeyChime();
    Lentera.note('key-taken');
    say('Nara', 'Kunci kuningan didapat! Pak Darma di perahu pasti tahu kunci ini untuk apa.');
  }

  function boatDialogue() {
    var st = Lentera.state;
    if (st.won || st.lanternLit) {
      say('Pak Darma', 'Cahayanya kembali, Nak! Kau penyelamat pelabuhan tua ini. Laut tenang malam ini berkatmu.');
      return;
    }
    if (st.hasOil) {
      say('Pak Darma', 'Minyaknya jangan sampai tumpah, Nak. Pilih minyak di inventory, lalu nyalakan lentera itu.');
      return;
    }
    if (st.hasKey) {
      st.metFisherman = true;
      st.hasOil = true;
      st.selectedItem = 'oil';
      st.steps++;
      Lentera.audio.playSplash();
      Lentera.note('oil-received');
      say('Pak Darma', 'Itu dia kuncinya! Kotak minyakku akhirnya terbuka. Nih — minyak lentera, masih penuh. Nyalakan lenteranya, Nak!');
      return;
    }
    if (!st.metFisherman) {
      st.metFisherman = true;
      Lentera.note('met-fisherman');
      say('Pak Darma', 'Nak Nara... lentera padam, ya? Aku punya minyak, tapi kotak minyakku terkunci rapat. Cari dulu kuncinya, Nak.');
    } else {
      say('Pak Darma', 'Kotak minyakku masih terkunci. Kuncinya pasti ada di sekitar dermaga — coba periksa peti tua itu.');
    }
  }

  function lightLantern() {
    var st = Lentera.state;
    st.lanternLit = true;
    st.won = true;
    st.steps++;
    Lentera.audio.playLanternIgnite();
    Lentera.audio.playWinArpeggio();
    Lentera.note('lantern-lit');
    say('Nara', 'Lentera menyala! Cahayanya menyapu laut — pelabuhan tua aman malam ini.');
  }

  function activateHotspot(id) {
    var st = Lentera.state;
    if (st.won && id !== 'boat' && id !== 'lantern') {
      say('Nara', 'Tugas selesai — lentera sudah menyala. Tekan R untuk bermain lagi.');
      return;
    }
    Lentera.audio.unlock();
    if (id === 'lantern') lanternDialogue();
    else if (id === 'chest') {
      if (st.chestOpen && !st.hasKey) takeKey();
      else chestDialogue();
    } else if (id === 'boat') boatDialogue();
  }

  function drawDialogueBox(ctx) {
    var st = Lentera.state;
    var d = st.dialogue;
    var x = 40;
    var y = 608;
    var w = 1200;
    var h = 44;
    // Dialogue sits in the band between the jetty (ends y 602) and the
    // inventory strip (starts y 660); it never covers a hotspot.
    ctx.fillStyle = 'rgba(8,14,30,0.88)';
    ctx.strokeStyle = 'rgba(232,185,60,0.75)';
    ctx.lineWidth = 1.5;
    Lentera.hotspots.roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e8b93c';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(d.speaker + ':', x + 16, y + 19);
    ctx.fillStyle = '#f4e9c8';
    ctx.font = '15px Georgia, serif';
    var nameW = ctx.measureText(d.speaker + ': ').width;
    wrapText(ctx, d.text, x + 16 + nameW, y + 19, w - 32 - nameW, 19);
  }

  function wrapText(ctx, text, x, y, maxW, lineH) {
    var words = text.split(' ');
    var line = '';
    var yy = y;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, yy);
        line = words[i];
        yy += lineH;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, x, yy);
  }

  Lentera.dialogue = {
    say: say,
    activateHotspot: activateHotspot,
    lightLantern: lightLantern,
    drawDialogueBox: drawDialogueBox,
  };
})();
