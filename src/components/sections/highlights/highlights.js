import './highlights.scss';
const root = document.querySelector('[data-fls-highlights]');
const track = root.querySelector('.highlights__track');
const slides = [...track.children];
const dots = [...root.querySelectorAll('[data-highlight]')];
const rotation = root.querySelector('.highlights__rotation');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const rotationDelay = 6000;
let active = 0;
let frame = 0;
let rotationTimer;
let playing = !reducedMotion.matches;
let hovered = false;
let contentFocused = false;
let inView = false;

function scheduleRotation() {
  clearTimeout(rotationTimer);
  if (!playing || hovered || contentFocused || !inView || document.hidden) return;
  rotationTimer = setTimeout(() => go(active + 1), rotationDelay);
}

function setPlaying(value) {
  playing = value;
  rotation.dataset.playing = String(playing);
  rotation.setAttribute('aria-label', playing
    ? 'Зупинити автоматичне гортання'
    : 'Увімкнути автоматичне гортання');
  scheduleRotation();
}

function update() {
  const index = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
  if (index === active) return;
  active = index;
  slides.forEach((slide, i) => { slide.inert = i !== active; });
  dots.forEach((dot, i) => {
    if (i === active) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
}
function go(index) {
  const next = (index + slides.length) % slides.length;
  track.scrollTo({ left: next * track.clientWidth, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  scheduleRotation();
}
dots.forEach((dot, index) => dot.addEventListener('click', () => go(index)));
track.addEventListener('scroll', () => {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    update();
    scheduleRotation();
  });
}, { passive: true });
root.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const index = event.key === 'Home' ? 0 : event.key === 'End' ? slides.length - 1 : active + (event.key === 'ArrowRight' ? 1 : -1);
  const next = (index + slides.length) % slides.length;
  if (track.contains(document.activeElement)) dots[next].focus();
  go(next);
});
// Keep the selected slide aligned after a breakpoint or orientation change.
new ResizeObserver(() => {
  track.scrollTo({ left: active * track.clientWidth, behavior: 'instant' });
}).observe(track);

setPlaying(playing);
rotation.hidden = false;
rotation.addEventListener('click', () => setPlaying(!playing));
reducedMotion.addEventListener('change', event => {
  if (event.matches) setPlaying(false);
});
document.addEventListener('visibilitychange', scheduleRotation);

root.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'mouse') return;
  hovered = true;
  scheduleRotation();
});
root.addEventListener('pointerleave', event => {
  if (event.pointerType !== 'mouse') return;
  hovered = false;
  scheduleRotation();
});
root.addEventListener('focusin', event => {
  contentFocused = event.target !== rotation;
  scheduleRotation();
});
root.addEventListener('focusout', event => {
  if (root.contains(event.relatedTarget)) return;
  contentFocused = false;
  scheduleRotation();
});
new IntersectionObserver(([entry]) => {
  inView = entry.intersectionRatio >= 0.5;
  scheduleRotation();
}, { threshold: 0.5 }).observe(root);
