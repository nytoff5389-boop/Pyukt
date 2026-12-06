import json,urllib.request,urllib.error,urllib.parse,sys,time,re
H={'User-Agent':'anatomy-study-site/1.0 (educational; contact via site)'}
def api(**p):
    p.update(format='json'); u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p)
    for k in range(6):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=30))
        except urllib.error.HTTPError as e:
            if e.code!=429: raise
            time.sleep(8*(k+1))
    raise SystemExit('429')
titles=[l.strip() for l in open(sys.argv[1]) if l.strip()]
out={}
for i in range(0,len(titles),10):
    time.sleep(3)
    d=api(action='query',titles='|'.join('File:'+t for t in titles[i:i+10]),prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth=1800,iiextmetadatafilter='LicenseShortName|Artist|Credit|LicenseUrl')
    for pg in d['query']['pages'].values():
        t=pg['title'][5:]
        if 'imageinfo' not in pg: print('MISSING',t); continue
        ii=pg['imageinfo'][0]; m=ii.get('extmetadata',{})
        art=re.sub('<[^>]+>','',m.get('Artist',{}).get('value','')).strip()
        out[t]=dict(w=ii['width'],h=ii['height'],thumb=ii.get('thumburl'),page=ii['descriptionurl'],lic=m.get('LicenseShortName',{}).get('value'),licurl=m.get('LicenseUrl',{}).get('value'),artist=art)
        print(t,'|',ii['width'],ii['height'],'|',out[t]['lic'],'|',art[:50])
json.dump(out,open(sys.argv[2],'w'),indent=1,ensure_ascii=False)
