// Google Analytics, gated behind consent.
//
// This file is only loaded when GA_MEASUREMENT_ID is set. Nothing here runs
// otherwise, and with GA off the site makes no third-party requests at all.
//
// GA is loaded ONLY after the visitor accepts. Loading it first and asking
// afterwards - which is what most sites do - sets Google's cookies before
// consent exists, which is exactly what the DPDP Act and GDPR prohibit.
//
// The choice is stored in localStorage, not a cookie, so declining leaves no
// trace on the device at all.

(function () {
  'use strict';

  var KEY = 'sp_consent';
  var loader = document.getElementById('ga-loader');
  if (!loader) return;

  var measurementId = loader.getAttribute('data-ga');
  if (!measurementId) return;

  function loadAnalytics() {
    if (window.__gaLoaded) return;
    window.__gaLoaded = true;

    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    document.head.appendChild(tag);

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('js', new Date());
    // anonymize_ip is redundant on GA4 (it always truncates) but harmless, and
    // makes the intent explicit to anyone auditing this.
    gtag('config', measurementId, { anonymize_ip: true });
  }

  function remember(value) {
    try { localStorage.setItem(KEY, value); } catch (err) { /* private mode */ }
  }

  function stored() {
    try { return localStorage.getItem(KEY); } catch (err) { return null; }
  }

  var choice = stored();
  if (choice === 'granted') { loadAnalytics(); return; }
  if (choice === 'denied') return;

  // No decision yet - ask.
  var bar = document.createElement('div');
  bar.className = 'consent-bar';
  bar.setAttribute('role', 'dialog');
  bar.setAttribute('aria-label', 'Cookie consent');
  bar.innerHTML =
    '<p>We use Google Analytics to see which pages are useful. It sets cookies. ' +
    'Decline and nothing is stored — the site works exactly the same. ' +
    '<a href="/privacy">Privacy policy</a></p>' +
    '<div class="consent-actions">' +
    '<button type="button" class="consent-decline">Decline</button>' +
    '<button type="button" class="consent-accept">Accept</button>' +
    '</div>';

  document.body.appendChild(bar);

  bar.querySelector('.consent-accept').addEventListener('click', function () {
    remember('granted');
    bar.remove();
    loadAnalytics();
  });

  bar.querySelector('.consent-decline').addEventListener('click', function () {
    remember('denied');
    bar.remove();
  });
})();
