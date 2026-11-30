import plan01 from '../../../assets/img/plans/plan-kvartyry-01-prozoryi.png?url';
import plan02 from '../../../assets/img/plans/plan-kvartyry-02-prozoryi.png?url';
import plan03 from '../../../assets/img/plans/plan-kvartyry-03-prozoryi.png?url';
import plan04 from '../../../assets/img/plans/plan-kvartyry-04-prozoryi.png?url';
import plan05 from '../../../assets/img/plans/plan-kvartyry-05-prozoryi.png?url';
import plan06 from '../../../assets/img/plans/plan-kvartyry-06-prozoryi.png?url';
import plan07 from '../../../assets/img/plans/plan-kvartyry-07-prozoryi.png?url';
import plan08 from '../../../assets/img/plans/plan-kvartyry-08-prozoryi.png?url';
import plan09 from '../../../assets/img/plans/plan-kvartyry-09-prozoryi.png?url';
import plan10 from '../../../assets/img/plans/plan-kvartyry-10-prozoryi.png?url';
import model37 from '../../../assets/img/cover/full_apartment_model_37_1.png?url';
import model57 from '../../../assets/img/cover/full_apartment_model_57_8.png?url';

export const apartments = [
  { id: '01', rooms: 1, area: 37.1, plan: plan01, model: model37 },
  { id: '10', rooms: 1, area: 37.1, plan: plan10 },
  { id: '04', rooms: 1, area: 37.2, plan: plan04 },
  { id: '07', rooms: 1, area: 37.2, plan: plan07 },
  { id: '05', rooms: 1, area: 37.7, plan: plan05 },
  { id: '06', rooms: 1, area: 37.7, plan: plan06 },
  { id: '03', rooms: 1, area: 40.7, plan: plan03 },
  { id: '08', rooms: 1, area: 40.7, plan: plan08 },
  { id: '02', rooms: 2, area: 57.8, plan: plan02, model: model57 },
  { id: '09', rooms: 2, area: 57.8, plan: plan09 }
];

export const planUnavailable = '<span class="plan-unavailable">Схема планування поки недоступна</span>';
export const format = n => n.toLocaleString('uk-UA');

export const pricePerSquareMeter = 30_000;
export const estimatedPrice = area => `${format(Math.round(area * pricePerSquareMeter))} грн`;
export const card = a =>
  `<article class="apartment-card"><a class="apartment-card__picture" href="apartment.html?id=${a.id}"><span class="image-ribbon">План ${a.id}</span>${a.plan ? `<img class="apartment-card__image" src="${a.plan}" alt="Планування ${a.id}" loading="lazy" width="420" height="320">` : planUnavailable}</a><div class="apartment-card__body"><h3 class="apartment-card__title">Планування ${a.id}</h3><p class="apartment-card__meta">${a.rooms}-кімнатна</p><p class="apartment-card__area">${format(a.area)} <small>м²</small></p><p class="apartment-card__meta">Поверх — уточнюється</p><p class="apartment-card__price"><span>Орієнтовна вартість</span> ${estimatedPrice(a.area)}</p><a class="text-link" href="apartment.html?id=${a.id}">Переглянути</a></div></article>`;
