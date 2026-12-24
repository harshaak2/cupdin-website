// Scroll motion for the home page. The page still scrolls normally: nothing intercepts the
// wheel or touch. Values follow the scroll position and glide the last little way.
// Runs after home.js. Does nothing when the visitor has asked for reduced motion.
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var $ = function (sel) { return document.querySelector(sel); };
  var clamp = function (n) { return n < 0 ? 0 : n > 1 ? 1 : n; };
  document.documentElement.classList.add('sx');

  var hero = $('.hero'), tour = $('#tour'), fan = $('#fan'), marks = $('#marks'), hour = $('#hour');
  var steps = [].slice.call(document.querySelectorAll('#steps button'));

  /* Values that glide: element, CSS variable, and where it should be for this scroll position. */
  var glides = [{ el: hero, name: '--out', at: function (vh) { return clamp(-hero.getBoundingClientRect().top / (vh * 0.8)); } }];
  [].forEach.call(document.querySelectorAll('.time, .share, .closing'), function (band) {
    glides.push({ el: band, name: '--in', at: function (vh) { return clamp((vh - band.getBoundingClientRect().top) / (vh * 0.65)); } });
  });
  glides.push({
    el: fan, name: '--open',
    at: function (vh) { return clamp((vh - fan.getBoundingClientRect().top) / (vh * 0.6)); },
    after: function (value) { fan.classList.toggle('opening', value < 0.999); }
  });

  /* The marks wind from 8 am to 4 pm as they rise, until the visitor takes the slider. */
  var mine = false;
  ['pointerdown', 'keydown'].forEach(function (type) { hour.addEventListener(type, function () { mine = true; }); });
  function wind(vh) {
    if (mine) return;
    var h = 8 + Math.round(clamp((vh - marks.getBoundingClientRect().top) / (vh * 0.75)) * 8);
    if (Number(hour.value) === h) return;
    hour.value = h;
    hour.dispatchEvent(new Event('input'));
  }

  /* The tour: pinned when the window is tall enough to hold it. */
  var pin = document.createElement('div');
  pin.className = 'tour-pin';
  while (tour.firstChild) pin.appendChild(tour.firstChild);
  tour.appendChild(pin);
  var pinned = false, shown = -1;
  function fit() {
    pinned = window.innerHeight >= 600;
    tour.classList.toggle('pinned', pinned);
    shown = -1;
  }
  function turnPages(vh) {
    if (!pinned) return;
    var box = tour.getBoundingClientRect();
    var i = Math.min(2, Math.floor(clamp(-box.top / (box.height - vh)) * 3));
    // A click from here also stops home.js playing the screens by itself.
    if (i !== shown) { shown = i; steps[i].click(); }
  }
  // Tapping a step moves the page to that step, so the screen and scroll position agree.
  steps.forEach(function (b, i) {
    b.addEventListener('click', function (e) {
      if (!pinned || !e.isTrusted) return;
      var box = tour.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + box.top + (box.height - window.innerHeight) * (i + 0.5) / 3, behavior: 'smooth' });
    });
  });

  var queued = false;
  function frame() {
    queued = false;
    var vh = window.innerHeight, moving = false;
    glides.forEach(function (g) {
      var goal = g.at(vh);
      var next = g.now === undefined ? goal : g.now + (goal - g.now) * 0.14;
      if (Math.abs(goal - next) < 0.001) next = goal; else moving = true;
      if (next === g.now) return;
      g.now = next;
      g.el.style.setProperty(g.name, next.toFixed(4));
      if (g.after) g.after(next);
    });
    wind(vh);
    turnPages(vh);
    if (moving) queue();
  }
  function queue() {
    if (!queued) { queued = true; requestAnimationFrame(frame); }
  }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', function () { fit(); queue(); });
  fit();
  frame();
})();
