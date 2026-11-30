/* Feronya Hotel - booking request form (step 2 of the "Book now" panel).
   Step 1 is the date calendar that lives inline on every page (#bkPanel).
   When the guest presses Search there, the page calls FeronyaBooking.show(checkIn, checkOut)
   and this module swaps the calendar for the request form.

   ===== SENDING CONFIG =====
   BOOKING_ENDPOINT: a form service URL (e.g. 'https://formspree.io/f/xxxxxxx').
   When set, the form POSTs JSON there and the service e-mails it to the hotel.
   When empty, the guest's own e-mail app opens with the request already written,
   addressed to HOTEL_EMAIL, and the guest presses Send. */
(()=>{
const HOTEL_EMAIL='feronya@feronya.com';
const BOOKING_ENDPOINT='';
const ROOM_TYPES=['Standard Double','Standard Twin','Junior Suite','Family Room'];
const MAX_ROOMS=5,MAX_ADULTS=10,MAX_CHILDREN=6,MAX_CHILD_AGE=17;
// ===== END SENDING CONFIG =====

const panel=document.getElementById('bkPanel');
if(!panel)return;
const calBody=panel.querySelector('.bk-body'),calFoot=panel.querySelector('.bk-foot'),title=document.getElementById('bkTitle');
const search=document.getElementById('bkSearch');

const css=`
.bq-form{display:flex;flex-direction:column;min-height:0;flex:1}
.bq-form[hidden],.bq-done[hidden]{display:none}
#bkPanel.bk-panel{max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px)}
#bkPanel .bk-head{flex:none}
.bq-body{padding:16px 24px 8px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#A9B4AD transparent;display:flex;flex-direction:column;gap:12px;flex:1 1 auto;min-height:0}
.bq-form .cf-foot{flex:none;background:#F5F2EA;box-shadow:0 -6px 14px rgba(35,55,46,.06)}
@media(max-height:640px){#bkPanel .bk-head{padding:12px 20px}.bq-body{gap:9px;padding-top:12px}.bq-form .cf-foot{padding:10px 24px 12px}.bq-form .cf-send{padding:13px}.bq-form .cf-field input,.bq-form .cf-field select{padding:9px 12px}}
.bq-dates{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#ECEFE8;border-radius:8px;padding:12px 14px}
.bq-dates dl{margin:0;display:grid;grid-template-columns:auto auto;column-gap:22px;row-gap:2px}
.bq-dates dt{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#5F6B62;grid-row:1}
.bq-dates dd{margin:0;font-size:16px;color:#1C2B24;grid-row:2}
.bq-nights{font-size:13px;color:#5F6B62;margin-top:4px}
.bq-change{background:none;border:0;padding:4px 0;font:13px 'Fjalla One',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#7A5C2E;text-decoration:underline;cursor:pointer;flex:none}
.bq-three{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.bq-ages{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.bq-ages[hidden]{display:none}
.bq-hint{margin:-4px 0 0;font-size:12px;color:#5F6B62;letter-spacing:.02em}
.bq-sec{margin:4px 0 -4px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#23372E;border-top:1px solid #E6EBE3;padding-top:12px}
.bq-form .cf-field select{appearance:none;-webkit-appearance:none;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%2323372E' stroke-width='1.6'/%3E%3C/svg%3E") no-repeat right 12px center;padding-right:32px}
.bq-consent a{color:#23372E;text-decoration:underline}
.bq-done{padding:40px 28px 44px;text-align:center;overflow:auto}
.bq-done p{margin:0;font-size:15px;color:#5F6B62;letter-spacing:.02em;line-height:1.5}
.bq-done .bq-done-t{margin:0 0 10px;font-size:28px;letter-spacing:.06em;text-transform:uppercase;color:#23372E}
.bq-done a{text-decoration:underline}
.bq-change:focus-visible{outline:3px solid #7A5C2E;outline-offset:2px}
@media(max-width:600px){#bkPanel.bk-panel{max-height:92vh;max-height:92dvh}.bq-body{padding:14px 16px 6px}.bq-form .cf-foot{padding:12px 16px 18px}.bq-three{gap:8px}.bq-dates dl{column-gap:16px}}
@media(max-width:360px){.bq-form .cf-two{grid-template-columns:1fr}.bq-ages{grid-template-columns:repeat(2,1fr)}}
`;
const st=document.createElement('style');st.id='booking-request-css';st.textContent=css;document.head.appendChild(st);

const opts=(from,to,sel)=>{let s='';for(let i=from;i<=to;i++)s+='<option value="'+i+'"'+(i===sel?' selected':'')+'>'+i+'</option>';return s};
// ISO 3166-1 alpha-2 codes; names come from the browser's Intl.DisplayNames.
const CODES='AF AX AL DZ AS AD AO AI AQ AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BQ BA BW BR IO VG BN BG BF BI KH CM CA CV KY CF TD CL CN CX CC CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI XK KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU NF KP MK MP NO OM PK PW PS PA PG PY PE PH PN PL PT PR QA RE RO RU RW WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA GS KR SS ES LK BL SH KN LC MF PM VC SD SR SJ SE CH SY TW TJ TZ TH TL TG TK TO TT TN TR TM TC TV UG UA AE GB US UY UM VI UZ VU VA VE VN WF EH YE ZM ZW'.split(' ');
let names;try{const dn=new Intl.DisplayNames(['en'],{type:'region'});names=CODES.map(c=>({c,n:dn.of(c)||c}))}catch(_){names=CODES.map(c=>({c,n:c}))}
names.sort((a,b)=>a.n.localeCompare(b.n,'en'));
const countryOpts='<option value="" selected disabled>Select…</option>'+names.map(x=>'<option value="'+x.n.replace(/"/g,'&quot;')+'">'+x.n+'</option>').join('');

const form=document.createElement('form');form.className='bq-form';form.id='bqForm';form.noValidate=true;form.hidden=true;
form.innerHTML=`
<div class="bq-body">
<div class="bq-dates"><div><dl><dt>Check-in</dt><dd id="bqIn"></dd><dt>Check-out</dt><dd id="bqOut"></dd></dl><div class="bq-nights" id="bqNights"></div></div>
<button class="bq-change" id="bqChange" type="button">Change dates</button></div>
<label class="cf-field"><span>Room type *</span><select name="roomType" required><option value="" selected disabled>Select…</option>${ROOM_TYPES.map(r=>'<option>'+r+'</option>').join('')}</select></label>
<div class="bq-three">
<label class="cf-field"><span>Rooms *</span><select name="rooms">${opts(1,MAX_ROOMS,1)}</select></label>
<label class="cf-field"><span>Adults *</span><select name="adults">${opts(1,MAX_ADULTS,2)}</select></label>
<label class="cf-field"><span>Children</span><select name="children">${opts(0,MAX_CHILDREN,0)}</select></label>
</div>
<div class="bq-ages" id="bqAges" hidden></div>
<p class="bq-sec">Guest details</p>
<div class="cf-two">
<label class="cf-field"><span>Name *</span><input name="firstName" type="text" autocomplete="given-name" required></label>
<label class="cf-field"><span>Surname *</span><input name="lastName" type="text" autocomplete="family-name" required></label>
</div>
<label class="cf-field"><span>E-mail *</span><input name="email" type="email" autocomplete="email" required></label>
<p class="bq-hint">We will send your booking confirmation to this address.</p>
<div class="cf-two">
<label class="cf-field"><span>Phone *</span><input name="phone" type="tel" autocomplete="tel" placeholder="+90" required></label>
<label class="cf-field"><span>Country / region *</span><select name="country" autocomplete="country-name" required>${countryOpts}</select></label>
</div>
<label class="cf-consent bq-consent"><input type="checkbox" name="consent" required><span>I have read the <a href="kvkk.html" target="_blank" rel="noopener">KVKK Disclosure Text</a> and agree that Feronya Hotel may process my personal data to handle this booking request. *</span></label>
<p class="cf-error" id="bqError" role="alert" hidden></p>
</div>
<div class="cf-foot"><button class="cf-send" id="bqSend" type="submit">Send booking request</button></div>`;
const done=document.createElement('div');done.className='bq-done';done.id='bqDone';done.hidden=true;done.setAttribute('role','status');
done.innerHTML='<p class="bq-done-t" id="bqDoneT">Thank you</p><p id="bqDoneMsg"></p>';
panel.appendChild(form);panel.appendChild(done);

const $=id=>document.getElementById(id),err=$('bqError'),ages=$('bqAges'),f=form;
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pretty=d=>d.getDate()+' '+months[d.getMonth()]+' '+d.getFullYear();
let dIn=null,dOut=null;

function renderAges(){
  const n=+f.children.value,prev=[...ages.querySelectorAll('select')].map(s=>s.value);
  ages.innerHTML='';
  for(let i=0;i<n;i++){const l=document.createElement('label');l.className='cf-field';
    l.innerHTML='<span>Child '+(i+1)+' age *</span><select name="childAge'+i+'" required><option value="" selected disabled>Age</option>'+opts(0,MAX_CHILD_AGE,-1)+'</select>';
    if(prev[i])l.querySelector('select').value=prev[i];ages.appendChild(l)}
  ages.hidden=n===0;
}
f.children.addEventListener('change',renderAges);

function view(step){ // 'cal' | 'form' | 'done'
  calBody.hidden=calFoot.hidden=step!=='cal';
  form.hidden=step!=='form';done.hidden=step!=='done';
  title.textContent=step==='cal'?'Booking':step==='form'?'Booking request':'Booking';
}
function show(ci,co){
  if(!ci||!co)return;dIn=ci;dOut=co;
  const n=Math.round((co-ci)/864e5);
  $('bqIn').textContent=pretty(ci);$('bqOut').textContent=pretty(co);$('bqNights').textContent=n+' night'+(n>1?'s':'');
  err.hidden=true;view('form');form.querySelector('.bq-body').scrollTop=0;
  setTimeout(()=>f.roomType.focus(),60);
}
$('bqChange').addEventListener('click',()=>{view('cal');setTimeout(()=>{const b=search&&!search.disabled?search:$('bkClose');b&&b.focus()},30)});
// Wheel over the dark backdrop or the panel header scrolls the form instead of doing nothing.
const fbody=form.querySelector('.bq-body'),backdrop=document.getElementById('bkBackdrop');
const fwd=e=>{if(form.hidden||fbody.contains(e.target))return;e.preventDefault();fbody.scrollTop+=e.deltaMode===1?e.deltaY*16:e.deltaY};
[backdrop,panel.querySelector('.bk-head'),form.querySelector('.cf-foot')].forEach(el=>el&&el.addEventListener('wheel',fwd,{passive:false}));
// Back to the calendar whenever the panel is closed.
// Anything not sent is discarded: closing the panel, leaving the page or coming back
// via the browser's Back button (bfcache) clears the form; the page's own close() clears the dates.
function resetForm(){f.reset();renderAges();err.hidden=true;f.querySelectorAll('.bad').forEach(x=>x.classList.remove('bad'));dIn=dOut=null;view('cal')}
// Reset both when the panel closes and when it opens again, so a reopened panel never shows old data.
new MutationObserver(()=>resetForm()).observe(panel,{attributes:true,attributeFilter:['hidden']});
// Also reset directly on every close action (X, backdrop, Esc), not only via the observer.
$('bkClose').addEventListener('click',resetForm);
document.getElementById('bkBackdrop').addEventListener('click',resetForm);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)resetForm()},true);
function leave(){resetForm();if(!panel.hidden)$('bkClose').click()}
window.addEventListener('pagehide',leave);
window.addEventListener('pageshow',e=>{if(e.persisted)leave()});

function fail(msg,el){err.textContent=msg;err.hidden=false;
  if(el){el.classList.add('bad');el.focus();const off=()=>el.classList.remove('bad');el.addEventListener('input',off,{once:true});el.addEventListener('change',off,{once:true})}
  else err.scrollIntoView({block:'nearest'})}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

f.addEventListener('submit',async e=>{e.preventDefault();err.hidden=true;
  const v=n=>(f[n].value||'').trim();
  if(!v('roomType'))return fail('Please choose a room type.',f.roomType);
  const childAges=[];for(const s of ages.querySelectorAll('select')){if(s.value==='')return fail('Please enter the age of each child.',s);childAges.push(+s.value)}
  if(!v('firstName'))return fail('Please enter your name.',f.firstName);
  if(!v('lastName'))return fail('Please enter your surname.',f.lastName);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email')))return fail('Please enter a valid e-mail address.',f.email);
  if(v('phone').replace(/\D/g,'').length<7)return fail('Please enter a valid phone number.',f.phone);
  if(!v('country'))return fail('Please choose your country or region.',f.country);
  if(!f.consent.checked)return fail('Please confirm that you have read the KVKK Disclosure Text.',f.consent);
  const nights=Math.round((dOut-dIn)/864e5);
  const data={checkIn:iso(dIn),checkOut:iso(dOut),nights,roomType:v('roomType'),rooms:+v('rooms'),adults:+v('adults'),children:childAges.length,childAges,
    firstName:v('firstName'),lastName:v('lastName'),email:v('email'),phone:v('phone'),country:v('country'),kvkkConsent:true};
  const lines=['BOOKING REQUEST','',
    'Check-in: '+pretty(dIn)+' ('+data.checkIn+')','Check-out: '+pretty(dOut)+' ('+data.checkOut+')','Nights: '+nights,
    'Room type: '+data.roomType,'Rooms: '+data.rooms,'Adults: '+data.adults,
    'Children: '+data.children+(data.children?' (ages: '+childAges.join(', ')+')':''),'',
    'Name: '+data.firstName,'Surname: '+data.lastName,'E-mail: '+data.email,'Phone: '+data.phone,'Country / region: '+data.country,'',
    'KVKK disclosure text read and consent given: yes'];
  const subject='Booking request: '+data.checkIn+' to '+data.checkOut+' ('+data.firstName+' '+data.lastName+')';
  const send=$('bqSend');
  if(BOOKING_ENDPOINT){
    send.disabled=true;send.textContent='Sending…';
    try{const r=await fetch(BOOKING_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(Object.assign({_subject:subject,_replyto:data.email,message:lines.join('\n')},data,{childAges:childAges.join(', ')}))});if(!r.ok)throw 0}
    catch(_){send.disabled=false;send.textContent='Send booking request';return fail('Sending failed. Please try again or write to '+HOTEL_EMAIL+'.',null)}
    send.disabled=false;send.textContent='Send booking request';
    $('bqDoneT').textContent='Thank you';
    $('bqDoneMsg').innerHTML='Your booking request has been sent. We will check availability and send the confirmation to <strong>'+esc(data.email)+'</strong>.';
  }else{
    const href='mailto:'+HOTEL_EMAIL+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(lines.join('\n'));
    window.location.href=href;
    $('bqDoneT').textContent='Almost done';
    $('bqDoneMsg').innerHTML='Your e-mail app has opened with your booking request. Please press <strong>Send</strong> there to reach us. If nothing opened, <a href="'+esc(href)+'" data-direct>try again</a> or write to <a href="mailto:'+HOTEL_EMAIL+'" data-direct>'+HOTEL_EMAIL+'</a>.';
  }
  view('done');f.reset();renderAges();setTimeout(()=>$('bkClose').focus(),30);
});

window.FeronyaBooking={show};
})();
