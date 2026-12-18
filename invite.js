// The site's own folder, so guest lists and artwork load from both / and /reception/.
const siteRoot = new URL('./', document.currentScript.src);
const music = document.querySelector('#wedding-music');
const musicToggle = document.querySelector('#music-toggle');
const musicLabel = document.querySelector('#music-label');
music.volume = .7;
let musicWanted = true;
let musicPlayPending = null;
const musicInstance = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const musicOwnerKey = 'amol-richa-music-owner';
let resumeMusicOnVisible = false;
let musicChannel = null;
try { musicChannel = new BroadcastChannel('amol-richa-music'); } catch {}
function claimMusicPlayback() {
  musicChannel?.postMessage({ type: 'playing', owner: musicInstance });
  try { localStorage.setItem(musicOwnerKey, musicInstance); } catch {}
}
function yieldMusicPlayback() {
  musicWanted = false;
  resumeMusicOnVisible = false;
  music.pause();
  updateMusicControl();
}
if (musicChannel) musicChannel.onmessage = (event) => {
  if (event.data?.type === 'playing' && event.data.owner !== musicInstance) yieldMusicPlayback();
};
window.addEventListener('storage', (event) => {
  if (event.key === musicOwnerKey && event.newValue && event.newValue !== musicInstance) yieldMusicPlayback();
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    resumeMusicOnVisible = musicIsPlaying() && musicWanted;
    music.pause();
  } else if (resumeMusicOnVisible && musicWanted) {
    resumeMusicOnVisible = false;
    playMusic();
  }
});
window.addEventListener('pagehide', () => { music.pause(); });
music.addEventListener('play', () => {
  if (document.visibilityState === 'hidden') music.pause();
  else claimMusicPlayback();
});

function musicIsPlaying() {
  return !music.paused && !music.ended && !music.error;
}
function updateMusicControl() {
  const english = document.documentElement.lang === 'en';
  const playing = musicIsPlaying();
  musicToggle.setAttribute('aria-pressed', String(playing));
  musicToggle.setAttribute('aria-label', playing
    ? (english ? 'Pause background music' : 'संगीत बंद करें')
    : (english ? 'Play background music' : 'संगीत चलाएँ'));
  musicLabel.textContent = playing
    ? (english ? 'Music on' : 'संगीत चालू')
    : (english ? 'Music off' : 'संगीत बंद');
}
function playMusic() {
  if (!musicWanted || musicIsPlaying() || musicPlayPending || document.visibilityState === 'hidden') return;
  const request = music.play();
  musicPlayPending = request;
  request.then(() => {
    if (!musicWanted || document.visibilityState === 'hidden') music.pause();
  }, () => {
    // Autoplay may be blocked; retry only on a later invitation interaction.
  }).finally(() => {
    if (musicPlayPending === request) musicPlayPending = null;
    updateMusicControl();
  });
}
musicToggle.addEventListener('click', () => {
  if (musicIsPlaying()) {
    musicWanted = false;
    music.pause();
  } else {
    musicWanted = true;
    playMusic();
  }
  updateMusicControl();
});
for (const event of ['pointerdown', 'touchend', 'click', 'keydown']) {
  document.addEventListener(event, (e) => {
    if (musicToggle.contains(e.target) || e.target.closest?.('[data-language]')) return;
    playMusic();
  }, { capture: true, passive: true });
}
for (const event of ['play', 'playing', 'pause', 'ended', 'emptied', 'error']) {
  music.addEventListener(event, updateMusicControl);
}
music.addEventListener('canplay', playMusic);
playMusic();

