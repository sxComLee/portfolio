(function () {
  var ENDPOINT = 'https://portfolio-visit-logger.sxcomlee.workers.dev/collect';
  var endpoint = (typeof window !== 'undefined' && window.__VISIT_ENDPOINT__) || ENDPOINT;
  if (!endpoint || typeof location === 'undefined') return;
  // Skip local file:// and http:// previews; only transmit on deployed HTTPS origins.
  if (location.protocol !== 'https:' || location.hostname === 'localhost') return;

  function clean(value, maxLen) {
    if (typeof value !== 'string') return '';
    return value.trim().slice(0, maxLen);
  }

  function send(eventName, targetPath) {
    try {
      var payload = JSON.stringify({
        path: clean(targetPath || (location.pathname + location.search), 240),
        event: eventName === 'demo_click' ? 'demo_click' : 'pageview',
        title: clean(document.title || '', 140),
        ref: clean(document.referrer || '', 300),
        screen: clean((window.screen ? window.screen.width + 'x' + window.screen.height : ''), 32),
        lang: clean(navigator.language || '', 24)
      });
      if (navigator.sendBeacon && navigator.sendBeacon(endpoint, new Blob([payload], { type: 'text/plain;charset=UTF-8' }))) {
        return;
      }
      if (typeof fetch === 'function') {
        fetch(endpoint, {
          method: 'POST',
          body: payload,
          keepalive: true,
          mode: 'cors',
          credentials: 'omit',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' }
        }).catch(function () {});
      }
    } catch (_) {}
  }

  send('pageview');

  document.addEventListener('click', function (ev) {
    try {
      var link = ev.target && ev.target.closest ? ev.target.closest('a.card-figure, a.card-link, a.primary') : null;
      if (!link || !link.href) return;
      var url = new URL(link.href, location.href);
      if (url.origin === location.origin && url.pathname.indexOf('/demos/') !== -1) {
        send('demo_click', url.pathname + url.search);
      }
    } catch (_) {}
  }, { passive: true, capture: true });
})();
