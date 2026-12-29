const DATA = {"traits":["MASOCHIST","VOYEUR","BUTT-SLUT","ROPE BUNNY","EXHIBITIONIST","SERVANT","LITTLE-SHIT","PET","SISSY","ABDL"],"icons":{"MASOCHIST":"🩹","VOYEUR":"👀","BUTT-SLUT":"🪶","ROPE BUNNY":"🪢","EXHIBITIONIST":"📸","SERVANT":"🔔","LITTLE-SHIT":"💩","PET":"🐾","SISSY":"🎀","ABDL":"🍼"},"questions":[{"text":"Being spanked, flogged, or otherwise hit during a scene?","type":"yn","trait":"MASOCHIST","weight":4},{"text":"Receiving pain and seeing the marks it leaves afterward?","type":"yn","trait":"MASOCHIST","weight":4},{"text":"Being tied up — rope, cuffs, bondage tape, all of it?","type":"yn","trait":"ROPE BUNNY","weight":4},{"text":"Wearing restraints or rope under your regular clothes (a little secret)?","type":"yn","trait":"ROPE BUNNY","weight":4},{"text":"Being completely immobilized and totally helpless?","type":"yn","trait":"ROPE BUNNY","weight":4},{"text":"Serving someone — attending to their every need, treating them like royalty?","type":"yn","trait":"SERVANT","weight":4},{"text":"Formal service: specific positions, rituals, addressing someone as a superior?","type":"yn","trait":"SERVANT","weight":4},{"text":"Domestic tasks for a partner — cooking, cleaning, being genuinely useful?","type":"yn","trait":"SERVANT","weight":4},{"text":"Being kept, cared for, and treated like a beloved pet?","type":"yn","trait":"PET","weight":4},{"text":"Playing or acting like a specific animal (puppy, kitten, pony...)?","type":"yn","trait":"PET","weight":4},{"text":"Wearing a collar and leash?","type":"yn","trait":"PET","weight":4},{"text":"People watching you naked or having sex?","type":"yn","trait":"EXHIBITIONIST","weight":5},{"text":"Sharing clips or photos of yourself (anon or not)?","type":"yn","trait":"EXHIBITIONIST","weight":5},{"text":"Watching others naked or having sex?","type":"yn","trait":"VOYEUR","weight":5},{"text":"Watching people masturbate on video?","type":"yn","trait":"VOYEUR","weight":5},{"text":"Being verbally degraded or humiliated during a scene?","type":"yn","trait":"LITTLE-SHIT","weight":4},{"text":"Being treated with little respect — used, teased, put in your place?","type":"yn","trait":"LITTLE-SHIT","weight":4},{"text":"Being forced into submission rather than choosing it?","type":"yn","trait":"MASOCHIST","weight":4},{"text":"A nurturing, parental dynamic where someone takes care of you?","type":"yn","trait":"ABDL","weight":4},{"text":"Dressing or acting younger — coloring books, stuffed animals, that vibe?","type":"yn","trait":"ABDL","weight":4},{"text":"Being dressed up in feminine clothes by a partner?","type":"yn","trait":"SISSY","weight":5},{"text":"Ass play — fingering, rimming, toys, prostate massage?","type":"yn","trait":"BUTT-SLUT","weight":5},{"text":"Being penetrated by a partner — strap-on, pegging, the works?","type":"yn","trait":"BUTT-SLUT","weight":5},{"text":"Feet","type":"hot","fetish":"Feet"},{"text":"Latex / Rubber","type":"hot","fetish":"Latex"},{"text":"Watersports (golden showers, etc.)","type":"hot","fetish":"Watersports"},{"text":"Food play","type":"hot","fetish":"Food"},{"text":"Smoking (as a fetish — ashtrays, watching, etc.)","type":"hot","fetish":"Smoking"},{"text":"Forced-Bi (being made to be intimate with the same sex)","type":"hot","fetish":"Forced-Bi"}],"submissiveTraits":["MASOCHIST","ROPE BUNNY","SERVANT","PET","LITTLE-SHIT","BUTT-SLUT","SISSY","ABDL"]};

