"""Web-sized photos from the client's originals (which are not in git).
Usage: python3 photos.py <originals dir> <out dir>
Auto-rotates, crops, blurs number plates / other firms' papers, drops all metadata."""
import sys, os
from PIL import Image, ImageOps, ImageFilter
src, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
# name: (original, crop box as fractions, blur boxes as fractions of the original, widths)
F=(0,0,1,1)
P={
 'gym':      ('40vvl0',(0,0,1,.88),[],(1000,1800,2600)),
 'gym-m':    ('40vvl0',(.40,0,.93,1),[],(900,)),
 'kaapeli':  ('z5mbbi',F,[(.530,.436,.5565,.483)],(1000,2048)),
 'kaapeli-m':('xob6gc',(0,.06,1,.86),[],(900,)),
 'tikkaat':  ('jxx3wf',(0,.10,1,.62),[],(1000,1800,2600)),
 'tikkaat-m':('jxx3wf',(.18,.02,.92,1),[],(900,)),
 'asentaja': ('keskus-asentaja',(0,.1932,1,.807),[],(738,)),  # sent as a phone screenshot, black bars cropped
 'hirsitalo':('rt3f1h',(.18,0,1,.96),[(.575,.65,.612,.69)],(800,1500)),
 'myymala':  ('1peh8z',(.06,0,1,1),[],(800,1500)),
 'jakokaappi':('nx9hlq',(0,.12,1,.80),[],(800,1500)),
 'portaikko':('sl4c4u',(0,0,1,.88),[],(800,1500)),
 'keittio':  ('l5s77p',(.02,0,.86,.93),[],(800,1500)),
 'lattia':   ('rn5vlp',F,[],(800,1500)),
 'huolto':   ('rfgtwx',F,[(.0,.23,.45,.49)],(800,1500)),
 'pilari':   ('h1ixw4',F,[],(700,1300)),
 'sali':     ('vznv4p',(.0,0,.86,.80),[],(900,1800)),
 'seina':    ('m0ae3n',(.08,0,1,.94),[],(700,1300)),
 'olohuone': ('lgsclh',(0,0,.80,.97),[],(700,1300)),
 'keskus':   ('1d01vb',F,[],(700,1300)),
 'kampaamo': ('e5actz',(0,0,1,.92),[],(700,1300)),
 'kitarat':  ('8uf6u8',(0,.02,.84,.86),[],(700,1300)),
 'sulana':   ('f0gmra',(0,.08,1,1),[],(700,1300)),
 'autot':    ('3uzqz7',(0,.06,1,.66),[(.245,.545,.302,.578),(.448,.494,.484,.516),(.600,.460,.628,.476),(.725,.455,.750,.471),(.822,.441,.845,.455)],(1000,1800,2600)),
}
for name,(i,c,blurs,ws) in P.items():
    im=ImageOps.exif_transpose(Image.open(f'{src}/{i}.jpg')).convert('RGB'); W,H=im.size
    for b in blurs:
        box=(int(b[0]*W),int(b[1]*H),int(b[2]*W),int(b[3]*H))
        r=im.crop(box); h=box[3]-box[1]; soft=Image.new('L',r.size,0); e=max(2,h//12); soft.paste(255,(e,e,r.width-e,r.height-e))
        im.paste(r.filter(ImageFilter.GaussianBlur(max(5,h//6 if h<200 else 14))),box,soft.filter(ImageFilter.GaussianBlur(e/2)))
    im=im.crop((int(c[0]*W),int(c[1]*H),int(c[2]*W),int(c[3]*H)))
    for w in ws:
        w2=min(w,im.width); j=im.resize((w2,round(im.height*w2/im.width)),Image.LANCZOS)
        clean=Image.new('RGB',j.size); clean.paste(j); clean.save(f'{out}/{name}-{w}.webp',quality=78,method=6)
        print(name,w,j.size,os.path.getsize(f'{out}/{name}-{w}.webp')//1024,'KB')