const cover = document.querySelector('#cover');
const invitation = document.querySelector('#invite');
const openButton = document.querySelector('#open');
const firstCard = document.querySelector('#invitation');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function fitCoupleNames() {
  if (!firstCard.clientWidth || invitation.hidden) return;
  const detailLines = [...firstCard.querySelectorAll('.family-line > span')];
  for (const line of detailLines) line.style.removeProperty('font-size');
  let detailRatio = 1;
  const visibleDetails = detailLines.filter(line => getComputedStyle(line).display !== 'none');
  for (const line of visibleDetails) {
    const width = Math.max(line.scrollWidth, line.getBoundingClientRect().width);
    if (width) detailRatio = Math.min(detailRatio, (line.parentElement.clientWidth - 4) / width);
  }
  if (visibleDetails.length) {
    const detailSize = parseFloat(getComputedStyle(visibleDetails[0]).fontSize) * detailRatio;
    for (const line of visibleDetails) line.style.fontSize = `${detailSize}px`;
  }
  for (const heading of invitation.querySelectorAll('.schedule-page h2')) {
    heading.style.removeProperty('font-size');
    const text = [...heading.children].find(x => getComputedStyle(x).display !== 'none');
    if (!text) continue;
    const width = Math.max(text.scrollWidth, text.getBoundingClientRect().width);
    if (width > heading.clientWidth - 4) {
      const size = parseFloat(getComputedStyle(heading).fontSize) * (heading.clientWidth - 4) / width;
      heading.style.fontSize = `${size}px`;
    }
  }
  const headings = [...firstCard.querySelectorAll('.family-signoff h2')];
  for (const heading of headings) heading.style.removeProperty('font-size');
  let headingRatio = 1;
  for (const heading of headings) {
    const text = [...heading.children].find(x => getComputedStyle(x).display !== 'none');
    if (text) {
      const width = Math.max(text.scrollWidth, text.getBoundingClientRect().width);
      if (width) headingRatio = Math.min(headingRatio, (heading.clientWidth - 4) / width);
    }
  }
  if (headings.length) {
    const headingSize = parseFloat(getComputedStyle(headings[0]).fontSize) * headingRatio;
    for (const heading of headings) heading.style.fontSize = `${headingSize}px`;
  }
  const familyLines = [...firstCard.querySelectorAll('.family-signoff li')];
  for (const line of familyLines) line.style.removeProperty('font-size');
  let familyRatio = 1;
  for (const line of firstCard.querySelectorAll('.family-couples li')) {
    const text = [...line.children].find(x => getComputedStyle(x).display !== 'none');
    if (text?.scrollWidth) familyRatio = Math.min(familyRatio, (line.clientWidth - 2) / text.scrollWidth);
  }
  if (familyLines.length) {
    const familySize = parseFloat(getComputedStyle(familyLines[0]).fontSize) * familyRatio;
    for (const line of familyLines) line.style.fontSize = `${familySize}px`;
  }
  for (const name of firstCard.querySelectorAll('h1 > .copy-hi, h1 > .copy-en')) {
    name.style.removeProperty('font-size');
    if (getComputedStyle(name).display === 'none') continue;
    if (name.scrollWidth > name.clientWidth) {
      const size = parseFloat(getComputedStyle(name).fontSize) * (name.clientWidth - 2) / name.scrollWidth;
      name.style.fontSize = `${size}px`;
    }
  }
}
const textFitObserver = new ResizeObserver(fitCoupleNames);
textFitObserver.observe(firstCard);
invitation.querySelectorAll('.schedule-page').forEach(card => textFitObserver.observe(card));
document.fonts.ready.then(fitCoupleNames);
window.addEventListener('resize', fitCoupleNames);

function finishOpening() {
  cover.hidden = true;
  invitation.inert = false;
  firstCard.classList.remove('awaiting-letter');
  document.body.classList.remove('sealed');
  const linkedPage = [...invitation.querySelectorAll('.card-page')]
    .find((page) => page.checkVisibility() && '#' + page.id === window.location.hash);
  const page = linkedPage ?? firstCard;
  page.querySelector('h1, h2').focus({ preventScroll: true });
  if (linkedPage) {
    linkedPage.scrollIntoView({ behavior: 'instant' });
  }
}

