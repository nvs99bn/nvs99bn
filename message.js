(() => {
  const dialog = document.querySelector('#message');
  const form = dialog.querySelector('form'),
    status = dialog.querySelector('[role=status]');
  const local = document.querySelector('meta[name="local-inbox"]')?.content;
  const direct = document
    .querySelector('meta[name="portfolio-services"]')
    ?.content.split(' ')
    .includes('contact');
  const question = form.elements.question,
    reply = form.elements.reply;
  const send = form.querySelector('[type=submit]');
  const linked = dialog.querySelector('a');
  const recipient = dialog.querySelector('.recipient span').textContent;
  const subject = 'Portfolio inquiry for Văn Sơn';
  const draft = (webmail) => {
    const body = question.value.trim();
    if (!body) {
      question.focus();
      question.reportValidity();
      return;
    }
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
    reply.parentElement.firstChild.textContent = 'Reply email';
    reply.required = true;
    send.textContent = 'Send directly';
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
    if (typed && typed !== question.dataset.prefill) {
      question.value = typed;
      question.setCustomValidity('');
      question.dataset.prefill = typed;
    }
    status.textContent = '';
    dialog.showModal();
    if (matchMedia('(pointer: fine)').matches) question.focus();
  });
  question.oninput = () => {
    status.textContent = '';
    question.setCustomValidity(
      question.value.trim() ? '' : window.localize('Please enter a message.'),
    );
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    const text = question.value.trim();
    if (!text) {
      status.textContent = 'Please enter a message.';
      question.focus();
      return;
    }
    send.disabled = true;
    if (local || direct) {
      try {
        const res = await fetch(direct ? '/api/contact' : local, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: text, reply: reply.value.trim() }),
        });
        if (res.status !== 201) throw Error();
        status.textContent = direct
          ? 'Message sent.'
          : 'Saved to the private inbox on this computer.';
        form.reset();
      } catch {
        status.textContent = direct
          ? 'Delivery failed. Your draft is still here.'
          : 'Not saved. Keep your message and try again.';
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
