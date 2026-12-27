/* The background: one soft light that stands where the sun would be. It comes from the left in the morning, from above at midday
   and from the right in the evening, and turns deep blue at night. It is redrawn every few minutes, never animated. */
const Daylight=(()=>{
 /* hour, where the light is (x, y), its color, the color near the ground, the color of the far side, strength */
 const SKY=[[0,.74,.08,[62,74,124],[24,26,50],[16,18,34],.62],[5,.02,.6,[104,76,120],[40,32,62],[20,24,48],.66],[7.5,.04,.26,[178,112,100],[60,42,70],[26,34,60],.7],[12,.46,-.14,[112,130,160],[30,40,60],[22,28,42],.74],[16,.82,.0,[158,128,102],[48,42,56],[24,30,50],.78],[18.5,.98,.3,[190,98,66],[74,38,66],[28,28,62],.82],[20.5,1.02,.62,[106,68,128],[40,28,64],[20,22,48],.68],[24,.74,.08,[62,74,124],[24,26,50],[16,18,34],.62]];
 const mix=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*t):a+(b-a)*t,ease=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)};
 const at=h=>{let i=0;while(SKY[i+1][0]<h)i++;const p=SKY[i],q=SKY[i+1],t=(h-p[0])/(q[0]-p[0]);return p.slice(1).map((v,j)=>mix(v,q[j+1],t))};
 /* The color at one point, 0 to 255. a is width divided by height. */
 const light=(h,a)=>{const [sx,sy,sun,ground,far,k]=at(h),w=Math.min(a,1.5),n=a<1?.66:1,g=(d,s)=>Math.exp(-d*d/(2*s*s));
  return (x,y)=>{const d=Math.hypot((x-sx)*w,y-sy)/(a<1?.8:1),A=n*k*(.42*g(d,.27)+.2*g(d,.66)),B=n*.6*ease(.15,1.15,y)*(.5+.5*g(x-sx,.5)),C=n*.55*ease(.25,1.1,Math.abs(x-sx))*(1-.5*y);return [12,13,17].map((v,i)=>v+sun[i]*A+ground[i]*B+far[i]*C)}};
 let c,last='',size=[0,0];
 function draw(h){const app=document.getElementById('app'),W=app.clientWidth;let H=app.clientHeight;if(!W||!H)return;
  /* A phone's address bar changes the height while scrolling. The picture stretches a little instead of being drawn again. */
  if(W===size[0]&&Math.abs(H-size[1])<130)H=size[1];size=[W,H];const now=new Date;h??=now.getHours()+now.getMinutes()/60;const key=[W,H,h.toFixed(1)].join();if(key===last)return;last=key;
  /* Pop-ups get three colors of the same light, darker, so they belong to the page behind them. */
  [[.05,.1],[.5,.4],[1,.6]].forEach((p,j)=>app.style.setProperty('--sky'+j,light(h,W/H)(...p).map((v,i)=>Math.round([22,23,28][i]*.45+v*.55)).join()));
  if(!c){c=document.createElement('canvas');c.className='sky';c.setAttribute('aria-hidden','true');app.prepend(c)}
  const s=Math.min(1,Math.sqrt(7e5/(W*H))),w=c.width=Math.round(W*s),t=c.height=Math.round(H*s),ctx=c.getContext('2d'),m=ctx.createImageData(w,t),f=light(h,W/H);let r=7,i=0;
  /* One small random step per pixel, so the dark blend doesn't show stripes */
  for(let y=0;y<t;y++)for(let x=0;x<w;x++){const p=f((x+.5)/w,(y+.5)/t);r=r*1664525+1013904223>>>0;const z=r/4294967296;m.data[i++]=p[0]+z;m.data[i++]=p[1]+z;m.data[i++]=p[2]+z;m.data[i++]=255}
  ctx.putImageData(m,0,0)}
 if(typeof document!=='undefined'){let t;draw();setInterval(()=>draw(),3e5);document.addEventListener('visibilitychange',()=>document.hidden||draw());addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>draw(),120)})}
 return {draw,light}})();
if(typeof module!=='undefined')module.exports=Daylight;
