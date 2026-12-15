import { surpriseConfig } from './config.js';

const screens = [...document.querySelectorAll('[data-screen]')];
const nextButton = document.querySelector('#next-button');
const giftButton = document.querySelector('#gift-button');
const progressBar = document.querySelector('#hold-progress-bar');
const holdStatus = document.querySelector('#hold-status');
const revealMessage = document.querySelector('#reveal-message');
const revealNote = document.querySelector('#reveal-note');
const audio = document.querySelector('#birthday-audio');
const musicButton = document.querySelector('#music-button');
const musicLabel = document.querySelector('#music-button-label');
const musicStatus = document.querySelector('#music-status');

let holdTimer;
let vibrationTimer;
let holdStartedAt = 0;
let isOpening = false;
let isHolding = false;

function showScreen(name) {
  screens.forEach((screen) => {
    const active = screen.dataset.screen === name;
    screen.hidden = !active;
    screen.classList.toggle('is-active', active);
  });
}

function startMusic() {
  audio.src = surpriseConfig.musicSrc;
  audio.play().then(() => {
    musicStatus.textContent = 'sound on';
  }).catch(() => {
    musicStatus.textContent = 'tap for sound';
  });
}

function updateHoldProgress() {
  const elapsed = performance.now() - holdStartedAt;
  const progress = Math.min(elapsed / surpriseConfig.holdDurationMs, 1);
  const percent = Math.round(progress * 100);
  progressBar.style.width = `${percent}%`;
  holdStatus.innerHTML = `keep holding… <span>${percent}%</span>`;
  if (progress < 1 && isHolding && !isOpening) holdTimer = requestAnimationFrame(updateHoldProgress);
  if (progress >= 1 && !isOpening) openGift();
}

function vibrate() {
  if ('vibrate' in navigator) navigator.vibrate(35);
}

function beginHold(event) {
  if (isOpening || isHolding || (event.type === 'mousedown' && event.button !== 0)) return;
  event.preventDefault();
  isHolding = true;
  giftButton.classList.add('is-holding');
  if (event.pointerId !== undefined && giftButton.setPointerCapture) giftButton.setPointerCapture(event.pointerId);
  holdStartedAt = performance.now();
  vibrate();
  vibrationTimer = window.setInterval(vibrate, 520);
  holdTimer = requestAnimationFrame(updateHoldProgress);
}

function endHold() {
  if (isOpening || !isHolding) return;
  isHolding = false;
  cancelAnimationFrame(holdTimer);
  window.clearInterval(vibrationTimer);
  giftButton.classList.remove('is-holding');
  progressBar.style.width = '0%';
  holdStatus.innerHTML = 'keep holding… <span>0%</span>';
  if ('vibrate' in navigator) navigator.vibrate(0);
}

function openGift() {
  isOpening = true;
  isHolding = false;
  cancelAnimationFrame(holdTimer);
  window.clearInterval(vibrationTimer);
  if ('vibrate' in navigator) navigator.vibrate([80, 45, 120]);
  giftButton.classList.remove('is-holding');
  giftButton.classList.add('is-open');
  holdStatus.innerHTML = 'unwrapped ✦';
  setTimeout(() => {
    revealMessage.textContent = surpriseConfig.revealMessage;
    revealNote.textContent = surpriseConfig.revealNote;
    showScreen('reveal');
    burstConfetti();
  }, 720);
}

function burstConfetti() {
  const confetti = document.querySelector('#confetti');
  confetti.innerHTML = '';
  for (let index = 0; index < 30; index += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.setProperty('--x', `${(Math.random() - 0.5) * 620}px`);
    piece.style.setProperty('--y', `${(Math.random() - 0.5) * 430}px`);
    piece.style.animationDelay = `${Math.random() * 0.16}s`;
    piece.style.transform = `rotate(${Math.random() * 180}deg)`;
    confetti.appendChild(piece);
  }
}

nextButton.addEventListener('click', () => {
  startMusic();
  showScreen('gift');
});

giftButton.addEventListener('pointerdown', beginHold);
giftButton.addEventListener('pointerup', endHold);
giftButton.addEventListener('pointercancel', endHold);
giftButton.addEventListener('lostpointercapture', endHold);

giftButton.addEventListener('keydown', (event) => {
  if ((event.key === ' ' || event.key === 'Enter') && !isHolding) beginHold(event);
});
giftButton.addEventListener('keyup', (event) => {
  if (event.key === ' ' || event.key === 'Enter') endHold();
});

musicButton.addEventListener('click', () => {
  if (audio.paused) {
    audio.play();
    musicLabel.textContent = 'pause soundtrack';
    musicStatus.textContent = 'sound on';
  } else {
    audio.pause();
    musicLabel.textContent = 'play soundtrack';
    musicStatus.textContent = 'sound off';
  }
});

showScreen('welcome');
