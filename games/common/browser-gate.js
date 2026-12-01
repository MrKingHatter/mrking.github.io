/** browser-gate.js - Show #unsupported-screen instead of #game-container outside desktop Chrome/Edge. Classic script: runs synchronously before the game modules. */
(function () {
  const ua = navigator.userAgent;
  const isDesktop = !/Mobi|Android|iPhone|iPad|iPod|tablet/i.test(ua);
  const isChromium = /Chrome\//.test(ua) || /Edg\//.test(ua);
  if (!isDesktop || !isChromium) {
    document.getElementById('unsupported-screen').classList.remove('hidden');
    document.getElementById('game-container').style.display = 'none';
  }
})();