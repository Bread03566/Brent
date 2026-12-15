const escapeHtml = value =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const style = `
:root {
  --paper: #faf7ef;
  --card: #fffef9;
  --ink: #333631;
  --ink-soft: #5f635b;
  --blue: #82bace;
  --blue-soft: #e6eff0;
  --blue-ink: #356979;
  --rule: #d5d4ca;
  --serif: Baskerville, "Baskerville Old Face", "Times New Roman", Georgia, serif;
  --sans: "Segoe UI", system-ui, -apple-system, sans-serif;
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
}
* { box-sizing: border-box }
[hidden] { display: none !important }
body {
  margin: 0;
  min-height: 100svh;
  display: grid;
  place-items: center;
  background: var(--blue-soft);
  color: var(--ink);
  font: 15px/1.55 var(--sans);
  padding: clamp(18px, 4vw, 36px);
}
main {
  width: min(100%, 540px);
  background: var(--card);
  border: 1px solid #b8c7c5;
  outline: 1px solid #b8c7c5;
  outline-offset: -10px;
  padding: clamp(28px, 6vw, 56px) clamp(22px, 5vw, 48px);
  box-shadow: 0 18px 42px rgba(51, 54, 49, 0.09);
}
.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  font-size: 13px;
  color: var(--blue-ink);
  text-decoration: none;
  margin-bottom: 14px;
}
header { text-align: center; margin-bottom: 24px }
.portrait {
  width: 92px;
  height: 92px;
  margin: 0 auto 16px;
  padding: 4px;
  border-radius: 50%;
  background: var(--paper);
  border: 1px solid var(--blue);
  box-shadow: 0 6px 16px rgba(51, 54, 49, 0.09);
}
.portrait img {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  object-position: 52% 40%;
}
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--blue-ink);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: .18em;
  text-transform: uppercase;
}
.small-rule { width: 24px; height: 2px; background: var(--blue) }
h1 {
  font: normal clamp(30px, 6.2vw, 42px)/1.08 var(--serif);
  letter-spacing: -.03em;
  margin: 12px 0 10px;
  color: var(--ink);
}
.subtitle { margin: 0; color: var(--ink-soft); font-size: 14.5px }
.alert {
  background: #fdf2ee;
  border: 1px solid #d9a89a;
  color: #7c2f1d;
  padding: 12px 14px;
  margin: 0 0 20px;
  font-size: 14px;
}
.field { margin-bottom: 18px }
label, legend {
  display: block;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: .04em;
  color: var(--ink);
  margin-bottom: 7px;
}
fieldset { border: 0; margin: 0 0 18px; padding: 0 }
.radio-group { display: grid; grid-template-columns: 1fr 1fr; gap: 10px }
.radio-option {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 46px;
  padding: 10px 14px;
  background: var(--paper);
  border: 1px solid var(--rule);
  font-weight: 500;
  letter-spacing: 0;
  margin: 0;
  cursor: pointer;
  transition: border-color 160ms ease, background-color 160ms ease;
}
.radio-option:has(input:checked) {
  border-color: var(--blue-ink);
  background: rgba(130, 186, 206, 0.14);
}
input[type=radio] { accent-color: var(--blue-ink); width: 17px; height: 17px; margin: 0; flex: none }
input:not([type=radio]) {
  width: 100%;
  min-height: 46px;
  padding: 11px 13px;
  font: 15px/1.3 var(--sans);
  color: var(--ink);
  background: var(--paper);
  border: 1px solid #b5b4a9;
  border-radius: 6px;
}
.submit-btn, .return-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .5em;
  width: 100%;
  min-height: 50px;
  padding: 13px 22px;
  border: 0;
  border-radius: 999px;
  background: var(--ink);
  color: var(--paper);
  font: 500 15px/1.1 var(--sans);
  text-decoration: none;
  cursor: pointer;
  margin-top: 8px;
  transition: transform 160ms var(--ease-out), background-color 180ms var(--ease-out);
}
.submit-btn:active, .return-btn:active { transform: scale(0.97) }
.submit-btn[disabled] { opacity: .65; cursor: progress }
.thanks-note {
  text-align: center;
  margin: 0 0 24px;
  color: var(--ink-soft);
  font-size: 15.5px;
}
.thanks-meta {
  text-align: center;
  padding: 14px 16px;
  background: var(--paper);
  border: 1px solid var(--rule);
  margin-bottom: 24px;
  font: italic 16px/1.4 var(--serif);
  color: var(--ink);
}
a:focus-visible, button:focus-visible, input:focus-visible {
  outline: 3px solid var(--blue-ink);
  outline-offset: 4px;
}
@media (hover: hover) and (pointer: fine) {
  .submit-btn:hover, .return-btn:hover { background: var(--blue-ink) }
  .back-link:hover { text-decoration: underline }
}
@media (max-width: 420px) {
  .radio-group { grid-template-columns: 1fr }
  .eyebrow { font-size: 9.5px; letter-spacing: .13em }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition: none !important }
}
`;

