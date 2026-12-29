# Dai fotogrammi di Blender alle immagini del sito: python3 blender/esporta.py  (serve Pillow)
import os,re,sys
from PIL import Image
qui=os.path.dirname(os.path.abspath(__file__));da=os.path.join(qui,"fotogrammi");a=os.path.join(qui,"..","public","scene")
tot=0
def salva(im,nome,q):
    global tot
    f=os.path.join(a,nome);im.convert("RGB").save(f,"WEBP",quality=q,method=6);tot+=os.path.getsize(f)
for f in sorted(os.listdir(da)):
    m=re.fullmatch(r"(negroni|vino|pinsa)-([fr])(\d+)\.png",f)
    if m and f!="vino-r8.png":salva(Image.open(os.path.join(da,f)),f"{m[1]}-{'gira-' if m[2]=='r' else ''}{m[3]}.webp",82)
for f in sorted(os.listdir(os.path.join(da,"grandi"))):
    m=re.fullmatch(r"(negroni|vino|pinsa)-f39\.png",f)
    if m:salva(Image.open(os.path.join(da,"grandi",f)),f"{m[1]}-grande.webp",82)
print(f"{tot/1e6:.1f} MB")
