import './residence.scss';
import { planIllustration } from '../../../js/common/plan-illustration.js';
import { animateCards } from '../../../js/common/card-motion.js';
import { apartments, estimatedPrice, format, planUnavailable } from '../catalog/_data.js';
const root = document.querySelector('[data-fls-residence]');
const detail = root.querySelector('.plan-detail');
const detailBody = detail.querySelector('.plan-detail__body');
const buildingView = root.querySelector('.building-view');
const buildingPlans = root.querySelector('.building-view__plans');
const plansView = root.querySelector('.plans-view');
const status = root.querySelector('.chooser__status');
const floorPlan = root.querySelector('#floor-plan');
const floorSelection = floorPlan.querySelector('.floor-plan__selection');
const floorApartments = floorPlan.querySelectorAll('[data-floor-apartment]');
const apartmentNumbers = new Intl.ListFormat('uk-UA');
let room = 'all';
let selectedArea = null;
let plansByArea = new Map();

const buildingVideo = buildingView.querySelector('.building-view__video');
const videoToggle = buildingView.querySelector('.building-view__video-toggle');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let wantsVideo = !reducedMotion.matches;
let videoInView = false;

function syncBuildingVideo() {
  if (wantsVideo && videoInView && !buildingView.hidden && !document.hidden) {
    buildingVideo.play().catch(() => {
      // The browser may require the visitor to start playback.
    });
  } else {
    buildingVideo.pause();
  }
}

function updateVideoToggle() {
  const playing = !buildingVideo.paused;
  videoToggle.toggleAttribute('data-playing', playing);
  videoToggle.setAttribute('aria-label', playing ? 'Призупинити відео' : 'Відтворити відео');
}

videoToggle.hidden = false;
videoToggle.addEventListener('click', () => {
  wantsVideo = buildingVideo.paused;
  syncBuildingVideo();
});
buildingVideo.addEventListener('play', updateVideoToggle);
buildingVideo.addEventListener('pause', updateVideoToggle);
buildingVideo.addEventListener('error', () => { videoToggle.hidden = true; });
document.addEventListener('visibilitychange', syncBuildingVideo);
reducedMotion.addEventListener('change', ({ matches }) => {
  if (matches) {
    wantsVideo = false;
    syncBuildingVideo();
  }
});

new IntersectionObserver(([entry]) => {
  videoInView = entry.isIntersecting;
  syncBuildingVideo();
}).observe(buildingView);

function updateFloorPlan() {
  const matchingPlans = plansByArea.get(selectedArea) ?? [];
  const matchingIds = new Set(matchingPlans.map(apartment => apartment.id));
  floorApartments.forEach(path => {
    path.toggleAttribute('data-highlighted', matchingIds.has(path.dataset.floorApartment));
  });
  buildingPlans.querySelectorAll('[data-plan-area]').forEach(button => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.planArea) === selectedArea));
  });
  floorSelection.textContent = matchingIds.size
    ? `${format(selectedArea)} м² · Квартири ${apartmentNumbers.format([...matchingIds].map(id => `№ ${Number(id)}`))}`
    : '';
}

function draw() {
  const list = apartments.filter(apartment => room === 'all' || apartment.rooms === Number(room));
  plansByArea = new Map();
  for (const apartment of list) {
    const matchingPlans = plansByArea.get(apartment.area);
    if (matchingPlans) matchingPlans.push(apartment);
    else plansByArea.set(apartment.area, [apartment]);
  }

  if (!plansByArea.has(selectedArea)) selectedArea = null;

  const empty = '<p class="chooser__empty">За цими параметрами планувань немає.</p>';
  buildingPlans.innerHTML = [...plansByArea.values()].map(([apartment]) => `
    <button type="button" data-plan-area="${apartment.area}" aria-controls="floor-plan">
      <span>${apartment.rooms}-кімнатна</span>
      <strong>${format(apartment.area)} м²</strong>
      <span class="building-view__price">${estimatedPrice(apartment.area)}</span>
    </button>`).join('') || empty;
  plansView.innerHTML = list.map(apartment => `
    <button type="button" class="plan-preview" data-plan="${apartment.id}" aria-haspopup="dialog">
      ${apartment.plan ? `<img src="${apartment.plan}" alt="Планування ${apartment.id}" loading="lazy">` : planUnavailable}
      <strong>${apartment.rooms}-кімнатна</strong>
      <span class="plan-preview__area">${format(apartment.area)} м²</span>
      <span>Деталі планування ${apartment.id}</span>
    </button>`).join('') || empty;
  status.textContent = buildingView.hidden
    ? `Показано планувань: ${list.length}`
    : `Варіантів площі: ${plansByArea.size}`;
  updateFloorPlan();
  animateCards(buildingPlans);
  animateCards(plansView);
}

function showPlan(apartment) {
  detailBody.innerHTML = `
    ${planIllustration(apartment)}
    <div>
      <p class="kicker">ВАШ МАЙБУТНІЙ ПРОСТІР</p>
      <h2 id="plan-detail-title">${apartment.rooms}-кімнатна<br><span class="plan-detail__area">${format(apartment.area)} м²</span></h2>
      <p>Планування ${apartment.id}</p>
      <p>Орієнтовна вартість — <strong>${estimatedPrice(apartment.area)}</strong></p>
      <p class="note">Вартість розраховано за вказаною площею. Поверх і наявність уточнюються.</p>
      <a class="button" href="apartment.html?id=${apartment.id}">Детальніше про квартиру</a>
    </div>`;
  detail.showModal();
}

root.addEventListener('click', event => {
  const viewButton = event.target.closest('[data-view]');
  if (viewButton) {
    const showBuilding = viewButton.dataset.view === 'building';
    if (viewButton.getAttribute('aria-pressed') === 'true') return;
    root.querySelectorAll('[data-view]').forEach(button =>
      button.setAttribute('aria-pressed', String(button === viewButton))
    );
    buildingView.hidden = !showBuilding;
    plansView.hidden = showBuilding;
    syncBuildingVideo();
    draw();
    return;
  }

  const roomButton = event.target.closest('[data-room]');
  if (roomButton && room !== roomButton.dataset.room) {
    room = roomButton.dataset.room;
    root.querySelectorAll('[data-room]').forEach(button =>
      button.setAttribute('aria-pressed', String(button === roomButton))
    );
    draw();
    return;
  }

  const areaButton = event.target.closest('[data-plan-area]');
  if (areaButton) {
    selectedArea = Number(areaButton.dataset.planArea);
    updateFloorPlan();
    floorPlan.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    return;
  }

  const planButton = event.target.closest('[data-plan]');
  if (planButton) showPlan(apartments.find(apartment => apartment.id === planButton.dataset.plan));
});

root.querySelector('.plan-detail__close').onclick = () => detail.close();
detail.addEventListener('click', event => {
  if (event.target !== detail) return;
  const bounds = detail.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) detail.close();
});
draw();
