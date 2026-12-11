(() => {
  if (document.getElementById('tmr-code')) return;

  const queue = window._tmr || (window._tmr = []);
  queue.push({ id: '3828605', type: 'pageView', start: Date.now() });

  const script = document.createElement('script');
  script.id = 'tmr-code';
  script.async = true;
  script.src = 'https://top-fwz1.mail.ru/js/code.js';
  document.head.append(script);
})();
