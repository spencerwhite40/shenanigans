// Plain old script on purpose: if the game itself can't start here, say so instead of showing a blank page.
window.addEventListener('load', function () {
  setTimeout(function () {
    if (window.playing) return;
    var p = document.createElement('p'), tv = location.pathname === '/tv';
    p.style.cssText = 'font:700 28px/1.4 sans-serif;color:#fff;text-align:center;max-width:22em;margin:18vh auto;padding:0 24px';
    p.textContent = tv ? 'This browser is too old for Shenanigans. Open this page on a laptop and put the laptop on the TV.' : 'This browser is too old for Shenanigans. Update it, or try another one on your phone.';
    document.getElementById('app').appendChild(p);
  }, 2500);
});
