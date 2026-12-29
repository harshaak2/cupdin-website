// Website visits and store clicks, sent to Google Analytics (same property as the app).
// The tag only loads on cupdin.com, so local previews send nothing.
(function () {
  'use strict';
  var ID = 'G-8S7C7NS8CZ';
  var live = /(^|\.)cupdin\.com$/.test(location.hostname);

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  // No cookies in the EEA, the UK and Switzerland, where they would need a consent banner.
  gtag('consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    region: ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH']
  });
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  gtag('js', new Date());
  gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  if (live) {
    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(tag);
  }

  // Google Play hands `referrer` to the app on install, so Analytics can tell that
  // an Android install came through the website. The App Store has no equivalent.
  function playUrl(href) {
    var url = new URL(href, location.href), from = new URLSearchParams(location.search);
    var referrer = new URLSearchParams({ utm_source: from.get('utm_source') || 'cupdin.com', utm_medium: 'website' });
    if (from.get('utm_campaign')) referrer.set('utm_campaign', from.get('utm_campaign'));
    url.searchParams.set('referrer', referrer.toString());
    return url.href;
  }

  function storeClick(store, place, done) {
    var params = { store: store, place: place };
    if (done && live) { params.event_callback = done; params.event_timeout = 800; }
    gtag('event', 'store_click', params);
    if (done && !live) done();
  }

  window.cupdin = { playUrl: playUrl, storeClick: storeClick };

  // How far down a page people get. Analytics itself only records 90%.
  var marks = [25, 50, 75];
  function depth() {
    var page = document.documentElement, room = page.scrollHeight - window.innerHeight;
    // A page that fits on the screen has nothing to scroll.
    if (room < window.innerHeight / 2) return;
    var seen = (window.scrollY + window.innerHeight) / page.scrollHeight * 100;
    while (marks.length && seen >= marks[0]) gtag('event', 'scroll_depth', { percent_scrolled: marks.shift() });
  }
  window.addEventListener('scroll', function () { if (window.scrollY > 0) depth(); }, { passive: true });

  document.addEventListener('DOMContentLoaded', function () {
    [].forEach.call(document.querySelectorAll('a[href*="play.google.com/store/apps"]'), function (a) { a.href = playUrl(a.href); });
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="play.google.com/store/apps"], a[href*="apps.apple.com/app"]');
    if (a) storeClick(a.href.indexOf('play.google.com') > -1 ? 'google_play' : 'app_store', location.pathname);
  });
})();
