import json,sys,re
P=json.load(open(sys.argv[1]))
for i,p in enumerate(P):
    for l in p['lines']:
        t=l['t']
        if re.match(r'^(ข้\s*อ\s*ที.?\s*\d+|\d{1,2}\s*\.|\(?\d{1,2}\)|Questions?|Items?|อ่าน|ใช้ข้อความ|ใช้|Directions|Part|ส่ วนที|ตอนที|หมวด)',t):
            print(i+1,round(l['x']),round(l['y']),t[:70])
