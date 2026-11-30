import { format, planUnavailable } from '../../components/sections/catalog/_data.js';

// The polygons match plan 01 rendered at 620 × 802.
const zones = [
  ['bathroom', 'Ванна', '421,485 585,485 585,674 488,674 488,700 421,700'],
  ['kitchen', 'Кухня', '340,151 585,151 585,469 340,469'],
  ['hall', 'Передпокій', '224,485 407,485 407,700 224,700'],
  ['living', 'Кімната', '35,152 325,152 325,471 211,471 211,700 35,700'],
  ['balcony', 'Балкон', '340,33 585,33 585,136 340,136']
];
export function planIllustration(apartment) {
  const interactive = apartment.id === '01' && apartment.plan;
  const image = apartment.plan
    ? `<img class="apartment__plan" src="${apartment.plan}" alt="Планування ${apartment.id}">`
    : planUnavailable;
  return `<div class="plan-illustration"><span class="plan-illustration__area">${format(apartment.area)} м²</span><div class="plan-illustration__canvas">${image}${interactive ? `<svg class="plan-illustration__zones" viewBox="0 0 620 802" aria-label="Зони на ілюстрації планування">${zones.map(([id,label,points])=>`<polygon points="${points}" tabindex="0" role="button" aria-label="Підсвітити: ${label}" aria-pressed="${id==='living'}" data-plan-zone="${id}" data-zone-name="${label}"/>`).join('')}</svg>` : ''}</div>${interactive ? '<p class="plan-illustration__hint" role="status">Кімната · натисніть на іншу зону плану</p>' : ''}</div>`;
}
function selectZone(zone) {
  const illustration = zone.closest('.plan-illustration');
  illustration.querySelectorAll('[data-plan-zone]').forEach(item => item.setAttribute('aria-pressed', String(item === zone)));
  illustration.querySelector('.plan-illustration__hint').textContent = `${zone.dataset.zoneName} · ілюстративне виділення`;
}
document.addEventListener('click', event => {
  const zone = event.target.closest('[data-plan-zone]');
  if (zone) selectZone(zone);
});
document.addEventListener('keydown', event => {
  const zone = event.target.closest('[data-plan-zone]');
  if (!zone || !['Enter', ' '].includes(event.key)) return;
  event.preventDefault();
  selectZone(zone);
});
