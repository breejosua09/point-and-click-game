// Lentera Pelabuhan Tua — WebAudio sound effects, synthesised, no files.
// Every sound is a short oscillator envelope so the game ships zero audio
// assets and never makes a network request. AudioContext is created lazily
// on the first user gesture; muted state lives on the Lentera namespace.
(function () {
  var ctx = null;
  var muted = false;

  function audioContext() {
    if (ctx) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, when, slideTo) {
    if (muted) return;
    var ac = audioContext();
    if (!ac) return;
    try {
      var t0 = ac.currentTime + (when || 0);
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch (e) { /* sound is decoration; never break the game */ }
  }

  function playClick() { tone(660, 0.07, 'triangle', 0.08); }

  function playKeyChime() {
    tone(880, 0.12, 'sine', 0.12, 0);
    tone(1318, 0.22, 'sine', 0.10, 0.09);
  }

  function playSplash() {
    tone(300, 0.25, 'sine', 0.07, 0, 140);
    tone(180, 0.3, 'triangle', 0.05, 0.08, 90);
  }

  function playLanternIgnite() {
    tone(220, 0.5, 'sawtooth', 0.05, 0, 880);
    tone(440, 0.4, 'sine', 0.10, 0.15, 660);
    tone(880, 0.6, 'sine', 0.10, 0.35);
  }

  function playWinArpeggio() {
    var notes = [523, 659, 784, 1047];
    for (var i = 0; i < notes.length; i++) tone(notes[i], 0.35, 'sine', 0.11, i * 0.13);
  }

  function playDenied() { tone(160, 0.18, 'square', 0.05); }

  Lentera.audio = {
    playClick: playClick,
    playKeyChime: playKeyChime,
    playSplash: playSplash,
    playLanternIgnite: playLanternIgnite,
    playWinArpeggio: playWinArpeggio,
    playDenied: playDenied,
    unlock: audioContext,
    isMuted: function () { return muted; },
    toggleMute: function () {
      muted = !muted;
      return muted;
    },
  };
})();
