"""Slice art/master-sheet.png into 6 normalised cups and 54 ingredient sprites (WebP + alpha).
Swap in new artwork by replacing the sheet (same grid) or the files in public/assets directly."""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
Image.MAX_IMAGE_PIXELS = None
root = Path(sys.argv[1]); out = root/'public/assets'
S = 5
F = ['matcha','caramel','strawberry','mango','berry','mocha']
sheet = Image.open(root/'art/master-sheet.png').convert('RGBA')
print(sheet.size, 'corner alpha', sheet.getpixel((5,5)))

def clean(a, erode=1):
    """Pull the matte in slightly and re-colour edge pixels from the solid interior (kills halos)."""
    al = a[...,3].astype(float)
    al = nd.minimum_filter(al, 2*erode+1)
    al = nd.gaussian_filter(al, .7)
    al[al < 10] = 0
    solid = al > 235
    if solid.any():
        idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
        d = nd.distance_transform_edt(~solid)
        near = (al > 0) & ~solid & (d < 5)
        a = a.copy(); a[near,:3] = a[idx[0][near], idx[1][near], :3]
    a[...,3] = al.clip(0,255).astype('uint8')
    a[al == 0] = 0
    return a

def bbox(al, t=12):
    ys, xs = np.where(al > t); return xs.min(), ys.min(), xs.max()+1, ys.max()+1

def cup(i):
    a = np.array(sheet.crop((i*180*S, 0, (i+1)*180*S, 270*S)))
    lab, n = nd.label(a[...,3] > 12)
    big = 1+np.argmax(nd.sum(np.ones_like(lab), lab, range(1, n+1)))
    a[(lab != big)] = 0
    a = clean(a)
    x0,y0,x1,y1 = bbox(a[...,3])
    im = Image.fromarray(a[y0:y1, x0:x1])
    W,H = 760,1120
    k = min((H-8)/im.height, (W-8)/im.width)
    im = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS)
    c = Image.new('RGBA', (W,H)); c.alpha_composite(im, ((W-im.width)//2, H-4-im.height))
    c.save(out/f'cup-{F[i]}.webp', quality=86, method=6, alpha_quality=95)
    c.resize((190,280), Image.LANCZOS).save(out/f'cup-{F[i]}-sm.webp', quality=84, method=6)
    b = np.array(c).astype(int)
    g = (b[...,3]>250)&(b[...,1]>b[...,0]+35)&(b[...,1]>b[...,2]+8)&(b[...,1]<130)&(b[...,0]<70)
    if i: 
        ys,xs = np.where(nd.binary_opening(g, iterations=4)); print(F[i], im.size, 'label c', round(xs.mean()/W,3), round(ys.mean()/H,3), 'r/W', round((xs.max()-xs.min())/2/W,3))
    return c

def sprites(i):
    x, y = (i%3)*360*S, (280+(i//3)*370)*S
    a = np.array(sheet.crop((x,y,x+360*S,y+360*S)))
    lab, n = nd.label(a[...,3] > 12, structure=np.ones((3,3)))
    area = nd.sum(np.ones_like(lab), lab, range(1,n+1)); cm = nd.center_of_mass(lab>0, lab, range(1,n+1))
    # the largest component in each grid cell owns it; crumbs go to the nearest owner
    cell = [int(c[0]//600)*3+int(c[1]//600) for c in cm]
    own = {}
    for k,(ar,ce) in enumerate(zip(area,cell)):
        if ce not in own or ar > area[own[ce]]: own[ce] = k
    assign = np.zeros(n+1, int)-1
    for k in range(n):
        if area[k] < 25: continue
        assign[k+1] = min(own, key=lambda c: (cm[own[c]][0]-cm[k][0])**2+(cm[own[c]][1]-cm[k][1])**2) if k not in own.values() else cell[k]
    m = assign[lab]; dims = {}
    for c in own:
        b = a.copy(); b[m != c] = 0; b = clean(b)
        x0,y0,x1,y1 = bbox(b[...,3]); im = Image.fromarray(b[y0:y1,x0:x1])
        im.thumbnail((520,520), Image.LANCZOS)
        im.save(out/f'{F[i]}-{c+1}.webp', quality=82, method=6, alpha_quality=92)
        dims[c+1] = im.size
    return F[i], dims

with ThreadPoolExecutor(6) as ex:
    list(ex.map(cup, range(6))); dims = dict(ex.map(sprites, range(6)))
(root/'lib/sprite-sizes.json').write_text(json.dumps(dims, sort_keys=True))
print(dims)
# contact sheet on loud colours to expose halos
bg = ['#294D32','#BC8246','#F19CB3','#FFC443','#A28ACB','#251710']
cs = Image.new('RGBA',(1800,1500))
for i,f in enumerate(F):
    t = Image.new('RGBA',(600,750),bg[i]); c=Image.open(out/f'cup-{f}.webp').resize((253,373)); t.alpha_composite(c,(173,0))
    for k in range(9):
        s=Image.open(out/f'{f}-{k+1}.webp'); s.thumbnail((125,180)); t.alpha_composite(s,((k%5)*120, 380+(k//5)*180))
    cs.paste(t,((i%3)*600,(i//3)*750))
cs.convert('RGB').save(sys.argv[2])
