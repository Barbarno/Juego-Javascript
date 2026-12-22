# Junta todo en dist/ruleta.html (un solo archivo, fácil de entregar).
import os, re
leer = lambda ruta: open(ruta, encoding='utf-8').read()
html = leer('index.html').replace('<link rel="stylesheet" href="style.css">', f'<style>\n{leer("style.css")}</style>')
for js in ['js/preguntas.js', 'js/juego.js']:
    html = html.replace(f'<script src="{js}"></script>', f'<script>\n{leer(js)}</script>')
html = html.replace('</title>', '</title>\n  <meta name="claude:search" content="Juego por turnos para aprender JavaScript en El Bar de Don NaN, un bar neón. Lees un fragmento de código, decides si es truthy o falsy y sirves el vaso a Don NaN, un camarero con cabeza de monitor, o lo bebes tú.">')
os.makedirs('dist', exist_ok=True)
open('dist/ruleta.html', 'w', encoding='utf-8').write(html)