openButton.addEventListener('click', async () => {
  openButton.disabled = true;
  coverAction.disabled = true;
  await guestLookup;
  invitation.inert = true;
  invitation.hidden = false;
  fitCoupleNames();
  if (reducedMotion.matches) {
    finishOpening();
    return;
  }

  const slot = openButton.querySelector('.letter-slot');
  const card = firstCard.cloneNode(true);
  card.removeAttribute('id');
  card.classList.add('letter-copy');
  card.inert = true;
  slot.append(card);
  const envelope = openButton.getBoundingClientRect();
  const width = slot.getBoundingClientRect().width;
  const scale = width / firstCard.offsetWidth;
  card.style.width = firstCard.offsetWidth + 'px';
  card.style.transform = `scale(${scale})`;
  const letterHeight = card.offsetHeight * scale;
  slot.style.setProperty('--letter-height', letterHeight + 'px');
  slot.style.setProperty('--letter-room', envelope.height * .89 + 'px');
  const rise = Math.min(envelope.height * .58, letterHeight * .74, envelope.top + envelope.height * .09 - 16);
  firstCard.classList.add('awaiting-letter');

  try {
    cover.classList.add('opening');
    await new Promise((resolve) => window.setTimeout(resolve, 270));
    await slot.animate(
      [{ transform: 'translateY(0)' }, { transform: `translateY(-${rise}px)` }],
      { duration: 530, easing: 'cubic-bezier(.2,.65,.24,1)', fill: 'forwards' },
    ).finished;
    const emerged = card.getBoundingClientRect();
    const destination = firstCard.getBoundingClientRect();
    const pocketTop = envelope.top + envelope.height * .34;
    const hiddenBottom = Math.max(0, emerged.height - (pocketTop - emerged.top)) / scale;
    cover.append(card);
    card.classList.add('letter-in-flight');
    await Promise.all([
      card.animate([
        { transform: `translate(${emerged.left}px, ${emerged.top}px) scale(${scale})`, clipPath: `inset(0 0 ${hiddenBottom}px 0)` },
        { transform: `translate(${destination.left}px, ${destination.top}px)`, clipPath: 'inset(0)' },
      ], { duration: 300, easing: 'cubic-bezier(.2,.65,.26,1)', fill: 'forwards' }).finished,
      cover.querySelector('.cover-inner').animate(
        [{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' },
      ).finished,
      cover.animate(
        [{ backgroundColor: '#fbf7f0' }, { backgroundColor: 'transparent' }],
        { duration: 300, fill: 'forwards' },
      ).finished,
    ]);
  } finally {
    card.remove();
    finishOpening();
  }
});

const turnButton = document.querySelector('#turn');
const envelopeTurn = document.querySelector('#envelope-turn');
const coverPrompt = document.querySelector('#cover-prompt');
const coverAction = document.querySelector('#cover-action');
const coverActionArrow = coverAction.querySelector('.cover-action-arrow');
coverAction.addEventListener('click', () => {
  (turnButton.hidden ? openButton : turnButton).click();
});

turnButton.addEventListener('click', async () => {
  turnButton.disabled = true;
  coverAction.disabled = true;
  const animate = !reducedMotion.matches;
  if (animate) {
    await envelopeTurn.animate(
      [{ transform: 'none' }, { transform: 'rotateY(-90deg)' }],
      { duration: 250, easing: 'ease-in', fill: 'forwards' },
    ).finished;
  }

  turnButton.hidden = true;
  openButton.hidden = false;
  openButton.disabled = animate;
  updateLanguage();

  if (animate) {
    await envelopeTurn.animate(
      [{ transform: 'rotateY(90deg)' }, { transform: 'none' }],
      { duration: 250, easing: 'ease-out' },
    ).finished;
    envelopeTurn.getAnimations().forEach((animation) => animation.cancel());
  }
  openButton.disabled = false;
  coverAction.disabled = false;
  coverAction.focus({ preventScroll: true });
});

// Close the invitation and return to the sealed envelope front.
document.querySelector('#close-envelope').addEventListener('click', () => {
  const coverInner = cover.querySelector('.cover-inner');
  [cover, coverInner, envelopeTurn, openButton.querySelector('.letter-slot')]
    .forEach((element) => element.getAnimations().forEach((animation) => animation.cancel()));
  openButton.querySelector('.letter-slot').replaceChildren();
  cover.classList.remove('opening', 'leaving');
  invitation.hidden = true;
  invitation.inert = false;
  firstCard.classList.remove('awaiting-letter');
  document.body.classList.add('sealed');
  openButton.hidden = true;
  openButton.disabled = false;
  turnButton.hidden = false;
  turnButton.disabled = false;
  coverAction.disabled = false;
  cover.hidden = false;
  window.scrollTo({ top: 0, behavior: 'instant' });
  updateLanguage();
  if (!reducedMotion.matches) {
    coverInner.animate(
      [{ opacity: 0, transform: 'translateY(18px) scale(.97)' }, { opacity: 1, transform: 'none' }],
      { duration: 420, easing: 'cubic-bezier(.2,.65,.24,1)' },
    );
  }
  turnButton.focus({ preventScroll: true });
});

const recipientParams = new URLSearchParams(window.location.search);
const cleanRecipient = (value) => [...(value?.trim() ?? '')].slice(0, 100).join('');
const defaultRecipient = cleanRecipient(recipientParams.get('to'));
const recipientNames = {
  hi: cleanRecipient(recipientParams.get('to_hi')),
  en: cleanRecipient(recipientParams.get('to_en')),
};
const hasRecipient = Boolean(defaultRecipient || recipientNames.hi || recipientNames.en);
function updateRecipient() {
  const language = document.documentElement.lang;
  const english = language === 'en';
  document.querySelector('#recipient-label').textContent = english ? 'To,' : 'प्रति,';
  document.querySelector('#recipient-honorific').textContent = english ? 'Mr./Mrs.' : 'श्रीमान् / श्रीमती';
  document.querySelector('#guest-names').textContent = recipientNames[language]
    || defaultRecipient || recipientNames.en || recipientNames.hi;
  document.querySelector('#envelope-recipient').hidden = false;
}
if (hasRecipient) turnButton.setAttribute('aria-describedby', 'envelope-recipient');

// No guest code: a single reception invitation card. A guest code (or name
// link) turns it into the full wedding invitation with every event card.
function showWeddingInvitation() {
  document.body.classList.remove('reception-mode');
  fitCoupleNames();
}
if (hasRecipient) showWeddingInvitation();

// Short guest links: ?g=CODE looks up names in guests.csv (columns: code, name_en, name_hi).
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { field += '"'; i += 1; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') { row.push(field); field = ''; }
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += char;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}
// ?g=CODE (guests.csv) opens the full wedding invitation.
// ?r=CODE (reception-guests.csv) keeps the reception-only card, with the guest's name.
// The reception card opens in English; the full invitation opens in Hindi.
let languageChosen = false;
const guestCode = recipientParams.get('g')?.trim().toLowerCase();
const receptionCode = recipientParams.get('r')?.trim().toLowerCase();
const lookup = hasRecipient ? null
  : guestCode ? { file: 'guests.csv', code: guestCode, wedding: true }
  : receptionCode ? { file: 'reception-guests.csv', code: receptionCode, wedding: false }
  : null;
const guestLookup = lookup ? fetch(new URL(lookup.file, siteRoot), { cache: 'no-cache' })
    .then((response) => (response.ok ? response.text() : ''))
    .then((text) => {
      const [header = [], ...rows] = parseCsv(text.replace(/^﻿/, ''));
      const column = (name) => header.findIndex((cell) => cell.trim().toLowerCase() === name);
      const codeIndex = column('code');
      const enIndex = column('name_en');
      const hiIndex = column('name_hi');
      const guest = codeIndex < 0 ? null
        : rows.find((cells) => cells[codeIndex]?.trim().toLowerCase() === lookup.code);
      if (!guest || !lookup.wedding) {
        // A reception code, or a wedding code that wasn't found: the reception card in English.
        if (!languageChosen && document.documentElement.lang !== 'en') {
          document.documentElement.lang = 'en';
          updateLanguage();
          fitCoupleNames();
        }
        if (!guest) return;
      } else {
        showWeddingInvitation();
      }
      recipientNames.en = cleanRecipient(guest[enIndex]);
      recipientNames.hi = cleanRecipient(guest[hiIndex]);
      if (!recipientNames.en && !recipientNames.hi) return;
      turnButton.setAttribute('aria-describedby', 'envelope-recipient');
      updateRecipient();
    })
    .catch(() => {}) : Promise.resolve();

const artwork = new URLSearchParams(window.location.search).get('art');
if (artwork === 'original' || artwork === 'clean') {
  invitation.querySelectorAll('.schedule-photo img').forEach((photo) => {
    const filename = photo.getAttribute('src').split('/').pop();
    photo.src = new URL(artwork + '/' + filename, siteRoot).href;
  });
}

const languageButtons = document.querySelectorAll('[data-language]');
const frontPrompt = {
  hi: 'लिफाफा पलटें',
  en: 'Turn over envelope',
};
const backPrompt = {
  hi: 'निमंत्रण खोलें',
  en: 'Open invitation',
};
function updateLanguage() {
  updateMusicControl();
  updateRecipient();
  const language = document.documentElement.lang;
  const english = language === 'en';
  coverPrompt.textContent = (turnButton.hidden ? backPrompt : frontPrompt)[language];
  coverActionArrow.textContent = turnButton.hidden ? '▴' : '↻';
  turnButton.setAttribute('aria-label', frontPrompt[language]);
  openButton.setAttribute('aria-label', backPrompt[language]);
  cover.setAttribute('aria-label', english ? 'Sealed wedding invitation' : 'बंद विवाह निमंत्रण');
  invitation.querySelectorAll('.page-nav').forEach((nav) => {
    nav.setAttribute('aria-label', english ? 'Invitation pages' : 'निमंत्रण के पृष्ठ');
  });
  invitation.querySelector('.arch img').alt = english
    ? 'Dr. Amol Gupta and Dr. Richa Gupta in traditional wedding attire'
    : 'पारंपरिक विवाह पोशाक में डॉ. अमोल गुप्ता और डॉ. रिचा गुप्ता';
  invitation.querySelectorAll('.schedule-photo img').forEach((photo) => {
    photo.dataset.altHi ??= photo.alt;
    photo.alt = english ? photo.dataset.altEn : photo.dataset.altHi;
  });
  languageButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  });
}
languageButtons.forEach((button) => button.addEventListener('click', () => {
  languageChosen = true;
  document.documentElement.lang = button.dataset.language;
  updateLanguage();
  fitCoupleNames();
}));
updateLanguage();
