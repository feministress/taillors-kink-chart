// Dedicated send-only endpoint for the Taillors Kink Chart pilot.
// Set BRIDGE_SECRET in Script Properties; never hardcode it.
// Uses only MailApp, not GmailApp; no mailbox, Drive, or contacts read access.
const MAX_AGE_MS=120000;
function hex_(a){return a.map(b=>((b+256)%256).toString(16).padStart(2,'0')).join('');}
function eq_(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0;}
function json_(v){return ContentService.createTextOutput(JSON.stringify(v)).setMimeType(ContentService.MimeType.JSON);}
function validEmail_(x){return typeof x==='string'&&x.length<255&&/^[A-Za-z0-9.!#$%&'*+/=?^_{}|~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(x);}
function validated_(p){if(!p||typeof p.key!=='string'||!/^kink-chart-(code|results)\/[0-9a-f-]{36}$/.test(p.key)||!Array.isArray(p.messages)||!Number.isFinite(p.issued)||Math.abs(Date.now()-p.issued)>MAX_AGE_MS)return false;
const code=p.key.startsWith('kink-chart-code/');if(p.messages.length!==(code?1:2))return false;
return p.messages.every((m,i)=>m&&Array.isArray(m.to)&&m.to.length===1&&validEmail_(m.to[0])&&m.subject===(code?'Your Kink Chart verification code':i===0?'Your Taillors Kink Chart':'New private Kink Chart submission')&&typeof m.text==='string'&&m.text.length<16000&&typeof m.html==='string'&&m.html.length<80000&&(!code||m.html==='')&&(code||i!==1||m.to[0].toLowerCase()==='charlottetaillor@gmail.com'));}
function authorizeMail(){return MailApp.getRemainingDailyQuota();}
function doPost(e){
const props=PropertiesService.getScriptProperties();const secret=props.getProperty('BRIDGE_SECRET');if(!secret||secret.length<32)return json_({ok:false});
let q,p;try{if(!e||!e.postData||e.postData.contents.length>180000)return json_({ok:false});q=JSON.parse(e.postData.contents);if(typeof q.data!=='string'||typeof q.sig!=='string')return json_({ok:false});const expected=hex_(Utilities.computeHmacSha256Signature(q.data,secret,Utilities.Charset.UTF_8));if(!eq_(q.sig,expected))return json_({ok:false});p=JSON.parse(q.data);if(!validated_(p))return json_({ok:false});}catch(_){return json_({ok:false});}
const lock=LockService.getScriptLock();if(!lock.tryLock(5000))return json_({ok:false});
try {
 const now=Date.now(),states=props.getProperties();
 // Only status hashes and timestamps; no contact info or quiz answers persisted.
 Object.keys(states).filter(k=>k.startsWith('delivery:')).forEach(k=>{try{const s=JSON.parse(states[k]);if(now-s.at>172800000)props.deleteProperty(k);}catch(_){}});
 const records=p.messages.map((m,i)=>{const id=hex_(Utilities.computeHmacSha256Signature(p.key+':'+i,secret,Utilities.Charset.UTF_8));const key='delivery:'+id;let state=null;try{state=JSON.parse(props.getProperty(key)||'null');}catch(_){}return {m,id,key,state};});
 const newCount=records.filter(x=>!x.state).length;
 // Reserve 25 of the consumer MailApp daily-recipient allowance.
 if(records.some(x=>x.state&&x.state.status!=='sent')||MailApp.getRemainingDailyQuota()<25+newCount)return json_({ok:false});
 for(const r of records){if(r.state&&r.state.status==='sent')continue;
 props.setProperty(r.key,JSON.stringify({at:now,status:'started'}));
 // Persist started BEFORE sending; an uncertain error is never blindly replayed.
 try{const args={to:r.m.to[0],subject:r.m.subject,body:r.m.text,name:'Charlotte Taillor | Kink Chart'};if(r.m.html)args.htmlBody=r.m.html;MailApp.sendEmail(args);props.setProperty(r.key,JSON.stringify({at:now,status:'sent'}));}catch(_){return json_({ok:false});}}
 return json_({ok:true,ids:records.map(r=>r.id)});
}finally{lock.releaseLock();}
}
function doGet(){return json_({ok:false});}
