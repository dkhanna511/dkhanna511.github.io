'use strict';

(() => {
  const form = document.querySelector('#unlock');
  const password = document.querySelector('#password');
  const open = document.querySelector('#open');
  const feedback = document.querySelector('#feedback');
  const reader = document.querySelector('#reader');
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const progressKey = 'vision-notebook:progress:v1';
  const bundleKey = 'vision-notebook:bundle:v1';
  let writing = Promise.resolve();
  let pending = 0;

  function fromBase64(value) {
    return Uint8Array.from(atob(value), char => char.charCodeAt(0));
  }

  function toBase64(data) {
    let result = '';
    for (let start = 0; start < data.length; start += 8192) {
      result += String.fromCharCode(...data.subarray(start, start + 8192));
    }
    return btoa(result);
  }

  async function decrypt(key, bytes, purpose) {
    const params = {name: 'AES-GCM', iv: bytes.subarray(0, 12), additionalData: encoder.encode(purpose)};
    const plaintext = await crypto.subtle.decrypt(params, key, bytes.subarray(12));
    return decoder.decode(plaintext);
  }

  async function encryptProgress(key, text) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const params = {name: 'AES-GCM', iv, additionalData: encoder.encode(progressKey)};
    const ciphertext = await crypto.subtle.encrypt(params, key, encoder.encode(text));
    const bytes = new Uint8Array(12 + ciphertext.byteLength);
    bytes.set(iv);
    bytes.set(new Uint8Array(ciphertext), 12);
    return toBase64(bytes);
  }

  function storageWarning() {
    document.querySelector('#storage-warning').hidden = false;
  }

  async function progressStore(key) {
    let snapshot = null;
    let writable = true;
    try {
      const saved = localStorage.getItem(progressKey);
      if (saved) snapshot = await decrypt(key, fromBase64(saved), progressKey);
    } catch {
      // Never overwrite a snapshot we could not open.
      writable = false;
      storageWarning();
    }
    return {
      getItem() { return snapshot; },
      setItem(_, value) {
        if (!writable) throw Error('Storage unavailable');
        snapshot = value;
        pending++;
        writing = writing.then(async () => {
          localStorage.setItem(progressKey, await encryptProgress(key, value));
        }).catch(storageWarning).finally(() => { pending--; });
      }
    };
  }

  function resource(content, type) {
    return URL.createObjectURL(new Blob([content], {type}));
  }

  function loadCode(content) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = resource(content, 'text/javascript');
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }

  async function showNotebook(files, key) {
    window.notebookStorage = await progressStore(key);
    const archive = resource(fromBase64(files['Vision-Notebook.zip']), 'application/zip');
    const sheet = document.createElement('link');
    sheet.rel = 'stylesheet';
    sheet.href = resource(files['book.css'], 'text/css');
    document.head.append(sheet);
    const template = document.createElement('template');
    template.innerHTML = files['index.html'].split('<body>')[1].split('</body>')[0];
    reader.replaceChildren(template.content);
    for (const link of reader.querySelectorAll('a[download]')) link.href = archive;
    const lock = document.createElement('button');
    lock.id = 'lock-book';
    lock.textContent = 'Lock';
    lock.onclick = async () => {
      reader.hidden = true;
      await writing;
      location.reload();
    };
    reader.querySelector('header').append(lock);
    // Only run code from the authenticated bundle. No third-party dependencies.
    await loadCode(files['lessons.js']);
    await loadCode(files['book.js'].replaceAll('Vision-Notebook.zip', archive));
    if (!reader.querySelector('article')) throw Error('Reader failed to start');
    document.querySelector('#gate').hidden = true;
    reader.hidden = false;
    reader.querySelector('main').focus();
  }

  window.addEventListener('beforeunload', event => {
    if (pending) {
      event.preventDefault();
      event.returnValue = true;
    }
  });
  window.addEventListener('pagehide', () => {
    password.value = '';
    reader.hidden = true;
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) location.reload();
  });

  async function unlockKey(secret) {
    // v1 contains a 16-byte salt, 12-byte IV and authenticated 32-byte key.
    const bytes = fromBase64(form.dataset.unlock);
    if (bytes.length !== 76) throw Error('Invalid password data');
    const input = await crypto.subtle.importKey('raw', secret, 'PBKDF2', false, ['deriveKey']);
    const wrappingKey = await crypto.subtle.deriveKey({
      name: 'PBKDF2', hash: 'SHA-256', salt: bytes.subarray(0, 16), iterations: 1200000
    }, input, {name: 'AES-GCM', length: 256}, false, ['unwrapKey']);
    return crypto.subtle.unwrapKey('raw', bytes.subarray(28), wrappingKey, {
      name: 'AES-GCM', iv: bytes.subarray(16, 28),
      additionalData: encoder.encode('vision-notebook:unlock:v1')
    }, 'AES-GCM', false, ['decrypt', 'encrypt']);
  }

  if (!globalThis.crypto?.subtle || !form.dataset.unlock) {
    password.disabled = open.disabled = true;
    feedback.textContent = !form.dataset.unlock
      ? 'Password setup is pending on this copy of the notebook.'
      : 'Open this page over HTTPS in a browser that supports Web Crypto.';
    return;
  }

  form.onsubmit = async event => {
    event.preventDefault();
    if (open.disabled || !password.value) return;
    const secret = encoder.encode(password.value.normalize('NFC'));
    password.value = '';
    password.disabled = open.disabled = true;
    feedback.className = '';
    feedback.textContent = 'Opening notebook…';
    let key;
    try {
      key = await unlockKey(secret);
      const text = await decrypt(key, fromBase64(sealedNotebook), bundleKey);
      await showNotebook(JSON.parse(text), key);
    } catch {
      feedback.className = 'error';
      feedback.textContent = key
        ? 'The notebook could not start. Reload the page and try again.'
        : 'Could not unlock. Check your password and try again.';
      password.disabled = open.disabled = Boolean(key);
      if (!key) password.focus();
    } finally {
      secret.fill(0);
    }
  };
})();
