const board = document.getElementById('board');
const moreLines = document.getElementById('more-lines');
const decBtn = document.getElementById('dec');
const incBtn = document.getElementById('inc');
const regenBtn = document.getElementById('regen');
const counterValue = document.getElementById('counter-value');
const digitEls = [...document.querySelectorAll('.digit')];

const STORAGE_KEY = 'ghost-letters';
const MIN_DIGIT = 1;
const MAX_DIGIT = 9;
const DEFAULT_DIGIT = 4;

let maxDigit = DEFAULT_DIGIT;
let digits = [];

function randomDigit() {
  return Math.floor(Math.random() * maxDigit) + 1;
}

function renderDigits() {
  digitEls.forEach((el, i) => {
    if (digits[i] !== undefined) el.textContent = digits[i];
  });
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ maxDigit, digits }));
  } catch (e) {
    /* storage unavailable */
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);

    const validDigits =
      Array.isArray(data.digits) &&
      data.digits.length === digitEls.length &&
      data.digits.every(
        (d) => Number.isInteger(d) && d >= 1 && d <= data.maxDigit
      );

    if (
      Number.isInteger(data.maxDigit) &&
      data.maxDigit >= MIN_DIGIT &&
      data.maxDigit <= MAX_DIGIT &&
      validDigits
    ) {
      maxDigit = data.maxDigit;
      digits = data.digits.slice();
      return true;
    }
  } catch (e) {
    /* ignore corrupt storage */
  }
  return false;
}

function generateDigits() {
  digits = digitEls.map(() => randomDigit());
  renderDigits();
  saveState();
}

function fitText(el) {
  const cell = el.closest('.cell');
  if (!cell) return;

  el.style.fontSize = '100px';

  const cellRect = cell.getBoundingClientRect();
  const textRect = el.getBoundingClientRect();

  if (!textRect.width || !textRect.height) return;

  const availableW = Math.max(0, cellRect.width - 4);
  const availableH = Math.max(0, cellRect.height - 4);

  const scale = Math.min(
    availableW / textRect.width,
    availableH / textRect.height
  );

  el.style.fontSize = `${Math.max(1, Math.floor(100 * scale))}px`;
}

function fitAll() {
  requestAnimationFrame(() => {
    document.querySelectorAll('.text').forEach(fitText);
  });
}

function updateCounter() {
  counterValue.textContent = maxDigit;
  generateDigits();
  fitAll();
}

decBtn.addEventListener('click', () => {
  if (maxDigit > MIN_DIGIT) {
    maxDigit--;
    updateCounter();
  }
});

incBtn.addEventListener('click', () => {
  if (maxDigit < MAX_DIGIT) {
    maxDigit++;
    updateCounter();
  }
});

regenBtn.addEventListener('click', () => {
  generateDigits();
  fitAll();
});

moreLines.addEventListener('change', () => {
  board.classList.toggle('four', moreLines.checked);
  fitAll();
});

window.addEventListener('resize', fitAll);
window.addEventListener('orientationchange', fitAll);

// --- init ---
board.classList.toggle('four', moreLines.checked);

const restored = loadState();
counterValue.textContent = maxDigit;

if (restored) {
  renderDigits();
} else {
  generateDigits(); // also saves
}

fitAll();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}