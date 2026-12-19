(() => {
  const dialog = document.querySelector('#message');
  const form = dialog.querySelector('form'),
    status = dialog.querySelector('[role=status]');
  const local = document.querySelector('meta[name="local-inbox"]')?.content;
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
      const params = new URLSearchParams({ view: 'cm', fs: '1', to: recipient, su: subject, body });
      window.open('https://mail.google.com/mail/?' + params, '_blank', 'noopener,noreferrer');
    } else {
      location.href =
        'mailto:' +
        recipient +
        '?subject=' +
        encodeURIComponent(subject) +
        '&body=' +
        encodeURIComponent(body);
    }
    status.textContent =
      'Send the draft in your email app. If it did not open, copy the message and email address above.';
  };
  dialog.querySelector('[data-gmail]').onclick = () => draft(true);
  dialog.querySelector('[data-mailto]').onclick = () => draft(false);
  if (!local) {
    reply.parentElement.hidden = true;
    send.textContent = 'Copy message';
  } else {
    linked.hidden = true;
  }
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-message]')) return;
    const typed = document.querySelector('#copy input')?.value.trim();
    if (typed !== undefined) question.value = typed;
    status.textContent = '';
    dialog.showModal();
  });
  form.onsubmit = async (e) => {
    e.preventDefault();
    const text = question.value.trim();
    if (!text) {
      status.textContent = 'Please enter a message.';
      question.focus();
      return;
    }
    send.disabled = true;
    if (local) {
      try {
        const res = await fetch(local, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: text, reply: reply.value.trim() }),
        });
        if (res.status !== 201) throw Error();
        status.textContent = 'Saved to the private inbox on this computer.';
        form.reset();
      } catch {
        status.textContent = 'Not saved. Keep your message and try again.';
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
