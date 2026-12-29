/* WHOOP: whoop.py on the Mac reads it, this file runs that script and hands the result to the app.
   Load it before app.js. The page then needs the "desktop" capability and full access to the Mac. */
function Source({Store,D,saveNights,changed}){
/* The page runs only the exact script it was released with. Its text is read once, checked against this
   fingerprint, and that same text is run, so a file that was swapped or edited is refused.
   Changing whoop.py means changing PIN in the same update. */
const PIN='67eabfecc38894942e70b02b87cc25ef57d851c64a7cd9bbe4a47763f97b89c9';
const command=days=>`C="$(/bin/cat "$HOME/Library/Application Support/BaseLine/whoop.py" 2>/dev/null)"; if [ -z "$C" ]; then echo '{"error":"The WHOOP sync file isn’t on this Mac."}'; elif [ "$(printf '%s\n' "$C" | /usr/bin/shasum -a 256 | /usr/bin/cut -c1-64)" != "${PIN}" ]; then echo '{"error":"The WHOOP sync file on this Mac was changed, so it wasn’t run. Ask Claude to check it."}'; else /usr/bin/python3 -I -c "$C" sync ${Math.trunc(D.num(days,3,60)??60)}; fi`;
const AGAIN='BaseLine was updated, so syncing needs your permission again. Press Sync now, then Allow. If you didn’t update it, don’t allow it.';
const state={busy:0,bad:0,t:''};let waits=0;
const say=(t,bad=0,busy=0)=>{Object.assign(state,{t,bad,busy});changed()};
/* ask: the person pressed Sync now. Otherwise it runs quietly, and only until last night's four numbers are in. */
async function sync(desk,ask){
 if(!desk?.childProcess||state.busy)return;const raw=Store.raw(),ready=Store.phase==='ready',now=D.todayAt(Date.now());
 if(!ask&&(!ready||D.nightIn(raw,now)||Date.now()-(D.num(raw.config.get('nights')?.at)||0)<18e5))return;
 try{let st=await desk.permissions.state('full-access');
  /* Claude may still be starting up. Wait quietly instead of asking for permission. */
  if(!ask&&st==='unavailable'){if(waits++<8)setTimeout(()=>sync(desk,false),15000);return}
  if(!ask&&st!=='granted')return say(st==='denied'?'Syncing is off because access wasn’t allowed. Press Sync now to change that.':AGAIN,1);
  if(!ready)throw {m:'BaseLine is still loading. Try again in a moment.'};
  if(st==='denied'){await desk.permissions.manage?.();st=await desk.permissions.state('full-access');if(st!=='granted')throw {m:'Syncing stays off until you allow full access.'}}
  say('',0,1);
  const run=()=>desk.childProcess.exec(command(D.syncDays(raw,Date.now())),{timeout:90000});
  /* Claude can’t show its permission question while this window is hidden. After a press, bring the window up and try once more. */
  const r=await run().catch(async e=>{if(!String(e?.message||'').startsWith('ENOTSUP'))throw e;if(!ask)throw {m:AGAIN};await desk.window?.show?.().catch(()=>{});return run()});let j;
  try{if(r.truncated)throw 0;j=JSON.parse(r.stdout)}catch{throw {m:'The sync didn’t work. Press Sync now to try again.'}}
  if(j?.error)throw {m:String(j.error).slice(0,200)};if(!j?.days||typeof j.days!=='object')throw {m:'The sync didn’t work. Press Sync now to try again.'};
  const n=saveNights(j.days);say(n?`${n} ${n===1?'day':'days'} updated.`:'Nothing new.')}
 catch(e){const t=String(e?.message||'');say(e?.m||(t.startsWith('EPERM')?'This app isn’t allowed to run the sync. Press Sync now, then Allow.':t.startsWith('ECANCELED')?'The sync was cancelled.':t.startsWith('ENOTSUP')?'Claude couldn’t ask for your permission. Quit both BaseLine and Claude. Open Claude first, then BaseLine, and press Sync now.':'The sync failed: '+(t.slice(0,120)||'unknown error')),1)}}
return {name:'WHOOP',state,sync}}
