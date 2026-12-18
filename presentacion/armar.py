"""Arma img/ y datos.js de la presentación a partir de la copia local de fotos.

Entrada: ../../prodigo-fotos/objetos.csv (índice) y ../../prodigo-fotos/museo/*.jpg (fotos del catálogo público).
Uso: python armar.py
"""
import csv
import json
import os
import re
from collections import Counter

from PIL import Image, ImageOps

AQUI = os.path.dirname(os.path.abspath(__file__))
FOTOS = os.path.normpath(os.path.join(AQUI, "..", "..", "prodigo-fotos"))
SRC = os.path.join(FOTOS, "museo")

# Fotos grandes que usa el relato (archivo de origen sin extensión).
DESTACADAS = """P000012 P000012-2 P000012-3 P000012-4 P000012-5 P000012-6
P000014-7 P000014-2 P000014-26 P000014-20 P000586 P000589-3 P000590 P000590-2
P000010-4 P000010-2 P000005-3 P000584-2 P000592 P000588-2 P000011-3""".split()


def guardar(origen, destino, lado, **opciones):
    im = ImageOps.exif_transpose(Image.open(origen)).convert("RGB")
    im.thumbnail((lado, lado))
    im.save(destino, **opciones)
    return im.size


def titulo(fila):
    if fila["categoria"] != "Máquina de escribir":
        return fila["categoria"]
    modelo = re.sub(r"\b\d+\s*diamantes\b|\bflanagan\b|-", " ", fila["modelo"], flags=re.I)
    return " ".join(f"{fila['marca']} {modelo}".split())


def main():
    filas = list(csv.DictReader(open(os.path.join(FOTOS, "objetos.csv"), encoding="utf-8-sig")))
    os.makedirs(os.path.join(AQUI, "img", "obj"), exist_ok=True)
    os.makedirs(os.path.join(AQUI, "img", "mini"), exist_ok=True)

    medidas = {}
    for nombre in DESTACADAS:
        w, h = guardar(os.path.join(SRC, nombre + ".jpg"), os.path.join(AQUI, "img", "obj", nombre + ".jpg"),
                       1600, quality=82, optimize=True, progressive=True)
        medidas[nombre] = [w, h]

    objetos = []
    for f in filas:
        origen = os.path.join(SRC, f["codigo"] + ".jpg")
        if not os.path.exists(origen):
            continue
        w, h = guardar(origen, os.path.join(AQUI, "img", "mini", f["codigo"] + ".webp"), 280, quality=70)
        objetos.append({
            "c": f["codigo"], "t": titulo(f), "a": f["fecha_fabricacion"],
            "g": f["marca"] if f["categoria"] == "Máquina de escribir" else f["categoria"],
            "r": round(w / h, 3),
        })

    maquinas = [f for f in filas if f["categoria"] == "Máquina de escribir"]
    anios = [int(m.group()) for f in filas if (m := re.search(r"1[89]\d\d|20[0-2]\d", f["fecha_fabricacion"]))]
    datos = {
        "total": len(filas),
        "anios": [min(anios), max(anios)],
        "conNotas": sum(1 for f in filas if f["notas"].strip()),
        "enColecciones": sum(1 for f in filas if f["colecciones"]),
        "maquinas": len(maquinas),
        "marcas": Counter(f["marca"] for f in maquinas if f["marca"]).most_common(7),
        "categorias": Counter(f["categoria"] for f in filas).most_common(8),
        "medidas": medidas,
        "objetos": objetos,
    }
    # Chequeos: los números del relato salen de acá, no se escriben a mano.
    assert datos["total"] == len({f["codigo"] for f in filas})
    assert datos["conNotas"] <= datos["total"] and datos["enColecciones"] <= datos["total"]
    with open(os.path.join(AQUI, "datos.js"), "w", encoding="utf-8") as fh:
        fh.write("// Generado por armar.py: no editar a mano.\nwindow.DATOS = ")
        json.dump(datos, fh, ensure_ascii=False, separators=(",", ":"))
        fh.write(";\n")
    print(f"destacadas: {len(medidas)}  miniaturas: {len(objetos)}  total: {datos['total']}  "
          f"con notas: {datos['conNotas']}  en colecciones: {datos['enColecciones']}")
    print("marcas:", datos["marcas"])
    print("categorias:", datos["categorias"])


if __name__ == "__main__":
    main()
