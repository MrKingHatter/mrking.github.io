/** browser-gate.js - Show #unsupported-screen instead of #game-container outside desktop Chrome/Edge. Classic script: runs synchronously before the game modules. */
(function () {
  var ua = navigator.userAgent;
  var isDesktop = !/Mobi|Android|iPhone|iPad|iPod|tablet/i.test(ua);
  var isChromium = /Chrome\//.test(ua) || /Edg\//.test(ua);
  if (!isDesktop || !isChromium) {
    document.getElementById('unsupported-screen').classList.remove('hidden');
    document.getElementById('game-container').style.display = 'none';
  }
})();