const ORIGIN = 'https://quiz.taillors.com';
const CONSENT = 'charlotte-only-gmail-pilot-2026-12-28';
const AUTO_CONSENT = 'charlotte-only-gmail-pilot-2026-12-29-auto';
const LIMITS = {day:25, ip:5, email:3};
const TTL = 15 * 60 * 1000;
const json = (value,status=200) => new Response(JSON.stringify(value), {status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const denied = (status=400) => json({ok:false},status);
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function digest(secret,text){
  const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return hex(await crypto.subtle.sign('HMAC',key,enc.encode(text)));
}
function eq(a,b){ if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;}
function email(s){ return typeof s==='string' && s.length<255 && /^[A-Za-z0-9.!#$%&'*+/=?^_{}|~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(s.trim()) ? s.trim().toLowerCase() : ''; }
function field(s,max,required=false){ if(typeof s!=='string')return null;const t=s.trim();if(t.length>max||/[\u0000-\u001f\u007f]/.test(t)||(required&&!t))return null;return t;}
function consent(c,version=CONSENT){return c?.adult===true&&c?.consent===true&&c?.consentVersion===version;}
function contact(v,version=CONSENT){if(!consent(v,version))return null;const name=field(v.name,60,true), mail=email(v.email), phone=field(v.phone,30);return name&&mail&&phone!==null?{name,email:mail,phone,adult:true,consent:true,consentVersion:version}:null;}
function validatedAnswers(v){if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).length!==DATA.questions.length)return null;const a=[];for(let i=0;i<DATA.questions.length;i++){const answer=v[i];const list=DATA.questions[i].type==='yn'?['yes','maybe','no']:['hot','maybe','not'];if(!list.includes(answer))return null;a.push(answer);}return a;}
function calculate(a){const t=Object.fromEntries(DATA.traits.map(x=>[x,0])),m={...t},g={YES:[],MAYBE:[],NO:[]};
  DATA.questions.forEach((q,i)=>{if(q.type==='yn'){m[q.trait]+=q.weight;t[q.trait]+=a[i]==='yes'?q.weight:a[i]==='maybe'?q.weight/2:0;}else g[a[i]==='hot'?'YES':a[i]==='maybe'?'MAYBE':'NO'].push(q.fetish);});
  const pct=Object.fromEntries(DATA.traits.map(x=>[x,m[x]?Math.min(100,Math.round(t[x]/m[x]*100)):0])),sub=Math.round(DATA.submissiveTraits.reduce((acc,x)=>acc+pct[x],0)/DATA.submissiveTraits.length);
  return {pct,sub,g,ordered:[...DATA.traits].sort((x,y)=>pct[y]-pct[x])};
}
function esc(value){return String(value).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));}
function chart(r,c,date,owner){
  const font='font-family:Courier New,Courier,monospace;';
  let left=''; for(const [group,values] of Object.entries(r.g)) if(values.length){left+='<div style="margin:0 0 24px"><div style="font:12px Courier New,monospace;letter-spacing:2px;color:#777;margin:0 0 10px">'+esc(group)+'</div>'+values.map(x=>'<div style="font-size:15px;line-height:1.65;color:#555;word-break:break-word">'+esc(x)+'</div>').join('')+'</div>';}
  const rows=r.ordered.map((t,i)=>{const p=r.pct[t],nope=p<10,color=p>=70?'#222222':p>=40?'#555555':'#999999';const bar=nope?'':'<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:7px;background:#eeeeee;border-collapse:collapse"><tr><td width="'+p+'%" height="4" bgcolor="'+color+'" style="font-size:0;line-height:0">&nbsp;</td><td height="4" style="font-size:0;line-height:0">&nbsp;</td></tr></table>';return '<tr><td width="24" style="padding:12px 5px 12px 10px;font-size:21px;border-bottom:1px solid #bfbfbf;background:'+(i===0?'#f3f3f3':'#ffffff')+'">'+esc(DATA.icons[t])+'</td><td style="padding:12px 2px 12px 5px;border-bottom:1px solid #bfbfbf;background:'+(i===0?'#f3f3f3':'#ffffff')+';font-size:12px;letter-spacing:1px;color:#444444">'+esc(t)+bar+'</td><td width="72" align="right" style="padding:12px 8px;border-bottom:1px solid #bfbfbf;font-size:'+(nope?'18':'27')+'px;font-weight:bold;color:'+(nope?'#bbbbbb':color)+';background:'+(i===0?'#f3f3f3':'#ffffff')+'">'+(nope?'<em>nope</em>':p+'%')+'</td></tr>';}).join('');
  const personal=owner?'<div style="padding:18px 0;border-top:1px solid #dddddd;margin-top:18px;font:13px/1.6 Arial,sans-serif"><strong>Private contact information (consented)</strong><br>Name: '+esc(c.name)+'<br>Email: '+esc(c.email)+(c.phone?'<br>Phone: '+esc(c.phone):'')+'</div>':'';
  return '<!doctype html><html><body style="margin:0;padding:20px 8px;background:#f8f7f5"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:630px;background:#ffffff;color:#222222;'+font+'"><tr><td style="padding:24px 12px"><div style="color:#777;font-size:11px;letter-spacing:2px">THE TAILLOR GROUP · KINK CHART</div><div style="text-align:right;margin:23px 0 26px"><strong style="font-size:39px;color:#222">'+r.sub+'%</strong> <span style="font-size:14px;letter-spacing:3px;color:#999">SUBMISSIVE</span></div><table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #999;border-collapse:collapse;'+font+'"><tr><td width="31%" valign="top" style="padding:16px 9px;border-right:1px solid #999">'+left+'</td><td width="69%" valign="top"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;'+font+'">'+rows+'</table></td></tr></table><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:15px;color:#777;font-size:12px;letter-spacing:2px"><tr><td>'+esc(date)+'</td><td align="right">'+esc(c.name.toUpperCase())+'</td></tr></table>'+personal+'<p style="font:12px/1.5 Arial,sans-serif;color:#666;margin:20px 0 0">Private and intended only for the recipient. Percentages reflect self-reported interests, not a diagnosis or consent to any activity. '+(owner?'The participant explicitly consented to share this chart and contact details with Charlotte Taillor in her personal inbox; do not forward or use for marketing.':'You opted to receive this chart and share a copy privately with Charlotte Taillor.')+'</p></td></tr></table></td></tr></table></body></html>';
}
function textChart(r,c,date,owner){return 'KINK CHART\n'+r.sub+'% SUBMISSIVE\n'+r.ordered.map(t=>t+': '+(r.pct[t]<10?'nope':r.pct[t]+'%')).join('\n')+'\n\n'+Object.entries(r.g).map(([k,v])=>k+': '+v.join(', ')).join('\n')+'\n'+date+'\n'+c.name+(owner?'\nEmail: '+c.email+(c.phone?'\nPhone: '+c.phone:'')+'\nConsent: Charlotte-only private delivery, '+c.consentVersion:'')+'\nPrivate self-reflection; not a diagnosis or consent to any activity.';}
async function send(env,path,payload,key){
  const messages=(Array.isArray(payload)?payload:[payload]).map(({to,subject,html,text})=>({to,subject,html:html||'',text}));
  const data=JSON.stringify({key,messages,issued:Date.now()});
  try{const sig=await digest(env.GMAIL_BRIDGE_SECRET,data);const result=await fetch(env.GMAIL_BRIDGE_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data,sig}),redirect:'follow'});if(!result.ok)return null;const parsed=await result.json();if(!parsed.ok||!Array.isArray(parsed.ids)||parsed.ids.length!==messages.length)return null;return path==='/emails'?{id:parsed.ids[0]}:{data:parsed.ids.map(id=>({id}))};}catch{return null;}
}
function randomCode(){const a=new Uint32Array(1);do{crypto.getRandomValues(a);}while(a[0]>=4294000000);return String(a[0]%1000000).padStart(6,'0');}
function fixedDate(){return new Date().toLocaleDateString('en-US',{timeZone:'America/New_York',month:'2-digit',day:'2-digit',year:'numeric'});}
export default {async fetch(req,env){
  const origin=req.headers.get('Origin');if(origin!==ORIGIN)return denied(403);
  const cors={'Access-Control-Allow-Origin':ORIGIN,'Vary':'Origin','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600','Cache-Control':'no-store'};
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  if(req.method!=='POST'||!req.headers.get('Content-Type')?.startsWith('application/json'))return new Response(JSON.stringify({ok:false}),{status:405,headers:{...cors,'Content-Type':'application/json'}});
  if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(env.GMAIL_BRIDGE_URL||'')||!env.GMAIL_BRIDGE_SECRET||env.GMAIL_BRIDGE_SECRET.length<32||!email(env.OWNER_EMAIL)||!env.HMAC_SECRET||env.HMAC_SECRET.length<32||!env.PILOT_INVITE_CODE||env.PILOT_INVITE_CODE.length<16)return new Response(JSON.stringify({ok:false}),{status:503,headers:{...cors,'Content-Type':'application/json'}});
  const ip=req.headers.get('CF-Connecting-IP');if(!ip)return denied(403);let body;try{body=await req.text();if(body.length>12000)return denied(413);JSON.parse(body);}catch{return denied();}
  const client=await digest(env.HMAC_SECRET,'client:'+ip);
  const stub=env.QUIZ_RATE_LIMITER.get(env.QUIZ_RATE_LIMITER.idFromName('quiz-mail-v1'));
  let response;try{response=await stub.fetch('https://private.internal/quiz',{method:'POST',headers:{'Content-Type':'application/json','X-Client-Hash':client},body});}catch{response=denied(503);}
  return new Response(response.body,{status:response.status,headers:{...cors,'Content-Type':'application/json','X-Content-Type-Options':'nosniff'}});
}};
export class QuizRateLimiter {
  constructor(state,env){this.state=state;this.env=env;}
  async fetch(req){const env=this.env,store=this.state.storage,client=req.headers.get('X-Client-Hash');if(!client||! /^[0-9a-f]{64}$/.test(client))return denied(403);let b;try{b=await req.json();}catch{return denied();}
    const now=Date.now();
    if(b.action==='auto-deliver'){
      const c=contact(b.contact,AUTO_CONSENT),a=validatedAnswers(b.answers),id=field(b.submissionId,64,true);
      if(!c||!a||!id||! /^[0-9a-f-]{36}$/.test(id))return denied();
      if(!eq(b.inviteCode,env.PILOT_INVITE_CODE))return denied(403);
      if(env.PUBLIC_DELIVERY!=='enabled'&&c.email!==email(env.OWNER_EMAIL))return denied(403);
      const eh=await digest(env.HMAC_SECRET,'email:'+c.email),payloadHash=await digest(env.HMAC_SECRET,JSON.stringify([c,a])),key='submission:'+id,period=new Date(now).toISOString().slice(0,10);
      const keys=['rate:global:'+period,'rate:ip:'+client+':'+period,'rate:email:'+eh+':'+period];
      const decision=await store.transaction(async tx=>{
        const prior=await tx.get(key);
        if(prior){if(prior.expires<now||prior.client!==client||!eq(prior.payloadHash,payloadHash))return {denied:true};return prior;}
        const counts=await Promise.all(keys.map(k=>tx.get(k)));
        if((counts[0]?.count||0)>=LIMITS.day||(counts[1]?.count||0)>=LIMITS.ip||(counts[2]?.count||0)>=LIMITS.email)return {limited:true};
        for(let i=0;i<keys.length;i++)await tx.put(keys[i],{count:(counts[i]?.count||0)+1,expires:now+86400000*2});
        const record={client,payloadHash,date:fixedDate(),sent:false,expires:now+86400000*2};await tx.put(key,record);return record;
      });
      if(decision.denied)return denied(400);if(decision.limited)return denied(429);if(decision.sent)return json({ok:true});
      if(!(await store.getAlarm()))await store.setAlarm(now+3600000);
      const scores=calculate(a),owner=email(env.OWNER_EMAIL),out=[
        {to:[c.email],subject:'Your Taillors Kink Chart',html:chart(scores,c,decision.date,false),text:textChart(scores,c,decision.date,false)},
        {to:[owner],subject:'New private Kink Chart submission',html:chart(scores,c,decision.date,true),text:textChart(scores,c,decision.date,true)}
      ];
      const result=await send(env,'/emails/batch',out,'kink-chart-results/'+id);
      if(!result||!Array.isArray(result.data)||result.data.length!==2||!result.data.every(v=>v.id))return denied(503);
      await store.transaction(async tx=>{const current=await tx.get(key);if(current&&eq(current.payloadHash,payloadHash)){current.sent=true;await tx.put(key,current);}});
      return json({ok:true});
    }
    if(b.action==='challenge'){
      if(!consent(b))return denied();const addr=email(b.email);if(!addr)return denied();if(!eq(b.inviteCode,env.PILOT_INVITE_CODE))return denied(403);if(env.PUBLIC_DELIVERY!=='enabled'&&addr!==email(env.OWNER_EMAIL))return denied(403);
      const eh=await digest(env.HMAC_SECRET,'email:'+addr),id=crypto.randomUUID(),code=randomCode(),hash=await digest(env.HMAC_SECRET,id+'|'+addr+'|'+code),period=new Date(now).toISOString().slice(0,10);
      const keys=['rate:global:'+period,'rate:ip:'+client+':'+period,'rate:email:'+eh+':'+period];
      const allowed=await store.transaction(async tx=>{const counts=await Promise.all(keys.map(k=>tx.get(k)));if((counts[0]?.count||0)>=LIMITS.day||(counts[1]?.count||0)>=LIMITS.ip||(counts[2]?.count||0)>=LIMITS.email)return false;for(let i=0;i<keys.length;i++)await tx.put(keys[i],{count:(counts[i]?.count||0)+1,expires:now+86400000*2});await tx.put('challenge:'+id,{codeHash:hash,emailHash:eh,client,attempts:0,expires:now+TTL,date:fixedDate(),sent:false});return true;});
      if(!allowed)return denied(429);if(!(await store.getAlarm()))await store.setAlarm(now+3600000);
      const result=await send(env,'/emails',{to:[addr],subject:'Your Kink Chart verification code',text:'Your six-digit code is '+code+'. It expires in 15 minutes. If you did not request it, ignore this message.'},'kink-chart-code/'+id);
      if(!result?.id){await store.delete('challenge:'+id);return denied(503);}
      return json({ok:true,challengeId:id});
    }
    if(b.action==='deliver'){
      const c=contact(b.contact),a=validatedAnswers(b.answers),id=field(b.challengeId,64,true),code=field(b.code,6,true);
      if(c&&env.PUBLIC_DELIVERY!=='enabled'&&c.email!==email(env.OWNER_EMAIL))return denied(403);
      if(!c||!a||!id||! /^[0-9a-f-]{36}$/.test(id)||!code||! /^\d{6}$/.test(code))return denied();
      const eh=await digest(env.HMAC_SECRET,'email:'+c.email),hash=await digest(env.HMAC_SECRET,id+'|'+c.email+'|'+code),payloadHash=await digest(env.HMAC_SECRET,JSON.stringify([c,a])),key='challenge:'+id;
      const decision=await store.transaction(async tx=>{const m=await tx.get(key);if(!m||m.expires<now||m.client!==client||!eq(eh,m.emailHash)||m.attempts>=5)return null;
        if(!eq(hash,m.codeHash)){m.attempts++;await tx.put(key,m);return null;}if(m.payloadHash&&!eq(m.payloadHash,payloadHash))return null;if(m.sent)return {sent:true,date:m.date};m.payloadHash=payloadHash;await tx.put(key,m);return {sent:false,date:m.date};});
      if(!decision)return denied(400);if(decision.sent)return json({ok:true});
      const scores=calculate(a),owner=email(env.OWNER_EMAIL),out=[
        {to:[c.email],subject:'Your Taillors Kink Chart',html:chart(scores,c,decision.date,false),text:textChart(scores,c,decision.date,false)},
        {to:[owner],subject:'New private Kink Chart submission',html:chart(scores,c,decision.date,true),text:textChart(scores,c,decision.date,true)}
      ];
      const result=await send(env,'/emails/batch',out,'kink-chart-results/'+id);
      if(!result||!Array.isArray(result.data)||result.data.length!==2||!result.data.every(v=>v.id))return denied(503);
      await store.transaction(async tx=>{const current=await tx.get(key);if(current&&eq(current.payloadHash,payloadHash)){current.sent=true;await tx.put(key,current);}});
      return json({ok:true});
    }
    return denied();
  }
  async alarm(){const store=this.state.storage,now=Date.now();const all=await store.list({limit:500});for(const [key,value] of all){if(value?.expires<now)await store.delete(key);}if(all.size>0)await store.setAlarm(now+3600000);}
}
