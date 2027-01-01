/* The part every device shares: asking for permission, syncing last night by itself, loading older nights, and saying what went wrong.
   A device adds only its name, the numbers it measures and a script that prints them. See whoop/whoop.js for a whole one, and
   "Adding a sleep source" in docs/how-it-works.md for the format of a night.
   Load this file, then the device's own file, both before app.js. The page then needs the "desktop" capability and full access to the Mac.

   name   as in devices.js, such as 'Garmin'
   has    the numbers it sends for a finished night: s sleep, r morning score, z sleep score, h HRV, b heart rate at rest
   file   its script in ~/Library/Application Support/BaseLine, run as "file sync <days> <back>". It prints {"days":{"2026-12-23":{"s":7.4}}} or {"error":"…"}
   pin    the SHA-256 of that script
   part, pause, years   nights in one request, the wait between requests in ms, and how far back to go */
function Sync({Store,D,saveNights,changed},{name,has='srhb',file,pin,part=60,pause=7000,years=3}){
if(!/^[\w-]+\.py$/.test(file)||!/^[0-9a-f]{64}$/.test(pin)||!/^[\w &+.-]+$/.test(name))throw new Error('A device needs a plain name, a .py file and the fingerprint of that file');
/* The page runs only the exact script it was released with. Its text is read once, checked against this
   fingerprint, and that same text is run, so a file that was swapped or edited is refused.
   Changing the script means changing its pin in the same update. */
const command=(days,back=0)=>`C="$(/bin/cat "$HOME/Library/Application Support/BaseLine/${file}" 2>/dev/null)"; if [ -z "$C" ]; then echo '{"error":"The ${name} sync file isn’t on this Mac."}'; elif [ "$(printf '%s\n' "$C" | /usr/bin/shasum -a 256 | /usr/bin/cut -c1-64)" != "${pin}" ]; then echo '{"error":"The ${name} sync file on this Mac was changed, so it wasn’t run. Ask Claude to check it."}'; else /usr/bin/python3 -I -c "$C" sync ${Math.trunc(D.num(days,3,60)??60)} ${Math.trunc(D.num(back,0,1200)??0)}; fi`;
/* After a press on Sync now, older nights are read too, one part at a time with a pause between, to stay within the maker's limits.
   Each part is saved, and a part that fails is where the next press goes on. It ends after the given years, or once a year is
   covered and the last two parts were empty. */
const PART=Math.min(60,part),FAR=years*365;
/* Claude drops its permission question without a word over a full-screen app. */
const fullScreen=()=>typeof screen==='object'&&innerWidth>=screen.availWidth&&innerHeight>=screen.availHeight;
const AGAIN='BaseLine was updated, so syncing needs your permission again. Press Sync now, then Allow. If you didn’t update it, don’t allow it.';
/* left: what the device sent that doesn't fit the format, in words. Null until something was read. */
const state={busy:0,bad:0,t:'',left:null};let waits=0;
const say=(t,bad=0,busy=0)=>{Object.assign(state,{t,bad,busy});changed()};
/* ask: the person pressed Sync now. Otherwise it runs quietly, and only until last night's numbers are in. */
async function sync(desk,ask){
 if(!desk?.childProcess||state.busy)return;const raw=Store.raw(),ready=Store.phase==='ready',now=D.todayAt(Date.now());
 if(!ask&&(!ready||D.nightIn(raw,now,has)||Date.now()-(D.num(raw.config.get('nights')?.at)||0)<18e5))return;
 try{let st=await desk.permissions.state('full-access');
  /* Claude may still be starting up. Wait quietly instead of asking for permission. */
  if(!ask&&st==='unavailable'){if(waits++<8)setTimeout(()=>sync(desk,false),15000);return}
  if(!ask&&st!=='granted')return say(st==='denied'?'Syncing is off because access wasn’t allowed. Press Sync now to change that.':AGAIN,1);
  if(!ready)throw {m:'BaseLine is still loading. Try again in a moment.'};
  if(st==='denied'){await desk.permissions.manage?.();st=await desk.permissions.state('full-access');if(st!=='granted')throw {m:'Syncing stays off until you allow full access.'}}
  say('',0,1);const left=new Set();
  const read=async(days,back)=>{const run=()=>desk.childProcess.exec(command(days,back),{timeout:90000});
   /* Claude can’t show its permission question while this window is hidden. After a press, bring the window up and try once more. */
   const r=await run().catch(async e=>{if(!String(e?.message||'').startsWith('ENOTSUP'))throw e;if(!ask)throw {m:AGAIN};await desk.window?.show?.().catch(()=>{});return run()});let j;
   try{if(r.truncated)throw 0;j=JSON.parse(r.stdout)}catch{throw {m:'The sync didn’t finish. Press Sync now to try again.'}}
   if(j?.error)throw {m:String(j.error).slice(0,200)};if(!j?.days||typeof j.days!=='object')throw {m:'The sync didn’t finish. Press Sync now to try again.'};
   for(const x of D.nightFaults?.(j.days,now)||[])left.add(x);state.left=[...left];return j.days};
  let n=saveNights(await read(D.syncDays(raw,Date.now()),0)),old=0,none=0,to='',back;
  while(ask&&(back=D.olderBack(Store.raw(),now))!=null){
   say(`Loading older nights${to?`, back to ${D.short(to)} so far`:''}.`,0,1);
   await new Promise(r=>setTimeout(r,pause));
   const got=await read(PART,back).catch(e=>{throw to?{m:`Older nights are in back to ${D.short(to)}. Press Sync now to go on.`}:e});
   none=Object.keys(got).some(d=>D.isDate(d)&&d>=D.add(now,-back-PART)&&d<=D.add(now,-back))?0:none+1;to=D.add(now,2-back-PART);
   const far=D.diff(now,to);old+=saveNights(got,{to,...(far>=FAR||far>=365&&none>1?{all:1}:{})})}
  const many=(k,t)=>`${k} ${t}${k===1?'':'s'}`;say((old?`${many(old,'older day')} loaded.`:n?`${many(n,'day')} updated.`:'Nothing new.')+(left.size?' Some numbers didn’t fit and were left out. Press Check to see them.':''),left.size?1:0)}
 catch(e){const t=String(e?.message||'');say(e?.m||(t.startsWith('EPERM')?'This app isn’t allowed to run the sync. Press Sync now, then Allow.':t.startsWith('ECANCELED')?'The sync was cancelled. Press Sync now to try again.':t.startsWith('ENOTSUP')&&fullScreen()?'Claude can’t ask for your permission in full screen. Leave full screen with Control-Command-F, then press Sync now.':t.startsWith('ENOTSUP')?'Claude couldn’t ask for your permission. Quit both BaseLine and Claude. Open Claude first, then BaseLine, and press Sync now.':(console.warn('Sync:',t.slice(0,200)),'The sync didn’t finish. Press Sync now to try again.')),1)}}
return {name,has,state,sync}}
