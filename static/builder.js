(function(){
"use strict";
/* CORE PC Builder — interactive three-zone component composer. */
const PARTS = {
  cpu: [
    {id:'cpu-9800',image:'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=900&q=85',name:'AMD Ryzen 7 9800X3D',price:7200,platform:'AM5',meta:'8 ядер / 16 потоков · 3D V-Cache',tag:'GAMING CPU',maker:'AMD'},
    {id:'cpu-9700',image:'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=900&q=85',name:'AMD Ryzen 7 9700X',price:5900,platform:'AM5',meta:'8 ядер / 16 потоков',tag:'DESKTOP CPU',maker:'AMD'}
  ],
  gpu: [
    {id:'gpu-5070ti',image:'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=900&q=85',name:'GeForce RTX 5070 Ti 16 GB',price:12900,length:305,minWatt:750,meta:'16 GB GDDR7 · ориентир 300 W',tag:'GRAPHICS',maker:'NVIDIA'},
    {id:'gpu-5070',image:'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=900&q=85',name:'GeForce RTX 5070 12 GB',price:9900,length:280,minWatt:650,meta:'12 GB GDDR7 · ориентир 250 W',tag:'GRAPHICS',maker:'NVIDIA'},
    {id:'gpu-5060ti',image:'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=900&q=85',name:'GeForce RTX 5060 Ti 16 GB',price:6900,length:250,minWatt:650,meta:'16 GB GDDR7 · ориентир 180 W',tag:'GRAPHICS',maker:'NVIDIA'}
  ],
  board: [
    {id:'mb-b850',image:'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=85',name:'ASUS TUF Gaming B850-PLUS',price:3150,platform:'AM5',memory:'DDR5',form:'ATX',meta:'AMD B850 · AM5 · DDR5 · ATX',tag:'MOTHERBOARD',maker:'ASUS'},
    {id:'mb-b650m',image:'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=85',name:'MSI B650M Mortar WiFi',price:2750,platform:'AM5',memory:'DDR5',form:'mATX',meta:'AMD B650 · AM5 · DDR5 · mATX',tag:'MOTHERBOARD',maker:'MSI'}
  ],
  ram: [
    {id:'ram-32',image:'https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&w=900&q=85',name:'Kingston Fury Beast 32 GB DDR5',price:1850,type:'DDR5',meta:'2 × 16 GB · 6000 MT/s',tag:'MEMORY',maker:'KINGSTON'},
    {id:'ram-64',image:'https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&w=900&q=85',name:'Kingston Fury Beast 64 GB DDR5',price:3200,type:'DDR5',meta:'2 × 32 GB · 6000 MT/s',tag:'MEMORY',maker:'KINGSTON'}
  ],
  storage: [
    {id:'ssd-2tb',image:'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=900&q=85',name:'Samsung 990 PRO 2 TB NVMe',price:2450,meta:'PCIe 4.0 · M.2 2280',tag:'NVME SSD',maker:'SAMSUNG'},
    {id:'ssd-1tb',image:'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=900&q=85',name:'WD Black SN770 1 TB NVMe',price:1250,meta:'PCIe 4.0 · M.2 2280',tag:'NVME SSD',maker:'WD'}
  ],
  psu: [
    {id:'psu-850',image:'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&w=900&q=85',name:'Corsair RM850e 850 W Gold',price:1850,watt:850,meta:'850 W · 80+ Gold · модульный',tag:'POWER SUPPLY',maker:'CORSAIR'},
    {id:'psu-750',image:'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&w=900&q=85',name:'DeepCool PN750M 750 W Gold',price:1350,watt:750,meta:'750 W · 80+ Gold',tag:'POWER SUPPLY',maker:'DEEPCOOL'}
  ],
  case: [
    {id:'case-atx',image:'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=900&q=85',name:'Lian Li Lancool 216',price:1450,form:'ATX',gpuMax:392,meta:'Mid Tower · ATX · GPU до 392 мм',tag:'PC CASE',maker:'LIAN LI'},
    {id:'case-matx',image:'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=900&q=85',name:'DeepCool CH360',price:950,form:'mATX',gpuMax:320,meta:'mATX · GPU до 320 мм',tag:'PC CASE',maker:'DEEPCOOL'}
  ],
  cooler: [
    {id:'cooler-air',image:'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&w=900&q=85',name:'DeepCool AK620',price:850,meta:'Воздушное охлаждение · башня',tag:'CPU COOLER',maker:'DEEPCOOL'},
    {id:'cooler-liquid',image:'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&w=900&q=85',name:'DeepCool LS720 360',price:1650,meta:'Жидкостное охлаждение · 360 мм',tag:'LIQUID COOLING',maker:'DEEPCOOL'}
  ]
};
const CATEGORIES = [
  {key:'cpu',name:'Процессоры',short:'CPU',hint:'Основа вычислительной мощности',icon:'CPU'},
  {key:'gpu',name:'Видеокарты',short:'GPU',hint:'Графика, игры и рабочие задачи',icon:'GPU'},
  {key:'board',name:'Материнские платы',short:'BOARD',hint:'Платформа и подключение компонентов',icon:'MB'},
  {key:'ram',name:'Оперативная память',short:'RAM',hint:'Объём и скорость памяти',icon:'RAM'},
  {key:'storage',name:'SSD / накопители',short:'SSD',hint:'Место для системы и файлов',icon:'SSD'},
  {key:'psu',name:'Блоки питания',short:'PSU',hint:'Питание всей конфигурации',icon:'PSU'},
  {key:'case',name:'Корпуса',short:'CASE',hint:'Формат и пространство системы',icon:'CASE'},
  {key:'cooler',name:'Охлаждение',short:'COOL',hint:'Температуры и акустика',icon:'COOL'}
];
const ORDER = CATEGORIES.map(c => c.key);
const $ = s => document.querySelector(s);
const fmt = n => new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(n) + ' TMT';
let active = 'cpu';
let state = {};
try {
  const saved = JSON.parse(localStorage.getItem('corePcDraft') || '{}');
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
    for (const key of ORDER) {
      const id = saved[key]?.id;
      const found = PARTS[key].find(p => p.id === id);
      if (found) state[key] = found;
    }
  }
} catch (_) { state = {}; }

function isCompatible(key, item) {
  if (key === 'board' && state.cpu && item.platform !== state.cpu.platform) return false;
  if (key === 'ram' && state.board && item.type !== state.board.memory) return false;
  if (key === 'case' && state.board && state.board.form === 'ATX' && item.form !== 'ATX') return false;
  if (key === 'case' && state.gpu && item.gpuMax < state.gpu.length) return false;
  if (key === 'psu' && state.gpu && item.watt < state.gpu.minWatt) return false;
  return true;
}
function available(key) { return PARTS[key].filter(item => isCompatible(key,item)); }
function issues() {
  const problems = [];
  if (state.cpu && state.board && state.cpu.platform !== state.board.platform) problems.push('Сокет процессора не совпадает с материнской платой.');
  if (state.board && state.ram && state.board.memory !== state.ram.type) problems.push('Тип памяти не поддерживается платой.');
  if (state.board && state.case && state.board.form === 'ATX' && state.case.form !== 'ATX') problems.push('Плата ATX не помещается в выбранный корпус.');
  if (state.gpu && state.case && state.gpu.length > state.case.gpuMax) problems.push('Видеокарта не помещается в корпус.');
  if (state.gpu && state.psu && state.psu.watt < state.gpu.minWatt) problems.push('Мощности блока питания может быть недостаточно.');
  return problems;
}
function persist() {
  try { localStorage.setItem('corePcDraft', JSON.stringify(state)); } catch (_) {}
}
function renderCategories() {
  const root = $('#builderCategories');
  if (!root) return;
  root.innerHTML = CATEGORIES.map(c => `
    <button type="button" class="builder-category ${active === c.key ? 'is-active' : ''}" data-category="${c.key}" aria-pressed="${active === c.key}">
      <span class="builder-category-icon">${c.icon}</span><span class="builder-category-name">${c.name}</span>
      <span class="builder-category-count">${state[c.key] ? '✓' : '+'}</span>
    </button>`).join('');
}
function renderProducts() {
  const category = CATEGORIES.find(c => c.key === active) || CATEGORIES[0];
  const search = ($('#builderSearch')?.value || '').trim().toLowerCase();
  const items = available(active).filter(p => `${p.name} ${p.meta} ${p.maker}`.toLowerCase().includes(search));
  $('#activeCategoryTitle').textContent = category.name;
  $('#activeCategoryHint').textContent = category.hint;
  $('#builderProductGrid').innerHTML = items.map(item => {
    const selected = state[active]?.id === item.id;
    const liked = Array.isArray(window.__coreFavs) ? window.__coreFavs.includes(item.id) : (typeof favorites !== 'undefined' && favorites.includes(item.id));
    const detailUrl = `/product.html?id=${encodeURIComponent(item.id)}`;
    return `<article class="builder-product-card">
      <a class="builder-product-photo" href="${detailUrl}" aria-label="Подробнее: ${item.name}"><img src="${item.image}" alt="${item.name}" loading="lazy"><span class="builder-photo-tag">${item.tag}</span></a>
      <button type="button" class="builder-heart ${liked?'is-favorite':''}" data-builder-fav="${item.id}" aria-label="${liked?'Убрать из':'Добавить в'} избранное">${liked?'♥':'♡'}</button>
      <div class="builder-product-info"><div class="builder-product-maker">${item.maker}</div><a class="builder-product-title" href="${detailUrl}"><h3>${item.name}</h3></a><p>${item.meta}</p>
        <div class="builder-product-buy"><strong>${fmt(item.price)}</strong><button type="button" class="builder-add ${selected?'is-added':''}" data-add="${item.id}" aria-label="${selected?'Выбрано':'Добавить'}" title="Добавить в сборку">${selected?'✓':'+'}</button></div>
      </div></article>`;
  }).join('');
  $('#builderEmpty').hidden = items.length > 0;
}
function renderDraft() {
  const list = $('#builderDraftList');
  list.innerHTML = CATEGORIES.map(c => {
    const item = state[c.key];
    return `<div class="builder-draft-item ${item?'has-part':''}">
      <div class="draft-item-main"><span class="draft-item-code">${c.short}</span><div><strong>${item?item.name:c.name}</strong><small>${item?fmt(item.price):'Компонент не выбран'}</small></div></div>
      ${item?`<button type="button" class="draft-remove" data-remove="${c.key}" aria-label="Удалить ${c.name}">×</button>`:`<button type="button" class="draft-pick" data-pick="${c.key}">Выбрать</button>`}
    </div>`;
  }).join('');
  const count = ORDER.filter(k => state[k]).length;
  const total = ORDER.reduce((sum,k) => sum + (state[k]?.price || 0), 0);
  const problems = issues();
  const missing = ORDER.filter(k => !state[k]);
  $('#builderTotal').textContent = fmt(total);
  $('#mobileDraftTotal').textContent = fmt(total);
  $('#mobileDraftCount').textContent = count;
  $('#draftProgressLabel').textContent = `${count} из ${ORDER.length} компонентов`;
  $('#draftProgressBar').style.width = `${count / ORDER.length * 100}%`;
  $('#builderStatus').textContent = problems.length ? problems.join(' ') : missing.length ? `Выбрано ${count} из ${ORDER.length}. Добавь оставшиеся компоненты.` : 'Все основные позиции выбраны. Можно отправить запрос менеджеру.';
  $('#builderStatus').className = 'builder-status' + (problems.length ? ' builder-warning' : '');
  $('#sendBuild').disabled = !!problems.length || !!missing.length;
  $('#sendBuild').style.opacity = $('#sendBuild').disabled ? '.45' : '1';
  $('#clearBuild').disabled = count === 0;
}
function renderAll() { renderCategories(); renderProducts(); renderDraft(); }
function addPart(id) {
  const item = (PARTS[active] || []).find(p => p.id === id);
  if (!item) return;
  state[active] = item;
  // Re-check dependent selections after replacing a component.
  for (const key of ORDER) if (state[key] && !isCompatible(key, state[key])) delete state[key];
  persist(); renderAll();
}
function selectCategory(key) {
  if (!PARTS[key]) return;
  active = key; renderAll();
  if (window.innerWidth <= 760) $('#builderDraftZone').classList.remove('draft-expanded');
}
function removePart(key) { delete state[key]; persist(); renderAll(); }
async function sendBuild() {
  const name = $('#builderName').value.trim(), phone = $('#builderPhone').value.trim(), message = $('#builderMessage');
  if (!name || phone.replace(/\D/g,'').length < 6) { message.className='builder-warning'; message.textContent='Укажите имя и корректный номер телефона.'; return; }
  const button = $('#sendBuild'); button.disabled = true; button.textContent = 'Отправляем…'; message.textContent = '';
  try {
    const response = await fetch('/api/demo-build',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,phone,parts:Object.fromEntries(ORDER.map(k => [k,state[k]?.id || '']))})});
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Не удалось отправить сборку.');
    message.className='builder-success'; message.textContent=`Запрос ${data.request_number} отправлен. Менеджер сможет связаться с вами.`; button.textContent='Запрос отправлен ✓';
  } catch (error) { message.className='builder-warning'; message.textContent=error.message; button.disabled=false; button.textContent='Отправить сборку'; }
}

