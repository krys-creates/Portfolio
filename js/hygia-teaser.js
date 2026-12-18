/**
 * hygia-teaser.js
 * A small, closable "coming soon" card for the Hygia project, shown on the
 * home page (/WORKS) once the visitor has scrolled a little way into the works
 * section. It appears at most once per browsing session: it is marked as seen
 * the moment it is shown, so going to another page and coming back to /WORKS
 * does not bring it up again, whether or not it was closed.
 */
(function () {
  'use strict';

  var works = document.getElementById('works');
  if (!works) return;

  var KEY = 'hygiaTeaserShown';

  // ---- "already shown this session?" -------------------------------------
  // sessionStorage first; window.name is the fallback for browsers that block
  // storage (it also survives page-to-page navigation within the same tab).
  function wasShown() {
    try {
      if (window.sessionStorage.getItem(KEY)) return true;
    } catch (e) { /* storage blocked */ }
    return String(window.name || '').indexOf(KEY) !== -1;
  }

  function markShown() {
    try {
      window.sessionStorage.setItem(KEY, '1');
    } catch (e) { /* storage blocked */ }
    try {
      if (String(window.name || '').indexOf(KEY) === -1) {
        window.name = (window.name ? window.name + ' ' : '') + KEY;
      }
    } catch (e) { /* ignore */ }
  }

  if (wasShown()) return;

  // ---- build the card ----------------------------------------------------
  var card = document.createElement('aside');
  card.className = 'hygia-teaser';
  card.setAttribute('aria-label', 'Hygia, coming soon');
  card.setAttribute('aria-hidden', 'true');
  card.innerHTML =
    '<button class="hygia-teaser__close" type="button" aria-label="Close">&times;</button>' +
    '<img class="hygia-teaser__logo" src="assets/images/hygia-logo.png" alt="" width="52" height="51">' +
    '<div class="hygia-teaser__body">' +
      '<p class="hygia-teaser__eyebrow"><span>//</span> coming soon</p>' +
      '<h2 class="hygia-teaser__title">Hygia</h2>' +
      '<p class="hygia-teaser__text">AI-powered app that streamlines coordinated hospital cleaning services.</p>' +
    '</div>';

  var closeBtn = card.querySelector('.hygia-teaser__close');
  var opened = false;

  function close() {
    card.classList.remove('is-open');
    card.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', onKeydown);
  }

  function onKeydown(e) {
    if (e.key === 'Escape') close();
  }

  closeBtn.addEventListener('click', close);

  function open() {
    if (opened) return;
    opened = true;
    markShown();                         // seen from now on, closed or not
    document.body.appendChild(card);
    // let the browser paint the hidden state first so the slide-in animates
    window.setTimeout(function () {
      card.classList.add('is-open');
      card.setAttribute('aria-hidden', 'false');
      document.addEventListener('keydown', onKeydown);
    }, 30);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
  }

  // ---- when to show it ---------------------------------------------------
  var armed = !document.documentElement.classList.contains('is-loading');
  var lastCheck = 0;

  function mobileNoticeOpen() {
    return !!document.querySelector('.mobile-notice.is-open');
  }

  function check() {
    if (opened || !armed) return;
    // a little way into the works section (not on arrival at the top of the page)
    var reached = works.getBoundingClientRect().top < (window.innerHeight || 800) * 0.4;
    if (!reached) return;
    if (mobileNoticeOpen()) {            // don't stack two popups on a phone
      window.setTimeout(check, 1200);
      return;
    }
    open();
  }

  function onScroll() {
    var now = Date.now();
    if (now - lastCheck < 120) return;   // cheap throttle
    lastCheck = now;
    check();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  if (!armed) {
    document.addEventListener('pageloader:done', function () {
      armed = true;
      window.setTimeout(check, 900);     // short pause after the loading screen
    }, { once: true });
  } else {
    window.setTimeout(check, 900);       // arrived with #works already in view
  }
})();
