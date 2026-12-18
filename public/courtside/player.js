(() => {
  'use strict';
  const hosts = new Set(['maurointeractive.com', 'www.maurointeractive.com', 'maurointeractive-website.onrender.com']);
  if (!hosts.has(location.hostname) || location.protocol !== 'https:' || typeof ResizeObserver === 'undefined') return;
  const button = document.querySelector('#twitch-load');
  const region = document.querySelector('#twitch-inline');
  const status = document.querySelector('#twitch-inline-status');
  let frame;
  const fits = () => region.clientWidth >= 400;
  function close(message = '') {
    frame?.remove();
    frame = undefined;
    button.setAttribute('aria-expanded', 'false');
    button.textContent = 'Load player here';
    status.textContent = message;
  }
  function refresh() {
    if (!fits() && frame) close('The inline player needs more room. Use Watch on Twitch to keep watching.');
    button.hidden = !fits();
  }
  button.addEventListener('click', () => {
    if (frame) return close();
    if (!fits()) return;
    const url = new URL('https://player.twitch.tv/');
    url.searchParams.set('channel', 'maurointeractive');
    url.searchParams.set('parent', location.hostname);
    url.searchParams.set('autoplay', 'false');
    frame = document.createElement('iframe');
    frame.className = 'watch-frame';
    frame.title = 'Courtside Twitch player';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = url.href;
    region.append(frame);
    button.setAttribute('aria-expanded', 'true');
    button.textContent = 'Close player';
    status.textContent = '';
  });
  new ResizeObserver(refresh).observe(region);
  refresh();
})();
