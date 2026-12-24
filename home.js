// Home page behaviour. No libraries, no build step, no network calls, nothing stored.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); };
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var EASE = 'cubic-bezier(.32,.72,0,1)';

  // Entrances run from a hidden first frame, so an element is always visible if this never runs.
  function animate(el, frames, ms, delay, easing) {
    if (calm.matches || !el.animate) return;
    el.animate(frames, { duration: ms, delay: delay || 0, easing: easing || EASE, fill: 'backwards' });
  }
  function press(buttons, on) {
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === on)); });
  }
  // The mark points at the hour, like a clock hand. 3 o'clock is 0 degrees.
  function turn(hour) { return hour * 30 - 90 + 'deg'; }
  var MARK = '<svg aria-hidden="true"><use href="#mark"/></svg>';
  var FLAME = '<svg aria-hidden="true" width="24" height="24"><use href="#flame"/></svg>';

  /* 1. The month. The name and weekdays are the real current month; the visits are an example,
        and "today" is always the 24th so there is a filled month to look at on any date. */
  var TODAY = 24;
  var VISITS = { 1: ['coffee', 9], 4: ['taro', 17], 5: ['bakery', 10], 6: ['mix', 11], 9: ['iced', 16], 11: ['matcha', 18], 12: ['cooler', 15], 13: ['mix', 10], 16: ['matcha', 14], 18: ['iced', 17], 19: ['cocoa', 20], 20: ['mix', 11], 22: ['coffee', 9], 23: ['matcha', 18] };
  var now = new Date();
  var lead = (new Date(now.getFullYear(), now.getMonth(), 1).getDay() + 6) % 7;
  var total = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  var html = '', todayWeek = Math.floor((lead + TODAY - 1) / 7);
  for (var w = 0; w * 7 < lead + total; w++) {
    var cells = '', lit = false;
    for (var d = 0; d < 7; d++) {
      var n = w * 7 + d - lead + 1, v = VISITS[n];
      if (n < 1 || n > total) cells += '<span></span>';
      else if (v) {
        lit = true;
        cells += '<span class="day disc ' + (v[0] === 'mix' ? 'k-coffee mix' : 'k-' + v[0]) + '" style="--turn:' + turn(v[1]) + '">' + MARK + '</span>';
      } else cells += '<span class="day num' + (n === TODAY ? ' today" id="today' : '') + '">' + n + '</span>';
    }
    html += '<div class="week' + (lit ? ' lit' : '') + '">' + cells + FLAME + '</div>';
  }
  $('month').textContent = now.toLocaleString('en', { month: 'long' });
  $('weeks').innerHTML = html;
  all('#weeks .disc').forEach(function (el, i) {
    animate(el, [{ opacity: 0, transform: 'scale(1.7)' }, { opacity: 1, transform: 'none' }], 380, 350 + i * 60);
  });

  var today = $('today'), week = $('weeks').children[todayWeek], weekWasLit = week.classList.contains('lit');
  var chips = all('#drinks button'), picked = null;
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      picked = picked === chip ? null : chip;
      press(chips, picked);
      today.className = picked ? 'day disc today k-' + chip.dataset.kind : 'day num today';
      today.style.setProperty('--turn', turn(16));
      today.innerHTML = picked ? MARK : String(TODAY);
      week.classList.toggle('lit', weekWasLit || !!picked);
      $('prompt').textContent = picked ? chip.textContent + ', logged. That’s today sorted.' : 'What did you have today? Tap one.';
      if (!picked) return;
      // The mark flies from the chip that was tapped to today's square.
      var a = chip.getBoundingClientRect(), b = today.getBoundingClientRect();
      var x = a.left + a.width / 2 - b.left - b.width / 2, y = a.top + a.height / 2 - b.top - b.height / 2;
      animate(today, [
        { transform: 'translate(' + x + 'px,' + y + 'px) scale(.7) rotate(-200deg)' },
        { transform: 'translate(' + x * 0.4 + 'px,' + (y * 0.4 - 36) + 'px) scale(1.7) rotate(-60deg)', offset: 0.5 },
        { transform: 'translate(0,0) scale(.9) rotate(0deg)', offset: 0.86 },
        { transform: 'none' }
      ], 620, 0, 'cubic-bezier(.35,.1,.25,1)');
    });
  });

  /* 2. Three screens. They play through once when first seen, then wait for a tap. */
  var steps = all('#steps button'), stage = $('stage'), timer;
  function show(i) {
    press(steps, steps[i]);
    $('track').style.setProperty('--step', i);
    stage.className = 'stage ' + steps[i].className.match(/k-\w+/)[0];
  }
  function play(i) {
    timer = setTimeout(function () { show(i % 3); if (i < 3) play(i + 1); }, 3600);
  }
  var touched = false;
  steps.forEach(function (b, i) {
    b.addEventListener('click', function () { touched = true; clearTimeout(timer); show(i); });
  });

  /* 3. Colour and hour. */
  var hour = $('hour'), marks = all('#marks .disc svg'), balls = all('.balls .disc');
  marks.forEach(function (m, i) { m.style.transitionDelay = i * 30 + 'ms'; });
  function setHour() {
    var h = Number(hour.value), label = (h % 12 || 12) + (h < 12 ? ' am' : ' pm');
    $('hour-label').textContent = label;
    hour.setAttribute('aria-valuetext', label);
    $('marks').style.setProperty('--turn', turn(h));
    balls.forEach(function (b) { b.style.setProperty('--turn', turn(h)); });
  }
  hour.addEventListener('input', setHour);
  setHour();

  /* 4. The fan of cards. Tap one, use the arrows, or swipe. */
  var fan = $('fan'), cards = all('button', fan), middle = 2, places = [];
  function deal(i) {
    middle = (i + cards.length) % cards.length;
    cards.forEach(function (c, j) {
      var d = j - middle;
      if (d > 3) d -= 7;
      if (d < -3) d += 7;
      var wraps = places[j] !== undefined && Math.abs(d - places[j]) > 3;
      if (wraps) c.style.transition = 'none'; // goes round the back instead of flying across
      c.style.setProperty('--d', d);
      c.style.setProperty('--a', Math.abs(d));
      c.setAttribute('aria-pressed', String(d === 0));
      if (wraps) { c.getBoundingClientRect(); c.style.transition = ''; animate(c, [{ opacity: 0 }, { opacity: 1 }], 400); }
      places[j] = d;
    });
    $('card-name').textContent = cards[middle].dataset.name;
  }
  cards.forEach(function (c, i) { c.addEventListener('click', function () { deal(i); }); });
  $('prev').addEventListener('click', function () { deal(middle - 1); });
  $('next').addEventListener('click', function () { deal(middle + 1); });
  var startX = null;
  fan.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  fan.addEventListener('touchend', function (e) {
    var dx = startX === null ? 0 : e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) deal(middle + (dx < 0 ? 1 : -1));
  });
  deal(middle);

  /* 5. Streak. */
  var flames = $('flames');
  for (var f = 1; f <= 6; f++) flames.insertAdjacentHTML('beforeend', '<button type="button" aria-pressed="true" aria-label="Week ' + f + ' visited" data-in="flame">' + FLAME + '</button>');
  var weeks = all('button', flames);
  weeks.forEach(function (b) {
    b.addEventListener('click', function () {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      var run = 0;
      for (var i = weeks.length - 1; i >= 0 && weeks[i].getAttribute('aria-pressed') === 'true'; i--) run++;
      $('streak-title').textContent = run ? run + '-week streak' : 'Start again this week';
    });
  });

  /* 6. Audience. */
  var seg = all('#seg button');
  seg.forEach(function (b, i) {
    b.addEventListener('click', function () {
      press(seg, b);
      $('people').dataset.audience = i;
      $('who').textContent = b.dataset.says;
    });
  });

  /* 7. Questions: one open at a time. */
  var qas = all('.qa');
  qas.forEach(function (qa) {
    qa.querySelector('button').addEventListener('click', function () {
      var open = !qa.classList.contains('open');
      qas.forEach(function (q) {
        var on = q === qa && open;
        q.classList.toggle('open', on);
        q.querySelector('button').setAttribute('aria-expanded', String(on));
      });
    });
  });

  /* 8. Entrances, once each, as things scroll into view. */
  if (!('IntersectionObserver' in window)) return;
  var index = function (el) { return [].indexOf.call(el.parentNode.children, el); };
  var enter = {
    rise: function (el) { animate(el, [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], 640); },
    pop: function (el) { animate(el, [{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'none' }], 460, index(el) * 55); },
    flame: function (el) { animate(el, [{ opacity: 0, transform: 'translateY(14px) scale(.7)' }, { opacity: 1, transform: 'none' }], 420, 200 + index(el) * 90); },
    roll: function () { balls.forEach(function (b, i) { animate(b, [{ transform: 'translateX(-110vw) rotate(-900deg)' }, { transform: 'none' }], 1500, (6 - i) * 110, 'cubic-bezier(.22,1,.36,1)'); }); },
    tour: function () {
      // Wait for the phone itself: on a narrow screen it sits well below the heading.
      var watch = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        watch.disconnect();
        if (!touched && !calm.matches) play(1);
      }, { rootMargin: '0px 0px -40% 0px' });
      watch.observe(stage);
    }
  };
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      seen.unobserve(e.target);
      enter[e.target.dataset.in](e.target);
    });
  }, { threshold: 0.05 });
  all('[data-in]').forEach(function (el) { seen.observe(el); });
})();
