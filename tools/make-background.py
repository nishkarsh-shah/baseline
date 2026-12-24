# Draws app/dunes.jpg from noise and light, no photo involved.  Use: python3 tools/make-background.py app/dunes.jpg (needs numpy and Pillow)
import numpy as np, sys
from PIL import Image, ImageFilter
W,H=2400,1500
rng=np.random.default_rng(11)
def noise(sx,sy,seed):
    r=np.random.default_rng(seed); g=r.random((sy+3,sx+3)).astype('f')
    im=Image.fromarray((g*65535).astype('uint16').astype('int32'),'I').convert('F').resize((W,H),Image.BICUBIC)
    a=np.asarray(im); return (a-a.min())/(a.max()-a.min())*2-1
y,x=np.mgrid[0:H,0:W].astype('f'); x/=H; y/=H
warp=.17*noise(2,2,1)+.035*noise(5,3,2)
ph=(x*.50+y*1.0+warp)*1.75+.18
f=ph-np.floor(ph)
c=.70                       # long windward slope, short slip face
h=np.where(f<c,(f/c)**1.35,((1-f)/(1-c))**1.1)
amp=.55+.45*noise(4,3,5)
h=h*(.62+.38*amp)
h+=.03*noise(5,3,8)
rip=np.sin((x*.9-y*.35+.05*noise(12,8,9))*420)*.00035*np.clip(f/c,0,1)
h=h*.26+rip
gy,gx=np.gradient(h,1/H)
n=np.sqrt(gx**2+gy**2+1)
L=np.array([-.52,-.72,.46]);L/=np.linalg.norm(L)
s=np.clip((-gx*L[0]-gy*L[1]+L[2])/n,0,1)
s=s**1.25
t=np.where(f<c,f/c,1)
v=.034+.30*s*(.30+.70*t**1.6)+.035*np.where(f>=c,((f-c)/(1-c))**1.5,0)
v*=1-.35*np.clip((y-.1),0,1)
v+=rng.normal(0,.006,v.shape)
v=np.clip(v,0,1)
rgb=np.stack([v*.985,v*.995,v*1.02],-1)
im=Image.fromarray((np.clip(rgb,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7))
im.save(sys.argv[1],quality=82,optimize=True)
