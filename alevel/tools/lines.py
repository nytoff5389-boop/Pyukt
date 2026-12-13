import sys,re,json,html
from xml.etree import ElementTree as ET
# usage: lines.py file.pdf out.json  -> list of pages: {w,h,lines:[{x,y,x2,y2,t}]}
import subprocess
pdf,out=sys.argv[1],sys.argv[2]
x=subprocess.run(['pdftotext','-bbox-layout',pdf,'-'],capture_output=True,text=True).stdout
x=re.sub(r'<!DOCTYPE[^>]*>','',x)
x=x.replace('xmlns="http://www.w3.org/1999/xhtml"','')
root=ET.fromstring(x)
pages=[]
for p in root.iter('page'):
    L=[]
    for ln in p.iter('line'):
        ws=[w.text or '' for w in ln.iter('word')]
        L.append(dict(x=float(ln.get('xMin')),y=float(ln.get('yMin')),x2=float(ln.get('xMax')),y2=float(ln.get('yMax')),t=' '.join(ws)))
    L.sort(key=lambda l:(round(l['y']),l['x']))
    pages.append(dict(w=float(p.get('width')),h=float(p.get('height')),lines=L))
json.dump(pages,open(out,'w'),ensure_ascii=False)
