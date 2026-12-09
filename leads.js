(() => {
  const consentVersion = 'courier-v1';
  const storageKey = 'courier-leads-v1';
  let preference;

  try {
    preference = JSON.parse(sessionStorage.getItem(storageKey));
  } catch {
    preference = null;
  }

  function report(kind, retry = false) {
    if (!preference?.session) return;
    const body = JSON.stringify({ consent: consentVersion, session: preference.session, kind });
    fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true
    }).then(response => {
      if (retry && response.status >= 500) setTimeout(() => report(kind), 1500);
    }).catch(() => {
      if (retry) setTimeout(() => report(kind), 1500);
    });
  }

  document.querySelectorAll('a.contact, a.contacts').forEach(link => {
    link.addEventListener('click', () => report('contact'));
    link.addEventListener('auxclick', event => {
      if (event.button === 1) report('contact');
    });
  });

  if (preference?.session) {
    report('visit', true);
    return;
  }
  if (preference?.declined) return;

  const prompt = document.createElement('aside');
  prompt.setAttribute('aria-label', 'Аналитика сайта');
  prompt.style.cssText = 'position:fixed;z-index:10;inset:auto 12px max(12px,env(safe-area-inset-bottom)) 12px;margin:auto;max-width:31rem;padding:14px;background:#232430;color:#fff;border:1px solid #67697e;border-radius:12px;font:14px/1.35 Arial,sans-serif;box-shadow:0 6px 25px #0006;transform:translateY(calc(-1 * clamp(58px, 13dvh, 105px)))';

  const description = document.createElement('p');
  description.style.margin = '0 0 10px';
  description.textContent = 'Разрешите отправить в служебный Telegram-чат уведомление о посещении сайта и нажатии кнопки связи? В уведомлении будут номер лида и тип действия.';
  prompt.append(description);

  function choose(accepted) {
    preference = accepted
      ? { session: Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('') }
      : { declined: true };
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(preference));
    } catch {
      // The preference still applies while this page remains open.
    }
    prompt.remove();
    document.querySelector('.actions .contact')?.focus({ preventScroll: true });
    if (accepted) report('visit', true);
  }

  for (const [label, accepted] of [['Разрешить', true], ['Нет, спасибо', false]]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.style.cssText = 'margin-right:8px;padding:7px 12px;font:inherit;cursor:pointer;border:0;border-radius:6px;color:#161622;background:#f4f4f6';
    button.addEventListener('click', () => choose(accepted));
    prompt.append(button);
  }

  document.body.append(prompt);
})();