function page(content, title = 'RSVP · Brent Raven’s Celebration', status = 200) {
  return new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#e6eff0"><meta name="robots" content="noindex"><title>${escapeHtml(title)}</title><style>${style}</style><body><main>${content}</main></body></html>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } }
  );
}

function renderForm({ id, name = '', attending = '', guests = '1', error = '' }) {
  const safeId = escapeHtml(id);
  const safeName = escapeHtml(name);
  const safeGuests = escapeHtml(guests === '' ? '1' : String(guests));
  const yesChecked = attending === 'yes' ? ' checked' : '';
  const noChecked = attending === 'no' ? ' checked' : '';
  const partyHidden = attending === 'no' ? ' hidden' : '';
  const alertHtml = error
    ? `<div id="rsvp-alert" class="alert" role="alert">${escapeHtml(error)}</div>`
    : `<div id="rsvp-alert" class="alert" role="alert" hidden></div>`;

  return `
    <a class="back-link" href="/"><span aria-hidden="true">←</span> Back to Brent’s invitation</a>
    <header>
      <div class="portrait"><img src="/photos/brent-13-small.webp" alt="Brent Raven laughing and looking toward the camera"></div>
      <p class="eyebrow"><span class="small-rule" aria-hidden="true"></span> Holy Christening &amp; First Birthday</p>
      <h1>Will you join us for Brent’s special day?</h1>
      <p class="subtitle">Saturday, December 19, 2026 · St. Isidore Parish &amp; Coffee Press</p>
    </header>
    ${alertHtml}
    <form method="post" id="rsvp-form">
      <input type="hidden" name="id" value="${safeId}">
      <div class="field">
        <label for="name">Your name</label>
        <input id="name" name="name" autocomplete="name" maxlength="100" value="${safeName}" required>
      </div>
      <fieldset>
        <legend>Can you join us?</legend>
        <div class="radio-group">
          <label class="radio-option"><input type="radio" name="attending" value="yes"${yesChecked} required> I’ll be there</label>
          <label class="radio-option"><input type="radio" name="attending" value="no"${noChecked}> Can’t make it</label>
        </div>
      </fieldset>
      <div id="party" class="field"${partyHidden}>
        <label for="guests">Guests attending, including you</label>
        <input id="guests" name="guests" type="number" min="1" max="99" value="${safeGuests}">
      </div>
      <button type="submit" class="submit-btn" id="submit-btn">Send RSVP</button>
    </form>
    <script>
      const form = document.querySelector('#rsvp-form');
      const partyBox = document.querySelector('#party');
      const guestsInput = document.querySelector('#guests');
      const alertBox = document.querySelector('#rsvp-alert');
      const submitBtn = document.querySelector('#submit-btn');
      const STORAGE_KEY = 'brent-rsvp-draft';

      function sync() {
        const attending = form.elements.attending.value;
        const decline = attending === 'no';
        partyBox.hidden = decline;
        guestsInput.disabled = decline;
      }

      function saveDraft() {
        try {
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
            name: form.elements.name.value,
            attending: form.elements.attending.value,
            guests: guestsInput.value,
          }));
        } catch {}
      }

      // Restore draft only on fresh empty GET if user navigated back after a failure
      if (!form.elements.name.value && !form.elements.attending.value) {
        try {
          const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
          if (saved) {
            if (saved.name) form.elements.name.value = saved.name;
            if (saved.attending) {
              const radio = form.querySelector('input[name="attending"][value="' + saved.attending + '"]');
              if (radio) radio.checked = true;
            }
            if (saved.guests) guestsInput.value = saved.guests;
          }
        } catch {}
      }

      form.addEventListener('input', saveDraft);
      form.addEventListener('change', () => { sync(); saveDraft(); });
      sync();

      form.addEventListener('submit', async event => {
        if (!form.reportValidity()) return;
        event.preventDefault();
        saveDraft();
        alertBox.hidden = true;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending reply…';
        try {
          const res = await fetch(form.getAttribute('action') || location.pathname, {
            method: 'POST',
            body: new FormData(form),
            headers: { 'x-rsvp-fetch': '1' },
          });
          const html = await res.text();
          if (res.ok) {
            try { sessionStorage.removeItem(STORAGE_KEY); } catch {}
            document.open();
            document.write(html);
            document.close();
            return;
          }
          const parser = new DOMParser();
          const doc = parser.parseFromString(html, 'text/html');
          const serverMsg = doc.querySelector('#rsvp-alert')?.textContent?.trim();
          alertBox.textContent = serverMsg || 'Please check your reply and try sending again. Your answers are still here.';
          alertBox.hidden = false;
          alertBox.scrollIntoView({ behavior: 'auto', block: 'nearest' });
        } catch {
          alertBox.textContent = 'We couldn’t save your reply right now. Your answers are still here — please try sending again.';
          alertBox.hidden = false;
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send RSVP';
        }
      });
    </script>
  `;
}

