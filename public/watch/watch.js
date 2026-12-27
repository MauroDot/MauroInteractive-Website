(() => {
  'use strict';
  const email = 'admin@maurointeractive.com';
  const listenerPermissions = {
    private: 'Private — do not read or credit on air',
    anonymous: 'May read on air anonymously',
    credit: 'May read on air and credit the public alias only'
  };
  const guestPermissions = {
    anonymous: 'If selected, introduce me anonymously',
    credit: 'If selected, introduce me using my public alias only'
  };
  // Each form builds a local email. No fetch, storage, auto-send or public queue.
  document.querySelectorAll('form[data-kind]').forEach(form => {
    const guest = form.dataset.kind === 'guest';
    const alias = form.elements.namedItem('alias');
    const message = form.elements.namedItem('message');
    const permission = form.elements.namedItem('permission');
    const status = form.querySelector('[data-status]');
    const draft = form.querySelector('[data-draft]');
    const preview = form.querySelector('[data-preview]');
    const submit = event => {
      event.preventDefault();
      const name = alias.value.trim();
      const reason = message.value.trim();
      alias.setCustomValidity(permission.value === 'credit' && !name ? 'Enter an alias to be credited, or choose anonymous.' : '');
      message.setCustomValidity(!reason || (guest && reason.length < 10) ? 'Please describe what you want to share.' : '');
      if (!form.reportValidity()) return;
      const subject = guest ? 'Observatory of the Unknown | Call-in request' : 'Observatory of the Unknown | Listener message';
      const mode = (guest ? guestPermissions : listenerPermissions)[permission.value];
      if (!mode) return;
      const lines = [
        'Public alias: ' + (name || '(none)'),
        'Air permission: ' + mode,
        '',
        (guest ? 'Why I would like to go live:' : 'My message:'),
        reason
      ];
      if (guest) {
        if (!['age','consent','conduct'].every(k => form.elements.namedItem(k).checked)) return;
        lines.push('', 'I confirm I am 18 or older; I understand that only approved live audio may be publicly broadcast, recorded and replayed; I agree to the stated conduct rules. I will wait for private host instructions.');
      }
      const body = lines.join('\r\n');
      preview.value = 'To: ' + email + '\nSubject: ' + subject + '\n\n' + body;
      draft.hidden = false;
      status.textContent = 'Draft is ready. Your email app may open; review and send it there. If it does not open, copy the draft below into an email. No request has been sent yet.';
      // Values are percent-encoded and confined to the body, not email headers.
      window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    };
    form.addEventListener('submit', submit);
    [alias,message,permission].forEach(f => f.addEventListener('input', () => {
      alias.setCustomValidity('');
      message.setCustomValidity('');
      draft.hidden = true;
      preview.value = '';
      status.textContent = 'Review and send the next draft in your email app.';
    }));
    form.querySelector('[data-copy]').addEventListener('click', async () => {
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard not available');
        await navigator.clipboard.writeText(preview.value);
        status.textContent = 'Email draft copied. Paste it into your email app and send when ready.';
      } catch {
        preview.focus();
        preview.select();
        status.textContent = 'Select and copy the email draft, then paste it into your email app.';
      }
    });
    form.hidden = false;
  });
  // Optional Twitch iframe: same opt-in and hostname restrictions as Courtside.
  const hosts = new Set(['maurointeractive.com','www.maurointeractive.com','maurointeractive-website.onrender.com']);
  if (!hosts.has(location.hostname) || location.protocol !== 'https:' || typeof ResizeObserver === 'undefined') return;
  const button = document.querySelector('#twitch-load');
  const region = document.querySelector('#twitch-inline');
  const status = document.querySelector('#twitch-inline-status');
  let frame;
  const fits = () => region.clientWidth >= 400;
  function close(message = '') {
    frame?.remove();
    frame = undefined;
    button.setAttribute('aria-expanded','false');
    button.textContent = 'Load Twitch player here';
    status.textContent = message;
  }
  function refresh() {
    if (!fits() && frame) close('The inline player needs more room. Open Twitch to keep watching.');
    button.hidden = !fits();
  }
  button.addEventListener('click', () => {
    if (frame) return close();
    if (!fits()) return;
    const url = new URL('https://player.twitch.tv/');
    url.searchParams.set('channel','maurointeractive');
    url.searchParams.set('parent',location.hostname);
    url.searchParams.set('autoplay','false');
    frame = document.createElement('iframe');
    frame.className = 'watch-frame';
    frame.title = 'Mauro Interactive Twitch player';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = url.href;
    region.append(frame);
    button.setAttribute('aria-expanded','true');
    button.textContent = 'Close Twitch player';
    status.textContent = '';
  });
  new ResizeObserver(refresh).observe(region);
  refresh();
})();
