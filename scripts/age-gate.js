/*
 * SUN ICE — age gate overlay
 * Shows a yes/no 21+ confirmation. Remembers the answer in localStorage.
 * Drop into any page with <script src="scripts/age-gate.js"></script>
 */
// Benign ResizeObserver browser noise — never a real error. Swallow at every layer.
(function () {
  var RO = 'ResizeObserver';
  var origError = console.error;
  console.error = function () {
    var m = arguments[0];
    if (typeof m === 'string' && m.indexOf(RO) !== -1) return;
    return origError.apply(console, arguments);
  };
  function swallow(e) {
    var m = (e && (e.message || (e.error && e.error.message))) || '';
    if (typeof m === 'string' && m.indexOf(RO) !== -1) {
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      if (e.preventDefault) e.preventDefault();
      return false;
    }
  }
  window.addEventListener('error', swallow, true);
  window.addEventListener('unhandledrejection', swallow, true);
})();

(function () {
  var KEY = 'sunice_age_ok_v1';

  try {
    if (localStorage.getItem(KEY) === '1') return;
  } catch (_) { /* private mode — show every time */ }

  // ---- Build DOM ----
  var style = document.createElement('style');
  style.textContent = '\
    .age-gate{position:fixed;inset:0;z-index:9999;background:rgba(17,17,17,0.96);display:flex;align-items:center;justify-content:center;padding:24px;font-family:"Helvetica Neue",Arial,sans-serif;color:#fff}\
    .age-gate__inner{max-width:480px;width:100%;text-align:center}\
    .age-gate__logo{width:140px;height:auto;margin:0 auto 28px;display:block}\
    .age-gate h2{font-family:"Impact","Arial Black",sans-serif;font-weight:900;text-transform:uppercase;letter-spacing:-0.01em;line-height:0.95;font-size:48px;margin:0 0 16px}\
    .age-gate p{font-size:15px;line-height:1.5;margin:0 0 32px;color:rgba(255,255,255,0.72)}\
    .age-gate__row{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}\
    .age-gate__btn{font-family:inherit;font-weight:700;font-size:14px;letter-spacing:0.04em;text-transform:uppercase;padding:16px 32px;border-radius:999px;border:2px solid #fff;background:transparent;color:#fff;cursor:pointer;min-width:140px}\
    .age-gate__btn--yes{background:#FFCC00;color:#111;border-color:#FFCC00}\
    .age-gate__btn--yes:hover{background:#FFD633}\
    .age-gate__btn--no:hover{background:rgba(255,255,255,0.08)}\
    .age-gate__legal{position:absolute;left:24px;right:24px;bottom:32px;text-align:center;font-size:11px;color:rgba(255,255,255,0.45);line-height:1.5;margin:0}\
    .age-gate__deny{position:fixed;inset:0;background:#111;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;z-index:10000;font-family:"Helvetica Neue",Arial,sans-serif}\
    .age-gate__deny h2{font-size:32px;margin:0 0 12px;font-family:"Impact","Arial Black",sans-serif;text-transform:uppercase}\
    .age-gate__deny p{color:rgba(255,255,255,0.6);max-width:380px;font-size:14px;line-height:1.5}\
    body.age-locked{overflow:hidden}\
  ';
  document.head.appendChild(style);

  // Try to find the logo relative to the page (works whether page is at root or nested)
  // Dedicated age verification logo (different from the in-page nav logo)
  var logoSrc = '/assets/logo/age_verification.png';

  var overlay = document.createElement('div');
  overlay.className = 'age-gate';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'age-gate-title');
  overlay.innerHTML = '\
    <div class="age-gate__inner">\
      <img class="age-gate__logo" src="' + logoSrc + '" alt="SUN ICE"/>\
      <h2 id="age-gate-title">Are you 21 or older?</h2>\
      <p>You must be of legal drinking age to enter this site.</p>\
      <div class="age-gate__row">\
        <button type="button" class="age-gate__btn age-gate__btn--no" data-age="no">I&rsquo;m under 21</button>\
        <button type="button" class="age-gate__btn age-gate__btn--yes" data-age="yes">Yes, I&rsquo;m 21+</button>\
      </div>\
      <p class="age-gate__legal">By entering this site you accept our terms. Please drink responsibly.</p>\
    </div>\
  ';

  function mount() {
    document.body.classList.add('age-locked');
    document.body.appendChild(overlay);
    overlay.querySelector('.age-gate__btn--yes').focus();

    overlay.addEventListener('click', function (e) {
      var t = e.target.closest('[data-age]');
      if (!t) return;
      if (t.getAttribute('data-age') === 'yes') {
        try { localStorage.setItem(KEY, '1'); } catch (_) {}
        document.body.classList.remove('age-locked');
        overlay.remove();
      } else {
        // Show denial screen, no way to bypass without page reload
        overlay.innerHTML = '\
          <div class="age-gate__inner">\
            <h2>Sorry.</h2>\
            <p>You must be of legal drinking age to visit SUN ICE.</p>\
          </div>\
        ';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
