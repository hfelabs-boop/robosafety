#!/usr/bin/env python3
"""Build single-file standalone preview (data+css+js inlined, player included)."""
import pathlib, sys
root=pathlib.Path(__file__).resolve().parent.parent
html=(root/'index.html').read_text()
css=(root/'assets/styles.css').read_text()
js=(root/'assets/app.js').read_text()
data=(root/'data/incidents.json').read_text()
html=html.replace('<link rel="stylesheet" href="assets/styles.css">', f'<style>{css}</style>')
js=js.replace('const res=await fetch("data/incidents.json");const doc=await res.json();','const doc=window.__ATLAS_DATA__;')
html=html.replace('<script src="assets/app.js"></script>', f'<script>window.__ATLAS_DATA__={data};</script><script>{js}</script>')
for a in ['data/incidents.json','data/incidents.csv','docs/methodology.md']:
    html=html.replace(f'href="{a}"','href="https://github.com/hfelabs-boop/robosafety"')
out=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/'atlas-preview.html'
out.write_text(html); print(out, len(html)//1024,'KB')
