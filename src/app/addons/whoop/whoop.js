/* WHOOP: whoop.py on the Mac reads it, and ../sync.js runs that script and hands the result to the app.
   Load sync.js first, then this file, both before app.js. WHOOP allows 100 requests a minute, which the pause between parts keeps to.
   Changing whoop.py means changing pin in the same update. */
function Source(api){return Sync(api,{name:'WHOOP',has:'srhb',file:'whoop.py',pin:'b318695df158896f100a543f12e3a751c78af2b18c0ae948c192574f8b56af00',part:60,pause:7000,years:3})}