const categoryRoot = $('#builderCategories');
categoryRoot?.addEventListener('click', event => { const button = event.target.closest('[data-category]'); if (button) selectCategory(button.dataset.category); });
$('#builderProductGrid')?.addEventListener('click', event => {
  const heart = event.target.closest('[data-builder-fav]');
  if (heart) { event.preventDefault(); event.stopPropagation(); if (typeof toggleFavorite === 'function') { toggleFavorite(heart.dataset.builderFav); renderProducts(); } return; }
  const button = event.target.closest('[data-add]'); if (button) { event.preventDefault(); event.stopPropagation(); addPart(button.dataset.add); }
});
$('#builderDraftList')?.addEventListener('click', event => {
  const remove = event.target.closest('[data-remove]'); if (remove) return removePart(remove.dataset.remove);
  const pick = event.target.closest('[data-pick]'); if (pick) { selectCategory(pick.dataset.pick); window.scrollTo({top:0,behavior:'smooth'}); }
});
$('#builderSearch')?.addEventListener('input', renderProducts);
$('#sendBuild')?.addEventListener('click', sendBuild);
$('#clearBuild')?.addEventListener('click', () => { state = {}; persist(); renderAll(); $('#builderMessage').textContent=''; });
$('#mobileDraftToggle')?.addEventListener('click', () => $('#builderDraftZone').classList.toggle('draft-expanded'));
$('#draftClose')?.addEventListener('click', () => $('#builderDraftZone').classList.remove('draft-expanded'));
const menuOpen = $('#menuOpen'), menuClose = $('#menuClose'), backdrop = $('#menuBackdrop');
menuOpen?.addEventListener('click', () => { document.body.classList.add('menu-open'); $('#sideMenu').setAttribute('aria-hidden','false'); });
const closeMenu = () => { document.body.classList.remove('menu-open'); $('#sideMenu').setAttribute('aria-hidden','true'); };
menuClose?.addEventListener('click', closeMenu); backdrop?.addEventListener('click', closeMenu);
renderAll();

})();
