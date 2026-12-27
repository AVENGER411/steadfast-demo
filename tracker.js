(() => {
 const modal=document.getElementById('tracking');
 const picker=document.getElementById('lookup');
 const panel=document.getElementById('vault-view');
 const rentals=[['London','Active','Medium','Annual'],['Manchester','Awaiting enrolment','Standard','Monthly']];
 const reset=()=>{picker.hidden=false;panel.hidden=true;};
 document.querySelectorAll('[data-track]').forEach(btn=>btn.onclick=()=>{reset();modal.showModal()});
 picker.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
   const [city,state,size,term]=rentals[Number(btn.dataset.cityDemo)];
   document.getElementById('record-kind').textContent='Fictional rental';
   document.getElementById('vault-state').textContent=state;
   const facts=document.getElementById('vault-facts');
   facts.replaceChildren();
   for (const [k,v] of [['Location',city],['Box size',size],['Rental term',term]]) {
     const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
     dt.textContent=k;dd.textContent=v;div.append(dt,dd);facts.append(div);
   }
   document.getElementById('source-note').textContent='Sample data only. No real vault is connected.';
   picker.hidden=true;panel.hidden=false; document.getElementById('tracking-title').focus();
 });
 document.getElementById('finish-view').onclick=()=>{reset();picker.querySelector('button').focus()};
})();