'use strict';

// The node page loads its libraries from a CDN; report a failed or stalled load instead of "Loading...".
(function watchNodeLoad() {
  const status = document.querySelector('#status');
  const moduleScript = document.querySelector('script[type="module"]');
  let reported = false;

  function report() {
    if (reported) return;
    reported = true;
    status.textContent = navigator.onLine === false
      ? 'You appear to be offline. Reconnect and reload the page.'
      : 'Could not load the sync libraries. Check your connection and reload the page.';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'Reload';
    retry.addEventListener('click', () => location.reload());
    status.after(retry);
  }

  moduleScript.addEventListener('error', report);
  window.setTimeout(() => {
    if (status.textContent === 'Loading...') report();
  }, 10000);
}());
