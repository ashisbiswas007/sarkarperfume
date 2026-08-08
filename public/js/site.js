// Public site JS. Two jobs, no dependencies, no cookies.

(function () {
  'use strict';

  /* Mobile nav */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  /*
   * Affiliate click tracking.
   *
   * This deliberately does NOT intercept the click or redirect it. The link's
   * href is the real Amazon URL and navigation proceeds exactly as it would
   * without this script - Amazon's Operating Agreement forbids obscuring where
   * a link goes, and a /go/ style redirect would do exactly that.
   *
   * sendBeacon queues the request at the browser level, so it survives the
   * page being torn down by the navigation. If it is unavailable or blocked,
   * we simply lose the datapoint; the click itself is unaffected.
   */
  document.addEventListener(
    'click',
    function (event) {
      var link = event.target.closest ? event.target.closest('[data-affiliate]') : null;
      if (!link) return;

      var payload = JSON.stringify({ slug: link.getAttribute('data-affiliate') });

      try {
        if (navigator.sendBeacon) {
          navigator.sendBeacon('/api/click', new Blob([payload], { type: 'application/json' }));
        } else {
          fetch('/api/click', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
            keepalive: true,
          }).catch(function () {});
        }
      } catch (err) {
        /* Tracking must never break the outbound link. */
      }
    },
    true
  );
})();
