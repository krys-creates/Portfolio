/**
 * hygia-teaser.js
 * A small, closable "coming soon" card for the Hygia project on the home page
 * (/WORKS), with a link to the product pitch.
 *
 * The card opens by itself at most once per browsing session, once the visitor
 * has scrolled a little way into the works section. After it is closed (or when
 * the visitor comes back from another page) a small "Hygia" tab stays in the
 * corner, and clicking it brings the card back.
 */
(function () {
  'use strict';

  var works = document.getElementById('works');
  if (!works) return;

  var KEY = 'hygiaTeaserShown';
  var PITCH_URL = 'https://drive.google.com/file/d/17Mmufu1w4DOOqgrlhi0YPDdYbpxaJQVr/view';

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

  // ---- build the card and the reopen tab ---------------------------------
  var card = document.createElement('aside');
  card.className = 'hygia-teaser';
  card.id = 'hygia-teaser';
  card.setAttribute('aria-label', 'Hygia, coming soon');
  card.setAttribute('aria-hidden', 'true');
  card.innerHTML =
    '<button class="hygia-teaser__close" type="button" aria-label="Close">&times;</button>' +
    '<img class="hygia-teaser__logo" src="assets/images/hygia-logo.png" alt="" width="52" height="51">' +
    '<div class="hygia-teaser__body">' +
      '<p class="hygia-teaser__eyebrow"><span>//</span> coming soon</p>' +
      '<h2 class="hygia-teaser__title">Hygia</h2>' +
      '<p class="hygia-teaser__text">AI-powered app that streamlines coordinated hospital cleaning services.</p>' +
      '<a class="hygia-teaser__link" href="' + PITCH_URL + '" target="_blank" rel="noopener noreferrer">view product pitch here &gt;</a>' +
    '</div>';

  var tab = document.createElement('button');
  tab.type = 'button';
  tab.className = 'hygia-tab';
  tab.setAttribute('aria-controls', 'hygia-teaser');
  tab.setAttribute('aria-expanded', 'false');
  tab.innerHTML =
    '<img class="hygia-tab__logo" src="assets/images/hygia-logo.png" alt="" width="26" height="25">' +
    '<span>Hygia <span class="hygia-tab__soon">// soon</span></span>';

  var closeBtn = card.querySelector('.hygia-teaser__close');
  var footer = document.querySelector('.site-footer');
  var opened = false;   // the card has been shown (now or earlier this session)

  document.body.appendChild(card);
  document.body.appendChild(tab);

  // keep both clear of the footer (its LinkedIn button sits in the same corner)
  function dock() {
    var gap = window.innerWidth <= 640 ? 14 : 20;
    var overlap = footer ? window.innerHeight - footer.getBoundingClientRect().top : 0;
    var bottom = overlap > 0 ? (overlap + 10) + 'px' : '';
    var fits = overlap + 10 > gap;
    card.style.bottom = fits ? bottom : '';
    tab.style.bottom = fits ? bottom : '';
  }

  function onKeydown(e) {
    if (e.key === 'Escape') close();
  }

  function showCard() {
    tab.classList.remove('is-visible');
    tab.setAttribute('aria-expanded', 'true');
    card.classList.add('is-open');
    card.setAttribute('aria-hidden', 'false');
    document.addEventListener('keydown', onKeydown);
    dock();
  }

  function showTab() {
    tab.classList.add('is-visible');
    tab.setAttribute('aria-expanded', 'false');
    dock();
  }

  function close() {
    var hadFocus = card.contains(document.activeElement);
    card.classList.remove('is-open');
    card.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', onKeydown);
    showTab();
    // keyboard users: land on the tab that brings the card back
    if (hadFocus) window.setTimeout(function () { tab.focus({ preventScroll: true }); }, 60);
  }

  closeBtn.addEventListener('click', close);

  tab.addEventListener('click', function () {
    showCard();
    window.setTimeout(function () { closeBtn.focus({ preventScroll: true }); }, 60);
  });

  window.addEventListener('scroll', dock, { passive: true });
  window.addEventListener('resize', dock);

  // ---- when to show it ---------------------------------------------------
  var armed = !document.documentElement.classList.contains('is-loading');
  var lastCheck = 0;

  function mobileNoticeOpen() {
    return !!document.querySelector('.mobile-notice.is-open');
  }

  function open() {
    if (opened) return;
    opened = true;
    markShown();                         // won't auto-open again this session
    showCard();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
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

  // already seen this session: no popup, just the tab that brings it back
  if (wasShown()) {
    opened = true;
    showTab();
    return;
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
