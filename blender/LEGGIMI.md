# Come sono fatte le immagini delle scene

Tre programmi per Blender (provati con la 5.3.1 e una scheda NVIDIA), uno per scena. L'ultimo passo usa Python con Pillow (`pip install pillow`). Le misure sono in centimetri.

```bash
# dalla cartella del progetto; f = si riempie (0-39), r = si muove trascinando
D=$PWD/blender/fotogrammi; mkdir -p $D/grandi
F=$(seq -s, -f 'f%g' 0 39)
blender -b --factory-startup -P blender/negroni.py -- $D 800 1200 128 $F,$(seq -s, -f 'r%g' 1 35)
blender -b --factory-startup -P blender/vino.py    -- $D 800 1200 128 $F,$(seq -s, -f 'r%g' 0 16)
blender -b --factory-startup -P blender/pinsa.py   -- $D 800 1200 128 $F,$(seq -s, -f 'r%g' 1 35)
cp $D/pinsa-simulata.blend $D/grandi/
for n in negroni vino pinsa; do blender -b --factory-startup -P blender/$n.py -- $D/grandi 1600 2400 200 f39; done
python3 blender/esporta.py
```

- Un'immagine già presente in `fotogrammi/` non viene rifatta: per rifarla, spostala o cancellala.
- La pinsa simula la caduta delle fette una volta sola e la conserva in `pinsa-simulata.blend`. Se cambi impasto o mortadella, togli quel file.
- Per una prova veloce: `400 600 60 f0,f20,f39` in un'altra cartella.
- `fotogrammi/` non va su Git: è pesante e si può rifare.
