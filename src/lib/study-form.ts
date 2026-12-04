/*
  Client-side behaviour for every template's study form. Import it from a
  <script> in the form component. Markup contract:
    <form data-study-form action="/api/submit" method="post">
      <input type="hidden" name="source" data-source />
      <button type="submit" data-label="Submit" data-wait="Please wait...">
      <p data-error hidden>...</p>
*/

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const form = document.querySelector<HTMLFormElement>('[data-study-form]');

if (form) {
  // Lead source: fbclid -> Facebook, gclid -> Google Ads, else ?utm_platform=...
  const params = new URLSearchParams(location.search);
  const source = params.has('fbclid')
    ? 'Facebook'
    : params.has('gclid')
      ? 'Google Ads'
      : (params.get('utm_platform') ?? '');
  const sourceInput = form.querySelector<HTMLInputElement>('[data-source]');
  if (sourceInput) sourceInput.value = source;

  // Submit with fetch so we can show "Please wait..." and an inline error.
  // Without JS the form still posts and the endpoint redirects.
  const button = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const error = form.querySelector<HTMLElement>('[data-error]')!;
  if (params.has('error')) error.hidden = false; // no-JS post bounced back

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    error.hidden = true;
    button.disabled = true;
    button.textContent = button.dataset.wait ?? '';
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error ?? res.statusText);
      window.dataLayer?.push({ event: 'study_form_submitted' });
      location.assign(data.redirect ?? '/questionnaire-submitted');
    } catch {
      error.hidden = false;
      button.disabled = false;
      button.textContent = button.dataset.label ?? '';
    }
  });
}

export {};
