/* The background: one color all day, with a soft light that stands in five places. Morning from the left, midday from above and
   brightest, afternoon and evening from the right, night from above and dimmest. It never moves while you read: it changes when you
   open the app or come back to it. If the app stays open, the next light fades in slowly. */
const Daylight=(()=>{
 const list=n=>{const v=getComputedStyle(document.documentElement).getPropertyValue(n).match(/\d+/g).map(Number),o=[];while(v.length)o.push(v.splice(0,3));return o};
 /* From this hour: where the light is (x, y) and how strong. The colors are in style.css. */
 const LIGHTS=[[5,.1,.05,.74],[11,.5,-.12,.84],[15,.8,-.03,.74],[18,.97,.12,.6],[22,.6,-.05,.42]],[SUN,GROUND,FAR]=list('--light'),[NIGHT]=list('--night'),[SHEET]=list('--dusk');
 const ease=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)};
 /* Before 5 AM it is still last night's light. */
 const at=h=>LIGHTS.findLast(l=>h>=l[0])||LIGHTS[4];
 /* The color at one point, 0 to 255. a is width divided by height. */
 const light=(h,a)=>{const [,sx,sy,k]=at(h),w=Math.min(a,1.5),n=a<1?.66:1,g=(d,s)=>Math.exp(-d*d/(2*s*s));
  return (x,y)=>{const d=Math.hypot((x-sx)*w,y-sy)/(a<1?.8:1),A=n*k*(.42*g(d,.27)+.2*g(d,.66)),B=n*.6*ease(.15,1.15,y)*(.5+.5*g(x-sx,.5)),C=n*.55*ease(.25,1.1,Math.abs(x-sx))*(1-.5*y);return NIGHT.map((v,i)=>v+SUN[i]*A+GROUND[i]*B+FAR[i]*C)}};
 let c,last='',size=[0,0];
 function draw(h,slow){const app=document.getElementById('app'),W=app.clientWidth;let H=app.clientHeight;if(!W||!H)return;
  /* A phone's address bar changes the height while scrolling. The picture stretches a little instead of being drawn again. */
  if(W===size[0]&&Math.abs(H-size[1])<130)H=size[1];size=[W,H];const now=new Date;h??=now.getHours()+now.getMinutes()/60;const key=[W,H,at(h)[0]].join();if(key===last)return;last=key;
  /* Pop-ups get three colors of the same light, darker, so they belong to the page behind them. */
  [[.05,.1],[.5,.4],[1,.6]].forEach((p,j)=>app.style.setProperty('--sky'+j,light(h,W/H)(...p).map((v,i)=>Math.round(SHEET[i]*.45+v*.55)).join()));
  const old=c;if(!c||slow){c=document.createElement('canvas');c.className='sky';c.setAttribute('aria-hidden','true');old?old.after(c):app.prepend(c)}
  const s=Math.min(1,Math.sqrt(7e5/(W*H))),w=c.width=Math.round(W*s),t=c.height=Math.round(H*s),ctx=c.getContext('2d'),m=ctx.createImageData(w,t),f=light(h,W/H);let r=7,i=0;
  /* One small random step per pixel, so the dark blend doesn't show stripes */
  for(let y=0;y<t;y++)for(let x=0;x<w;x++){const p=f((x+.5)/w,(y+.5)/t);r=r*1664525+1013904223>>>0;const z=r/4294967296;m.data[i++]=p[0]+z;m.data[i++]=p[1]+z;m.data[i++]=p[2]+z;m.data[i++]=255}
  ctx.putImageData(m,0,0);
  if(old&&old!==c)c.animate({opacity:[0,1]},{duration:4e4}).onfinish=()=>old.remove()}
 if(typeof addEventListener==='function'){let t;draw();setInterval(()=>document.hidden||draw(undefined,true),6e4);document.addEventListener('visibilitychange',()=>document.hidden||draw());addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>draw(),120)})}
 return {draw,light}})();
if(typeof module!=='undefined')module.exports=Daylight;
