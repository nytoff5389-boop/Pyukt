import json,urllib.request,urllib.error,urllib.parse,sys
H={'User-Agent':'anatomy-study-site/1.0 (educational; contact via site)'}
def api(**p):
    p.update(format='json'); u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p)
    import time
    for k in range(5):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=30))
        except urllib.error.HTTPError as e:
            if e.code!=429: raise
            time.sleep(8*(k+1))
    raise SystemExit('429')
import time
for q in sys.argv[1:]:
    time.sleep(3)
    d=api(action='query',generator='search',gsrsearch=q,gsrnamespace=6,gsrlimit=12,prop='imageinfo',iiprop='url|size|extmetadata',iiextmetadatafilter='LicenseShortName|Artist')
    print('##',q)
    for pg in sorted((d.get('query') or {}).get('pages',{}).values(),key=lambda x:x.get('index',0)):
        ii=pg['imageinfo'][0]; m=ii.get('extmetadata',{})
        import re
        art=re.sub('<[^>]+>','',m.get('Artist',{}).get('value',''))[:40]
        print('  ',pg['title'][5:][:70],'|',ii['width'],'x',ii['height'],'|',m.get('LicenseShortName',{}).get('value'),'|',art)
