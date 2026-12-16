"""
Genera la Tierra «ilustrada» de los globos (public/globe/earth.jpg y earth-hd.jpg): estilo atlas, con
colores planos (hielo, desierto, estepa, verde), mar con franja clara en la costa y un leve relieve.
Parte de la foto NASA Blue Marble (dominio público) y su máscara de mar, que vienen de ejemplo en el
paquete npm three-globe:
    npm pack three-globe && tar xzf three-globe-*.tgz package/example/img
    python3 scripts/gen-earth.py package/example/img
Requiere Pillow, numpy y scipy.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SRC = sys.argv[1] if len(sys.argv) > 1 else 'package/example/img'
W, H = 4096, 2048
PALETTE = {1: (246, 243, 236), 2: (238, 206, 148), 3: (208, 198, 132), 4: (118, 172, 100)}  # hielo, desierto, estepa, verde
DEEP, MID, SHALLOW = (44, 112, 170), (66, 146, 196), (118, 192, 218)

photo = np.asarray(Image.open(f'{SRC}/earth-blue-marble.jpg').convert('RGB').resize((W, H), Image.LANCZOS)).astype(np.int16)
land = np.asarray(Image.open(f'{SRC}/earth-water.png').convert('L').resize((W, H), Image.LANCZOS)) < 128
r, g, b = photo[..., 0], photo[..., 1], photo[..., 2]
lum = (r + g + b) / 3

# 1) Tipo de suelo por color de la foto.
ice = land & (lum > 175)
desert = land & ~ice & (r > g + 10) & (lum > 100)
dry = land & ~ice & ~desert & (r > g + 2) & (lum > 75)
cls = np.full((H, W), 4, np.uint8)
cls[dry], cls[desert], cls[ice] = 3, 2, 1

# 2) Manchas suaves: cada píxel toma el tipo que domina a su alrededor (sin ruido de la foto).
votes = np.stack([ndi.gaussian_filter((cls == k).astype(np.float32), 6) for k in range(1, 5)])
kind = votes.argmax(0) + 1
ground = np.zeros((H, W, 3), np.float32)
for k, c in PALETTE.items():
    ground[kind == k] = c
ground = np.stack([ndi.gaussian_filter(ground[..., i], 3) for i in range(3)], -1)

# 3) Relieve leve: los detalles finos de luminosidad de la foto aclaran u oscurecen un ±20 %.
gray = lum.astype(np.float32)
ground *= (1 + np.clip((gray - ndi.gaussian_filter(gray, 10)) / 70, -0.2, 0.2))[..., None]

# 4) Mar: más claro cerca de la costa y más profundo mar adentro.
dist = ndi.distance_transform_edt(~land)
t1 = np.clip(dist / 20, 0, 1)[..., None]
t2 = np.clip(dist / 110, 0, 1)[..., None]
sea = np.array(SHALLOW, np.float32) * (1 - t1) + np.array(MID, np.float32) * t1
sea = sea * (1 - t2) + np.array(DEEP, np.float32) * t2

# 5) Unión con borde suave y una línea de costa apenas más oscura.
a = ndi.gaussian_filter(land.astype(np.float32), 1.2)[..., None]
out = (sea * (1 - a) + ground * a) * (1 - np.clip(a * (1 - a) * 4, 0, 1) * 0.22)
# 6) Polos: en la esfera, las filas de arriba y abajo se juntan en un punto y cualquier detalle forma «rayos».
#    Se van fundiendo con la media de su fila a partir de 75° de latitud.
for y in range(H):
    lat = abs(90 - (y + 0.5) * 180 / H)
    if lat > 75:
        t = min((lat - 75) / 12, 1) ** 1.5
        out[y] = out[y] * (1 - t) + out[y].mean(0) * t
img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
img.save('public/globe/earth-hd.jpg', quality=68, progressive=True, subsampling=2)
img.resize((2048, 1024), Image.LANCZOS).save('public/globe/earth.jpg', quality=84, progressive=True)
