import {services,calculate,quantityFor} from './pricing.mjs';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2,minimumFractionDigits:0}).format(n);
const range=(low,high)=>high>low?money(low)+'–'+money(high):money(low);
const number=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const defaults=()=>({city:'',access:'Not sure yet',notes:'',conditions:[]});
const state={step:0,maxStep:0,selected:[],measurements:{},details:defaults(),photos:[]};
const selectedServices=()=>services.filter(s=>state.selected.includes(s.id));
const result=()=>calculate(state.selected,state.measurements);
const measurementFor=id=>state.measurements[id]??(state.measurements[id]={mode:'dimensions',quantity:'',areas:[{length:'',width:''}]});
const contents=$('#step-content');
function showError(message){$('#form-error').textContent=message;$('#form-error').hidden=!message;}
function selectService(id){
 const i=state.selected.indexOf(id);if(i>=0)state.selected.splice(i,1);else state.selected.push(id);
 measurementFor(id);state.maxStep=Math.min(state.maxStep,1);
 renderStep();
}
function renderSelection(){
 contents.innerHTML=`<h3>WHAT ARE YOU DREAMING OF?</h3><p class="step-intro">Pick one service or combine a few. You’ll enter the size of each in the next step.</p><div class="choice-grid">${services.map(s=>`<button type="button" class="choice ${state.selected.includes(s.id)?'selected':''}" aria-pressed="${state.selected.includes(s.id)}" data-select="${s.id}"><span class="choice-icon" aria-hidden="true">${s.icon}</span><span class="choice-check" aria-hidden="true">✓</span><strong>${s.name}</strong><small>${s.description}${s.kind==='custom'?' · Site review':''}</small></button>`).join('')}</div>`;
 contents.querySelectorAll('[data-select]').forEach(button=>button.addEventListener('click',()=>{const id=button.dataset.select;selectService(id);contents.querySelector(`[data-select="${id}"]`).focus()}));
}
function rateDescription(s){if(s.id==='turf')return 'From $7–$9/sq ft by grade · $2,000 project minimum. Includes materials, labor and standard preparation. Additional grading or demolition costs extra.';if(s.approved)return `Starting at ${money(s.rate.perUnit)} per ${{plants:'plant',zones:'zone',tons:'ton'}[s.unit]||s.unit} · ${money(s.rate.minimumPrice)} minimum${s.id==='irrigation'?' (one zone)':''}. Includes materials, labor and standard preparation. Additional grading or demolition costs extra.`;return `SAMPLE RATE · ${money(s.rate.minimumPrice)} covers up to ${number(s.rate.minimumQuantity)} ${s.unit}; then ${money(s.rate.additionalUnitPrice)} per additional ${s.unit}.`;}
function areaRows(s,m){return m.areas.map((a,i)=>`<div class="area-row" data-area-row="${i}"><div class="field"><label for="${s.id}-length-${i}">Area ${i+1} length <span>(ft)</span></label><input id="${s.id}-length-${i}" data-area="${i}" data-axis="length" type="number" min="0.01" max="1000000" step="any" inputmode="decimal" placeholder="e.g. 20" value="${esc(a.length)}"></div><div class="field"><label for="${s.id}-width-${i}">Width <span>(ft)</span></label><input id="${s.id}-width-${i}" data-area="${i}" data-axis="width" type="number" min="0.01" max="1000000" step="any" inputmode="decimal" placeholder="e.g. 15" value="${esc(a.width)}"></div>${m.areas.length>1?`<button class="remove-area" type="button" data-remove-area="${i}" aria-label="Remove ${s.name} area ${i+1}">×</button>`:'<span></span>'}</div>`).join('')}
function renderMeasurements(){
 contents.innerHTML=`<h3>HOW MUCH SPACE ARE WE WORKING WITH?</h3><p class="step-intro">Enter the units shown for each service. Use feet for dimensions (10 ft 6 in = 10.5 ft), tons for rock, and whole counts for plants and zones. Split irregular areas into nonoverlapping rectangles.</p>${selectedServices().map(s=>{
  if(s.kind==='custom')return `<div class="custom-review"><span aria-hidden="true">↗</span><div><strong>${s.name} · Site review needed</strong><p>This work will be listed in your plan without a price. Tell us more in the next step.</p></div></div>`;
  const m=measurementFor(s.id),q=quantityFor(s,m);return `<section class="measure-card" data-measure="${s.id}"><div class="measure-title"><h4>${s.name}</h4><span class="quantity-pill" data-quantity-display="${s.id}">${q===null?'Add a measurement':`${number(q)} ${s.unit}`}</span></div><p class="rate-note">${esc(rateDescription(s))}</p>${s.kind==='area'?`<div class="measure-mode"><label><input type="radio" name="mode-${s.id}" value="dimensions" ${m.mode==='dimensions'?'checked':''}> Length × width</label><label><input type="radio" name="mode-${s.id}" value="direct" ${m.mode==='direct'?'checked':''}> I know my square footage</label></div>`:''}${s.kind==='area'&&m.mode==='dimensions'?areaRows(s,m)+`<button type="button" class="add-area" data-add-area="${s.id}">+ Add another area</button>`:`<div class="field"><label for="quantity-${s.id}">${s.kind==='length'?'Total length (linear feet)':s.kind==='count'?`Number of ${s.unit}`:s.kind==='weight'?'Rock quantity (tons)':'Total square footage'}</label><input id="quantity-${s.id}" data-direct-quantity type="number" min="${s.kind==='count'?1:0.01}" max="1000000" step="${s.kind==='count'?1:'any'}" inputmode="${s.kind==='count'?'numeric':'decimal'}" value="${esc(m.quantity)}" placeholder="${s.kind==='count'?'e.g. 5':s.kind==='length'?'e.g. 75':'e.g. 400'}"></div>`}${s.kind==='area'?'<p class="measure-help">Multiple areas are added together before this service’s minimum is applied.</p>':s.id==='plants'?'<p class="measure-help">Plant species, container size and soil needs must be confirmed.</p>':''}</section>`;
 }).join('')}`;
 contents.querySelectorAll('[data-measure]').forEach(card=>{
  const id=card.dataset.measure,m=measurementFor(id);
  card.querySelectorAll('input[type="radio"]').forEach(input=>input.addEventListener('change',()=>{m.mode=input.value;renderMeasurements();renderSummary()}));
  card.querySelectorAll('[data-axis]').forEach(input=>input.addEventListener('input',()=>{m.areas[Number(input.dataset.area)][input.dataset.axis]=input.value;refreshQuantity(id);showError('')}));
  card.querySelector('[data-direct-quantity]')?.addEventListener('input',e=>{m.quantity=e.target.value;refreshQuantity(id);showError('')});
  card.querySelector('[data-add-area]')?.addEventListener('click',()=>{if(m.areas.length>=12){showError('Use up to 12 separate areas per service. Combine smaller sections if needed.');return}m.areas.push({length:'',width:''});renderMeasurements();renderSummary();$(`#${id}-length-${m.areas.length-1}`).focus()});
  card.querySelectorAll('[data-remove-area]').forEach(button=>button.addEventListener('click',()=>{m.areas.splice(Number(button.dataset.removeArea),1);renderMeasurements();renderSummary()}));
 });
}
function refreshQuantity(id){const s=services.find(s=>s.id===id),q=quantityFor(s,measurementFor(id));const target=contents.querySelector(`[data-quantity-display="${id}"]`);if(target)target.textContent=q===null?'Add a measurement':`${number(q)} ${s.unit}`;renderSummary()}
const conditions=['Existing material needs removal','Uneven ground or drainage concerns','Tight access / narrow gate','Not sure — please assess'];
function renderDetails(){
 contents.innerHTML=`<h3>A FEW DETAILS MAKE A DIFFERENCE.</h3><p class="step-intro">These details help describe the project. They don’t add invented fees to this example price.</p><div class="detail-grid"><div class="field"><label for="city">City or ZIP code <span>(optional)</span></label><input id="city" autocomplete="address-level2" placeholder="Phoenix, AZ" maxlength="100" value="${esc(state.details.city)}"></div><div class="field"><label for="access">Access to the work area</label><select id="access">${['Not sure yet','Open access','Standard side gate','Narrow or difficult access'].map(v=>`<option ${state.details.access===v?'selected':''}>${v}</option>`).join('')}</select></div></div><fieldset class="details-fieldset"><legend>Anything we should look at?</legend><div class="check-options">${conditions.map((text,i)=>`<label><input type="checkbox" data-condition="${i}" ${state.details.conditions.includes(text)?'checked':''}> ${text}</label>`).join('')}</div></fieldset><div class="field detail-notes"><label for="project-notes">Tell us about your ideas <span>(optional)</span></label><textarea id="project-notes" rows="3" maxlength="2000" placeholder="A new pool deck, pet-friendly turf, a lighting upgrade…">${esc(state.details.notes)}</textarea></div><div class="photo-upload"><label for="project-photos">+ Add a few yard photos <span>(optional)</span></label><input id="project-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple><small>Up to 4 JPG, PNG or WebP images, 8 MB each. Previewed locally only.</small><div id="photo-thumbs" class="photo-thumbs"></div><p id="upload-error" class="upload-error" role="status"></p></div>`;
 $('#city').addEventListener('input',e=>state.details.city=e.target.value);
 $('#access').addEventListener('change',e=>state.details.access=e.target.value);
 $('#project-notes').addEventListener('input',e=>state.details.notes=e.target.value);
 contents.querySelectorAll('[data-condition]').forEach(input=>input.addEventListener('change',()=>{state.details.conditions=[...contents.querySelectorAll('[data-condition]:checked')].map(i=>conditions[Number(i.dataset.condition)])}));
 $('#project-photos').addEventListener('change',e=>{
  let errors=[];
  for(const file of e.target.files){
   if(state.photos.length>=4){errors.push('The limit is 4 photos.');break}
   if(!['image/jpeg','image/png','image/webp'].includes(file.type)){errors.push(`${file.name}: use JPG, PNG or WebP.`);continue}
   if(file.size>8*1024*1024){errors.push(`${file.name}: must be smaller than 8 MB.`);continue}
   state.photos.push({name:file.name,url:URL.createObjectURL(file)});
  }
  renderPhotoThumbs();$('#upload-error').textContent=errors.join(' ');e.target.value='';
 });renderPhotoThumbs();
}
function renderPhotoThumbs(){const target=$('#photo-thumbs');if(!target)return;target.innerHTML=state.photos.map((photo,i)=>`<div class="photo-thumb"><img src="${esc(photo.url)}" alt="${esc(photo.name)}"><button type="button" data-remove-photo="${i}" aria-label="Remove photo ${i+1}">×</button></div>`).join('');target.querySelectorAll('[data-remove-photo]').forEach(button=>button.addEventListener('click',()=>{const [photo]=state.photos.splice(Number(button.dataset.removePhoto),1);URL.revokeObjectURL(photo.url);renderPhotoThumbs()}))}
function rowExplanation(row){
 if(row.approved)return `${number(row.quantity)} ${row.unit} · ${rateDescription(row)}`;
 if(row.kind==='custom')return 'Custom scope — excluded from the subtotal; requires a site review.';
 const extra=Math.max(0,row.quantity-row.rate.minimumQuantity);
 return `${number(row.quantity)} ${row.unit} · ${money(row.rate.minimumPrice)} minimum${extra>0?` + ${number(extra)} additional ${row.unit} × ${money(row.rate.additionalUnitPrice)}`:` (covers up to ${number(row.rate.minimumQuantity)} ${row.unit})`}`;
}
function detailLines(){const d=state.details;return [d.city?`Location: ${d.city}`:'',`Access: ${d.access}`,d.conditions.length?`Site conditions: ${d.conditions.join('; ')}`:'',d.notes?`Project notes: ${d.notes}`:''].filter(Boolean)}
function resultText(){const r=result();return ["SAL’S LANDSCAPE CONSTRUCTION",'PROJECT ESTIMATE — STARTING PRICES','Approximate estimate, not a binding quote.','',...r.rows.flatMap(row=>[`${row.name}: ${row.total===null?'SITE REVIEW REQUIRED':range(row.total,row.totalHigh)}`,rowExplanation(row),...(row.kind==='area'&&measurementFor(row.id).mode==='dimensions'?measurementFor(row.id).areas.map((a,i)=>`  Area ${i+1}: ${number(Number(a.length))} ft × ${number(Number(a.width))} ft = ${number(Number(a.length)*Number(a.width))} sq ft`):[])]),'',`ESTIMATED ${r.custom.length?'PRICED-SERVICE ':''}SUBTOTAL: ${r.priced.length?range(r.total,r.totalHigh):'SITE REVIEW REQUIRED'}`,'Confirmed services include materials, labor and standard preparation. Concrete edging is a sample rate. Taxes, demolition, access adjustments, drainage changes and custom work are not included. Final scope and pricing require Sal’s review.','',...detailLines(),state.photos.length?`${state.photos.length} photo(s) previewed locally. Attach photos separately if sending by email.`:'','',"Sal’s Landscape Construction",'Phone: (480) 501-9155','Email: salslandscape@outlook.com','Phoenix, AZ · ROC #336621'].filter(line=>line!==null).join('\n')}
function renderResult(){
 const r=result();
 contents.innerHTML=`<div class="result-head"><div><h3>HERE’S YOUR PROJECT, ADDED UP.</h3><p class="step-intro">A starting point for a conversation with Sal’s.</p></div><span class="result-icon" aria-hidden="true">✓</span></div><p class="result-notice"><strong>PRICING STATUS.</strong> Starting prices include materials, labor and standard preparation. Additional grading or demolition costs extra. Concrete edging remains a sample price; design requires review.</p><div class="result-lines">${r.rows.map(row=>`<div class="result-row"><div><strong>${row.name}</strong><small>${esc(rowExplanation(row))}</small></div><b>${row.total===null?'Site review':range(row.total,row.totalHigh)}</b></div>`).join('')}</div><div class="result-total"><span>ESTIMATED ${r.custom.length?'PRICED-SERVICE ':''}SUBTOTAL</span><strong>${r.priced.length?range(r.total,r.totalHigh):'Site review'}</strong></div>${r.custom.length?`<p class="result-exclusions"><strong>${r.custom.map(s=>s.name).join(' and ')} ${r.custom.length===1?'is':'are'} not priced above.</strong> ${r.priced.length?'This is only a subtotal of the measured services.':'The project needs an individual estimate.'}</p>`:''}<p class="result-exclusions">Confirmed services include materials, labor and standard preparation. Concrete edging is a sample rate. Taxes, demolition, access adjustments, drainage changes, material specifications and custom scope need review before a real quote.</p>${state.details.conditions.length?`<strong style="font-size:11px">FLAGGED FOR A SITE REVIEW</strong><ul class="review-list">${state.details.conditions.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:''}<div class="result-details">${detailLines().map(line=>`<p>${esc(line)}</p>`).join('')}${state.photos.length?`<p>${state.photos.length} photo${state.photos.length===1?'':'s'} added locally</p><div class="photo-thumbs">${state.photos.map(p=>`<div class="photo-thumb"><img src="${esc(p.url)}" alt="${esc(p.name)}"></div>`).join('')}</div>`:''}</div><div class="result-actions"><button id="download-plan" class="btn forest">DOWNLOAD PLAN ↓</button><button id="print-plan" class="btn outline">PRINT / SAVE PDF ↗</button><a id="email-plan" class="btn outline" href="mailto:salslandscape@outlook.com">EMAIL THIS PLAN ↗</a></div><p class="handoff-note">Email opens your email app with a draft; you choose whether to send it. Attach photos separately. Nothing is submitted automatically.</p><div class="result-bottom"><button class="back-btn" id="edit-measurements">← EDIT MEASUREMENTS</button><button class="reset-btn" id="start-new">Start a new estimate</button></div>`;
 $('#download-plan').addEventListener('click',()=>{const blob=new Blob([resultText()],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='Sals_Landscape_Example_Estimate.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
 $('#print-plan').addEventListener('click',()=>window.print());
 const body=resultText();const emailBody=body.length>5500?"Hello Sal’s,\n\nI created a project plan using the website example. I would like a real estimate.\n\n"+r.rows.map(row=>`${row.name}: ${row.kind==='custom'?'site review':number(row.quantity)+' '+row.unit}`).join('\n')+'\n\nI will attach the full downloaded plan and photos.\n\nStarting estimates require final scope confirmation.':body;
 $('#email-plan').href='mailto:salslandscape@outlook.com?subject='+encodeURIComponent('Project estimate request — website example')+'&body='+encodeURIComponent(emailBody);
 $('#edit-measurements').addEventListener('click',()=>goStep(1));
 $('#start-new').addEventListener('click',()=>{state.photos.forEach(p=>URL.revokeObjectURL(p.url));state.selected=[];state.measurements={};state.details=defaults();state.photos=[];state.maxStep=0;goStep(0)});
}
function renderSummary(){
 const r=result();
 $('#live-summary').innerHTML=r.rows.length?r.rows.map(row=>`<div class="live-row"><div>${row.name}<small>${row.kind==='custom'?'Needs a site review':row.quantity===null?'Measurements needed':`${number(row.quantity)} ${row.unit}`}</small></div><b>${row.kind==='custom'?'Review':row.total===null?'—':range(row.total,row.totalHigh)}</b></div>`).join(''):'<p class="summary-empty">Start with a little inspiration.<br>Your selected services will appear here.</p>';
 $('#live-total').textContent=r.priced.length?range(r.total,r.totalHigh):r.custom.length&&!r.incomplete.length?'Site review':'—';
 $('#live-note').textContent=r.incomplete.length?'More measurements needed. This subtotal is incomplete.':r.custom.length?'Custom work excluded. Concrete edging is a sample rate.':r.priced.length?'Starting prices; concrete edging is a sample. Extra grading/demolition not included.':'Choose your services to get started.';
}
function renderStep(){
 showError('');[renderSelection,renderMeasurements,renderDetails,renderResult][state.step]();renderSummary();
 $$('[data-step]').forEach(button=>{const i=Number(button.dataset.step);button.disabled=i>state.maxStep;button.classList.toggle('current',i===state.step);button.classList.toggle('done',i<state.step);if(i===state.step)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current')});
 $('#quote-navigation').hidden=state.step===3;$('#back-step').hidden=state.step===0;$('#step-caption').textContent=`Step ${state.step+1} of 4`;
 $('#next-step').innerHTML=['MEASURE MY PROJECT','ADD SITE DETAILS','SEE MY EXAMPLE ESTIMATE'][state.step]+' <span>→</span>';
}
function goStep(step,scroll=true){state.step=step;state.maxStep=Math.max(state.maxStep,step);renderStep();if(scroll){$('#quote-app').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});contents.focus({preventScroll:true})}}
function validate(measurementsRequired=state.step>=1){
 if(!state.selected.length){showError('Choose at least one service to build your estimate.');return false}
 if(measurementsRequired){const r=result();if(r.incomplete.length){showError('Add valid positive measurements for '+r.incomplete.map(s=>s.name).join(', ')+'. Plant and zone counts must be whole numbers. Keep each service at or below 1,000,000 units.');const first=contents.querySelector('input[type="number"]');first?.focus();return false}}
 return true;
}
$('#next-step').addEventListener('click',()=>{if(validate())goStep(Math.min(3,state.step+1))});
$('#back-step').addEventListener('click',()=>goStep(Math.max(0,state.step-1)));
$$('[data-step]').forEach(button=>button.addEventListener('click',()=>{const step=Number(button.dataset.step);if(step<=state.step||validate(step>1))goStep(step)}));
$$('[data-pick]').forEach(link=>link.addEventListener('click',()=>{const id=link.dataset.pick;if(!state.selected.includes(id))state.selected.push(id);measurementFor(id);state.step=0;state.maxStep=Math.min(state.maxStep,1);renderStep()}));
$('#try-example').addEventListener('click',()=>{state.selected=['turf','pavers'];state.measurements={turf:{mode:'dimensions',quantity:'',areas:[{length:'20',width:'20'}]},pavers:{mode:'dimensions',quantity:'',areas:[{length:'20',width:'10'}]}};state.maxStep=3;goStep(3)});
document.documentElement.classList.add('js');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let paused=reduced.matches;
function syncMotion(){document.body.classList.toggle('paused',paused);$('#pause-motion').textContent=paused?'▶':'Ⅱ';$('#pause-motion').setAttribute('aria-label',paused?'Resume animations':'Pause animations')}
$('#pause-motion').addEventListener('click',()=>{paused=!paused;syncMotion()});reduced.addEventListener('change',e=>{paused=e.matches;syncMotion()});syncMotion();
let slide=0;const slides=$$('.hero-photo');function nextSlide(){slides[slide].classList.remove('active');slide=(slide+1)%slides.length;slides[slide].classList.add('active');$('#slide-counter').textContent=`0${slide+1} / 03`}
$('#next-slide').addEventListener('click',nextSlide);setInterval(()=>{if(!paused&&!document.hidden&&!$('dialog[open]'))nextSlide()},7500);
const header=$('#header');function stickyHeader(){header.classList.toggle('stuck',window.scrollY>100)}window.addEventListener('scroll',stickyHeader,{passive:true});stickyHeader();
const nav=$('#nav'),menu=$('#menu-toggle');function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open menu')}
menu.addEventListener('click',()=>{const isOpen=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(isOpen));menu.setAttribute('aria-label',isOpen?'Close menu':'Open menu')});$$('nav a').forEach(a=>a.addEventListener('click',closeMenu));
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.1});$$('.reveal').forEach(el=>observer.observe(el));
const dialog=$('#photo-dialog');let photoFocus=null;
$$('[data-photo]').forEach(button=>button.addEventListener('click',()=>{photoFocus=button;$('#full-photo').src=button.dataset.photo;$('#full-photo').alt=button.querySelector('img').alt;$('#photo-caption').textContent=button.dataset.caption;dialog.showModal();document.body.classList.add('modal-open')}));
$('#close-photo').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');photoFocus?.focus()});dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()});
$('#year').textContent=new Date().getFullYear();renderStep();
