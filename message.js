(() => {
  const dialog = document.querySelector('#message');
  const form = dialog.querySelector('form'),
    status = dialog.querySelector('[role=status]');
  const local = document.querySelector('meta[name="local-inbox"]')?.content;
  const hosted =
    location.origin === 'https://nvs99bn.github.io' && location.pathname.startsWith('/nvs99bn/');
  const direct =
    hosted ||
    document
      .querySelector('meta[name="portfolio-services"]')
      ?.content.split(' ')
      .includes('contact');
  const question = form.elements.question,
    reply = form.elements.reply;
  const send = form.querySelector('[type=submit]');
  const linked = dialog.querySelector('a');
  const recipient = dialog.querySelector('.recipient span').textContent;
  const subject = 'Portfolio inquiry for Văn Sơn';
  const alternatives = [...form.querySelectorAll('.actions button')];
  let uncertain = '';
  const fingerprint = () => JSON.stringify([question.value.trim(), reply.value.trim()]);
  const duplicateWarning = 'This message may already have been sent. Send another copy?';
  function feedback(text, state) {
    status.dataset.state = state;
    status.textContent = window.localize(text);
    if (dialog.open && state !== 'pending') status.scrollIntoView({ block: 'nearest' });
  }
  const draft = (webmail) => {
    const body = question.value.trim();
    if (!body) {
      question.focus();
      question.reportValidity();
      return;
    }
    if (uncertain === fingerprint() && !confirm(window.localize(duplicateWarning))) return;
    if (webmail) {
      const params = new URLSearchParams({
        view: 'cm',
        fs: '1',
        to: recipient,
        su: window.localize(subject),
        body,
      });
      window.open('https://mail.google.com/mail/?' + params, '_blank', 'noopener,noreferrer');
    } else {
      location.href =
        'mailto:' +
        recipient +
        '?subject=' +
        encodeURIComponent(window.localize(subject)) +
        '&body=' +
        encodeURIComponent(body);
    }
    status.textContent = 'If the draft didn’t open, copy your message and the email address above.';
  };
  dialog.querySelector('[data-gmail]').onclick = () => draft(true);
  dialog.querySelector('[data-mailto]').onclick = () => draft(false);
  if (direct) {
    dialog.classList.add('direct');
    reply.parentElement.firstChild.textContent = 'Reply email';
    reply.required = true;
    send.textContent = 'Send directly';
    send.className = 'pill solid';
    const hint = form.querySelector('.draft-hint');
    hint.textContent = hosted
      ? 'FormSubmit delivers your email and keeps a copy for 30 days. For private details, use your email app.'
      : 'Send directly or review a draft in your email app.';
    const actions = form.querySelector('.actions');
    form.insertBefore(send, actions);
    form.insertBefore(status, actions);
    form.querySelector('[data-gmail]').classList.remove('solid');
  } else if (!local) {
    reply.parentElement.hidden = true;
    send.textContent = 'Copy message';
  } else {
    linked.hidden = true;
  }
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-message]')) return;
    const typed = document.querySelector('#copy input')?.value.trim();
    if (
      !send.disabled &&
      typed &&
      typed !== question.dataset.prefill &&
      (!question.value || question.value === question.dataset.prefill)
    ) {
      question.value = typed;
      question.setCustomValidity('');
      question.dataset.prefill = typed;
    }
    if (!send.disabled && !direct) status.textContent = '';
    dialog.showModal();
    if (direct && status.textContent) status.scrollIntoView({ block: 'nearest' });
    else if (matchMedia('(pointer: fine)').matches) question.focus();
  });
  question.oninput = () => {
    status.textContent = '';
    question.setCustomValidity(
      question.value.trim() ? '' : window.localize('Please enter a message.'),
    );
  };
  reply.oninput = () => {
    status.textContent = '';
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (send.disabled) return;
    const text = question.value.trim();
    if (!text) {
      status.textContent = 'Please enter a message.';
      question.focus();
      return;
    }
    if (uncertain === fingerprint() && !confirm(window.localize(duplicateWarning))) return;
    send.disabled = true;
    if (local || direct) {
      reply.readOnly = question.readOnly = true;
      let submitted = false;
      if (direct) {
        alternatives.forEach((b) => (b.disabled = true));
        send.textContent = window.localize('Sending…');
        status.textContent = '';
        form.setAttribute('aria-busy', 'true');
      }
      const slow =
        direct &&
        setTimeout(
          () => feedback('Still waiting for confirmation. Please keep this tab open.', 'pending'),
          8000,
        );
      try {
        const res = await fetch(
          hosted
            ? 'https://vsean-ask.nvs99bn.workers.dev/api/contact'
            : direct
              ? '/api/contact'
              : local,
          {
            method: 'POST',
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
            redirect: 'error',
            signal: AbortSignal.timeout(18000),
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(
              hosted
                ? { website: form.elements.website.value }
                : { question: text, reply: reply.value.trim() },
            ),
          },
        );
        if (res.status === 429 && direct) {
          feedback(
            'Please wait a minute or use your email app. Your draft is saved here.',
            'warning',
          );
          return;
        }
        if (hosted) {
          if (!res.ok || (await res.json()).allowed !== true) throw Error();
          submitted = true;
          const delivery = await fetch('https://formsubmit.co/ajax/nvs99bn@gmail.com', {
            method: 'POST',
            credentials: 'omit',
            redirect: 'error',
            referrerPolicy: 'origin',
            signal: AbortSignal.timeout(60000),
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              email: reply.value.trim(),
              message: text,
              _subject: 'VSean portfolio inquiry',
              _url: 'https://nvs99bn.github.io/nvs99bn/',
              _captcha: 'false',
            }),
          });
          if (!delivery.ok) throw Error();
          const result = await delivery.json();
          if (result.success !== true && result.success !== 'true') {
            feedback(
              'Direct email is unavailable. Please use Gmail or your email app below.',
              'warning',
            );
            return;
          }
        } else if (res.status !== 201) throw Error();
        uncertain = '';
        form.reset();
        if (direct) feedback('Message sent.', 'success');
        else status.textContent = 'Saved to the private inbox on this computer.';
      } catch {
        if (submitted || (!hosted && direct)) {
          uncertain = fingerprint();
          feedback(
            'Delivery unconfirmed. Your message may have arrived. Please wait before resending.',
            'warning',
          );
        } else if (direct)
          feedback(
            'Direct email is unavailable. Please use Gmail or your email app below.',
            'warning',
          );
        else status.textContent = 'Not saved. Keep your message and try again.';
      } finally {
        clearTimeout(slow);
        if (direct) {
          form.removeAttribute('aria-busy');
          send.textContent = window.localize('Send directly');
          alternatives.forEach((b) => (b.disabled = false));
        }
        reply.readOnly = question.readOnly = send.disabled = false;
      }
    } else {
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = 'Copied. Paste into your email app or LinkedIn.';
      } catch {
        question.select();
        status.textContent = 'Copy the selected text into your email app or LinkedIn.';
      }
    }
    send.disabled = false;
  };
})();
