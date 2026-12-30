import {icon} from './icons.mjs'

const escape = text => String(text).replace(/[&<>"']/g, ch =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[ch])

// Raw content only enters the renderer once. All subsequent views receive escaped strings.
export function escapeContent(data) {
  if (typeof data === 'string') return escape(data)
  if (Array.isArray(data)) return data.map(escapeContent)
  if (data && typeof data === 'object')
    return Object.fromEntries(Object.entries(data).map(([k,v])=>[k, escapeContent(v)]))
  return data
}

const external = 'target="_blank" rel="noopener noreferrer"'
const telephone = venue => `tel:+${venue.phone.replace(/\D/g, '')}`
const price = (menu, dish) => `${new Intl.NumberFormat('ru-RU').format(dish.price)}&nbsp;${menu.currency}`
const arrow='<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 12h19m-8-8 8 8-8 8"/></svg>'
const mark='<img src="assets/mark.svg" alt="" width="68" height="68">'
const nav='<a href="#menu">Меню</a><a href="#reviews">Отзывы</a><a href="#contacts">Контакты</a>'
function gallery(keys,categories){
 return `<section class="gallery" aria-label="Блюда ресторана"><div aria-live="polite">${keys.map((k,i)=>`<div data-slide ${i?'hidden':''}><img src="assets/${k}.webp" alt="" class="${k}"><a href="#menu" data-category="${k}">${categories[k]} ${arrow}</a></div>`).join('')}</div>
 <div class="paging"><div class="ticks">${keys.map((_,i)=>`<span class="${i?'':'current'}"></span>`).join('')}</div>${controls('move')}</div></section>`
}
function controls(key){
 return [-1,1].map(n=>`<button data-${key}="${n}" aria-label="${n<0?'Назад':'Вперёд'}">${arrow}</button>`).join('')
}
function dishCard(m,d){
 return `<div class="dish" data-type="${d.type}"><button data-dish="${d.id}" aria-haspopup="dialog"><span>${d.name}</span><b>${price(m,d)}</b>${icon('plus')}</button>
 <template id="detail-${d.id}"><img src="assets/${d.type}.webp" class="${d.type}" alt=""><small>Фото раздела «${m.categories[d.type]}»</small><h3 id="dishName">${d.name}</h3><p>${d.detail}</p><strong>${price(m,d)}</strong></template></div>`
}
function menuSection(m,v){
 const entries=Object.entries(m.categories)
 return `<section id="menu" class="block"><div class="row"><h2>Меню</h2><div class="filters">${[['all','Все'],...entries].map(([k,t])=>`<button data-filter="${k}" aria-pressed="${k==='all'}">${t}</button>`).join('')}</div></div>
 <div class="groups">${entries.map(([k,t])=>`<section class="group"><img loading="lazy" src="assets/${k}.webp" class="${k}" alt=""><div><h3>${t}</h3>${m.dishes.filter(d=>d.type===k).map(d=>dishCard(m,d)).join('')}</div></section>`).join('')}</div>
 <p class="note">Цены из <a href="${v.map}menu/" ${external}>меню на Яндекс Картах</a>. Подача может отличаться.</p></section>
 <dialog class="viewer" aria-labelledby="dishName"><button class="dismiss" data-close autofocus aria-label="Закрыть">${icon('close')}</button><div class="detail-body" aria-live="polite"></div><div class="dish-controls">${controls('browse')}</div></dialog>`
}
export function page({brand,venue:v,menu:m,reviews},policy,stylesheetVersion){
 const call=`<a class="call" href="${telephone(v)}">${icon('phone')}${v.phone}</a>`
 return `<!doctype html><html lang="ru" class="no-js"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="robots" content="noindex"><title>${brand} — дагестанская кухня в Коммунарке</title><link rel="icon" href="assets/mark.svg"><link rel="stylesheet" href="assets/fonts/fonts.css"><link rel="stylesheet" href="style.css?v=${stylesheetVersion}"><script defer src="site.js"></script></head>
 <body id="top"><a class="skip" href="#menu">К меню</a>
 <section class="mobile-cover" aria-labelledby="cover-name">
   <h1 id="cover-name">${brand}</h1>
 </section>
 <header class="masthead"><a href="#top" aria-label="${brand}, в начало">${mark}</a>${call}<button class="nav-toggle" aria-label="Открыть навигацию" aria-expanded="false" aria-controls="primary">${icon('bars')}${icon('close')}</button><nav id="primary">${nav}</nav></header>
 <main><div class="intro"><section class="title"><div class="heading"><div class="kicker">Дагестанская кухня</div><h1>${brand}</h1>
 <a class="address" href="#contacts">${icon('pin')}${v.address}</a><p>${v.hours}</p>
 <div class="actions"><a href="#menu" class="cta">Смотреть меню ${arrow}</a><a href="${v.route}" ${external}>Как добраться ${arrow}</a></div></div><img class="valley" src="assets/valley.webp" alt="Художественная иллюстрация горной долины, созданная ИИ"></section>
 ${gallery(Object.keys(m.categories),m.categories)}</div>
 ${menuSection(m,v)}
 <section id="reviews" class="block"><div class="row"><h2>Отзывы гостей</h2><a href="${v.map}reviews/" ${external}>Все отзывы на Яндекс Картах ${arrow}</a></div><div class="quotes">${reviews.map(([n,t])=>`<figure><blockquote>«${t}»</blockquote><figcaption>${n}</figcaption></figure>`).join('')}</div></section>
 <section class="block details" id="contacts"><div class="reach"><div><h2>Контакты</h2>
 <address><div>${icon('pin')}<div><a href="${v.map}" ${external}>${v.address.replace(', ул.', ',<br>ул.')}</a> <button aria-label="Скопировать адрес" data-copy="${v.address}" data-success="Адрес скопирован" data-fail="Скопируйте адрес вручную">${icon('copy')}${icon('check')}</button></div></div>
 <div>${icon('clock')}${v.hours}</div>${call}</address><div role="status" class="message"></div>
 <div class="links"><a class="cta" href="${v.map}" ${external}>Открыть в Яндекс Картах</a><a href="${v.route}" ${external}>Построить маршрут</a><button disabled>Канал в Telegram · макет</button></div></div>
 <div class="map"><a href="${v.map}" ${external} aria-label="Койсу на Яндекс Картах"><img src="assets/park.svg" alt="Улица Липовый Парк, дом 7"><span>${mark}</span></a><a href="https://www.openstreetmap.org/copyright" ${external}>© OpenStreetMap contributors</a></div></div></section></main>
 <footer><a href="#top">${mark}${brand} ↑</a><small>Фото из карточки «Койсу» на Яндекс Картах. Website concept by MLV.</small></footer></body></html>`
}
