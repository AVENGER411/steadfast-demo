'use strict';
(() => {
 const el = id => document.getElementById(id);
 const inputs = ['opening','rate','months','paid'].map(el);
 const hint = el('hint'), info = hint.textContent;
 const gbp = new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'});
 const money = pence => gbp.format(pence/100);
 function calculate(){
   const [opening,rate,months,paid] = inputs.map(input => input.id==='months' ? input.valueAsNumber : Math.round(input.valueAsNumber*100));
   const charges = rate*months;
   const total = opening+charges-paid;
   let error = '';
   for (const input of inputs) {
     const invalid = !input.validity.valid;
     input.setAttribute('aria-invalid',String(invalid));
     if(invalid && !error) error = input.id==='months' ? 'Enter a whole number of months from 0 to 1,200.' : input.labels[0].firstChild.textContent+' — '+input.validationMessage;
   }
   if(!error && total<0){
     error='Payments cannot exceed the opening balance and monthly charges combined.';
     el('paid').setAttribute('aria-invalid','true');
   }
   hint.textContent=error||info;
   hint.classList.toggle('invalid',Boolean(error));
   el('before').textContent=error?'—':money(opening);
   el('period').textContent=error?'Monthly charges':months+' × '+money(rate);
   el('charges').textContent=error?'—':money(charges);
   el('credit').textContent=error?'—':(paid?'−':'')+money(paid);
   el('bill').textContent=error?'—':money(total);
 }
 inputs.forEach(input=>input.addEventListener('input',calculate));
 el('reset').onclick=()=>{inputs.forEach(input=>input.value=input.defaultValue);calculate()};
 calculate();
})();