function renderThankYou(name, attending, guests) {
  const safeName = escapeHtml(name);
  const heading = attending === 'yes' ? `Thank you, ${safeName}!` : `Thank you, ${safeName}.`;
  const note = attending === 'yes'
    ? `We’re so glad you can celebrate Brent Raven’s Holy Christening and first birthday with us — we’ve saved your reply for ${guests === 1 ? '1 guest' : `${guests} guests`}.`
    : 'Thank you for letting our family know. We’ll miss having you with us, and we’re grateful for your love and prayers for Brent Raven as he turns one.';

  return `
    <header>
      <div class="portrait"><img src="/photos/brent-13-small.webp" alt="Brent Raven laughing and looking toward the camera"></div>
      <p class="eyebrow"><span class="small-rule" aria-hidden="true"></span> Reply saved</p>
      <h1>${heading}</h1>
    </header>
    <p class="thanks-note">${note}</p>
    <p class="thanks-meta">Saturday, December 19, 2026<br>9:00 AM St. Isidore Parish, Lucena City · 11:00 AM Coffee Press</p>
    <a class="return-btn" href="/"><span aria-hidden="true">←</span> Back to Brent’s invitation</a>
    <script>try { sessionStorage.removeItem('brent-rsvp-draft'); } catch {}</script>
  `;
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (!['/', '/rsvp', '/rsvp/'].includes(path)) return new Response('Page unavailable', { status: 404 });

    if (request.method === 'GET') {
      return page(renderForm({ id: crypto.randomUUID() }));
    }

    if (request.method !== 'POST') return new Response('Method unavailable', { status: 405 });

    const data = await request.formData().catch(() => null);
    const rawId = String(data?.get('id') || '');
    const id = /^[a-f0-9-]{36}$/.test(rawId) ? rawId : crypto.randomUUID();
    const name = String(data?.get('name') || '').trim();
    const attending = String(data?.get('attending') || '');
    const rawGuests = String(data?.get('guests') ?? '1').trim();
    const guests = attending === 'no' ? 0 : Number(rawGuests);

    let error = '';
    if (!name || name.length > 100) {
      error = 'Please enter your name (up to 100 characters).';
    } else if (!['yes', 'no'].includes(attending)) {
      error = 'Please let us know whether you can join us.';
    } else if (attending === 'yes' && (!Number.isInteger(guests) || guests < 1 || guests > 99)) {
      error = 'Please enter a party size between 1 and 99 guests.';
    }

    if (error) {
      return page(
        renderForm({ id, name, attending, guests: rawGuests || '1', error }),
        'Check your reply · Brent Raven’s Celebration',
        400
      );
    }

    try {
      await env.DB.prepare(
        'INSERT INTO replies(id,name,attending,guests) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name, attending=excluded.attending, guests=excluded.guests'
      ).bind(id, name, attending, guests).run();
    } catch {
      return page(
        renderForm({
          id,
          name,
          attending,
          guests: rawGuests || '1',
          error: 'We couldn’t save your reply right now. Your answers are still here — please try sending again.',
        }),
        'RSVP · Try again',
        500
      );
    }

    return page(renderThankYou(name, attending, guests), 'Thank you · Brent Raven’s Celebration', 200);
  },
};
