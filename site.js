'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const config=JSON.parse($('#site-config').textContent);
const boxes=config.Pricing.boxes;
const steps=config.Tour.steps.map(s=>[s.title,s.description,s.image]);
function esc(v){const e=document.createElement('div');e.textContent=v;return e.innerHTML}
const menu = $('#menu');
function showMenu(open){
  menu.setAttribute('aria-expanded',open);
  $('#nav').classList.toggle('open',open);
}
menu.onclick = () => showMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click',event=>{if(!menu.contains(event.target)) showMenu(false)});
document.addEventListener('keydown', event=>{
  if(event.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){showMenu(false);menu.focus()}
});
const links = $$('nav a[href]');
function highlightSection(){
  const current = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 3 ?
    links.at(-1) : links.filter(a=>$(a.hash).getBoundingClientRect().top<=window.innerHeight*.34).at(-1);
  links.forEach(a=>a===current ? a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
window.addEventListener('scroll', highlightSection, {passive:true});
window.addEventListener('resize',highlightSection);
function drawer(n){
  const h = 23+Math.min(n,2)*15, y=120-h;
  return `<svg class="box-art" aria-hidden="true" viewBox="0 0 260 144">
  <defs>
    <linearGradient id="face${n}"><stop stop-color="#342e22"/><stop offset=".3" stop-color="#887250"/><stop offset=".55" stop-color="#655136"/><stop offset="1" stop-color="#3a3124"/></linearGradient>
    <linearGradient id="side${n}" x2="1" y2=".6"><stop stop-color="#5c574e"/><stop offset=".4" stop-color="#282725"/><stop offset="1" stop-color="#141412"/></linearGradient>
    <linearGradient id="lip${n}"><stop stop-color="#886840"/><stop offset=".3" stop-color="#ffe4ac"/><stop offset=".65" stop-color="#8e713f"/><stop offset="1" stop-color="#e1bb78"/></linearGradient>
  </defs>
  <g transform="translate(0 ${y})" stroke-linejoin="round">
    <path d="M11 -40 128 -56 248 -14 121 8Z" fill="#292928" stroke="#a89b84"/>
    <path d="M16 -40 128 -54 242 -14 121 5Z" fill="#10100f" stroke="#5d554a"/>
    <path d="M16 -40 128 -54 242 -14 216 -9 128 -36 42 -28Z" fill="#24221e"/>
    <path d="M11 -40 121 8v${h}L11 ${h-40}Z" fill="url(#side${n})" stroke="#75644b"/>
    <path d="M11 ${h-42} 121 ${h+6}" stroke="#a68652" stroke-width="2"/>
    <g transform="matrix(1 -.173 0 1 120 8)">
      <rect width="129" height="${h}" rx="1.5" fill="url(#face${n})" stroke="url(#lip${n})" stroke-width="2.6"/>
      <rect x="3" y="3" width="123" height="${h-6}" rx="1" fill="none" stroke="#201b14"/>
      <g transform="translate(64 ${h/2})">
        <circle r="8" fill="#18130e" stroke="#977548"/><circle r="6.6" fill="url(#lip${n})"/>
        <circle r="2" cy="-1.5" fill="black"/><path d="M0-1v5" stroke="#000" stroke-width="1.8"/>
      </g>
    </g>
  </g></svg>`;
}
const size=$('#size'), city=$('#city'), term=$('#term');
const reservation=$('#reservation'), plan=$('#plan'), review=$('#review');
function price(box,months){return '£'+(box.rate*months).toLocaleString('en-GB')}
function rateText(box,months){return price(box,months)+(months===1?' / month':' / year')}
$('#options').innerHTML=boxes.map((box,n)=>`<article>
  ${drawer(n)}<h3>${esc(box.name)}</h3><p class="depth">${box.depth} mm deep</p><p class="fits">${esc(box.fits)}</p>
  <p class="price"></p><button class="btn outline" data-reserve data-box="${n}">Select ${esc(box.name)}</button></article>`).join('');
boxes.forEach((box,i)=>size.add(new Option(box.name+' · '+box.depth+' mm deep',i)));
function refreshPrices(){
  const months=Number(term.value);
  $$('[data-term]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.term===term.value));
  $$('.price').forEach((p,i)=>p.innerHTML='<strong>'+price(boxes[i],months)+'</strong> / '+(months===1?'month':'year'));
  $('#estimate').value=rateText(boxes[size.value],months);
}
$$('[data-term]').forEach(button=>button.onclick=()=>{term.value=button.dataset.term;refreshPrices()});
plan.onchange=refreshPrices;
refreshPrices();
function editPlan(){
  $('#plan-title').textContent=config.Navigation.reserve;
  plan.hidden=false;
  review.hidden=true;
  $('#feedback').textContent='';
  refreshPrices();
}
function openPlan(data={}){
  if(data.box!==undefined)size.value=data.box;
  if(data.city!==undefined)city.selectedIndex=Number(data.city);
  editPlan();
  reservation.showModal();
}
$$('[data-reserve]').forEach(b=>b.onclick=()=>openPlan(b.dataset));
function selections(){
  const box=boxes[size.value];
  return [['Location',city.value],['Box size',box.name],['Depth',box.depth+' mm'],['Term',term.selectedOptions[0].text],['Estimated rental',rateText(box,+term.value)]];
}
plan.onsubmit=event=>{
  event.preventDefault();
  plan.hidden=true;
  review.hidden=false;
  $('#plan-title').textContent=config.Planner.summaryTitle;
  $('#summary').innerHTML=selections().map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('');
  $('#save').focus();
};
$('#edit').onclick=()=>{editPlan();city.focus()};
$('#save').onclick=()=>{
  const content=[config.Business.brandName+' | Sample rental plan','',...selections().map(row=>row.join(' — ')),'','Illustrative estimate only. No box or visit has been booked.'].join('\r\n');
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
  link.download='Steadfast-sample-plan.txt';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),5000);
  $('#feedback').textContent='Your sample plan is ready. Check your downloads for the text file.';
};
$$('dialog').forEach(dialog=>{
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog){
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)dialog.close();
  }};
});
$('#steps').innerHTML=steps.map(([name,description],i)=>`<details name="guide" ${i===0?'open':''}><summary>${esc(name)}</summary><p>${esc(description)}</p></details>`).join('');
let slide=0;
const tour=$('#tour');
function showSlide(i){
  slide=i;
  const [title,copy,image]=steps[i];
  $('#scene').style.backgroundImage='url('+image+')';
  $('#scene').style.backgroundPosition=i===1?'right center':'center';
  $('.progress').innerHTML=steps.map((_,n)=>'<span class="'+(n<=slide?'lit':'')+'"></span>').join('');
  $('#counter').textContent='Step '+(i+1)+' of '+steps.length;
  $('#tour-title').textContent=title;
  $('#caption').textContent=copy;
  $('#prev').hidden=i===0;
  $('#next').textContent=i===steps.length-1?'Plan a Rental':'Next Step';
}
$('#tour-open').onclick=()=>{showSlide(0);tour.showModal()};
$('#prev').onclick=()=>showSlide(slide-1);
$('#next').onclick=()=>{
  if(slide<steps.length-1)showSlide(slide+1);
  else{tour.close();openPlan()}
};
highlightSection();
