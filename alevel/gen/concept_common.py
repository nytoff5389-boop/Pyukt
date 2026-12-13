# -*- coding: utf-8 -*-
"""ตัวช่วยสร้างชุดดัดแปลงของวิชาเนื้อหา (ชีวะ วิทย์ สังคม ไทย อังกฤษ)"""
import sys, json, random
sys.path.insert(0, '/home/claude/gen')

def E(idea, lines, ans):
    """เฉลยแบบ ทปอ.: แนวคิด / เหตุผลทีละข้อ / ตอบ"""
    h = '<div class="sol"><div class="idea"><b>แนวคิด</b> ' + idea + '</div><div class="h">วิธีคิด</div>'
    h += '<div class="stp">' + ''.join('<div class="ln">' + x + '</div>' for x in lines) + '</div>'
    h += '<div class="ans">ตอบ ' + ans + '</div></div>'
    return h

class Paper:
    def __init__(s, pid, seed):
        s.pid = pid; s.q = []; s.r = random.Random(seed)
    def mc(s, text, correct, wrongs, idea, lines, frm=None, passage=None, nopt=5):
        opts = [correct] + [w for w in wrongs if w != correct][:nopt - 1]
        assert len(opts) == nopt, (s.pid, text[:40], len(opts))
        assert len(set(opts)) == nopt, (s.pid, text[:40], 'dup')
        s.r.shuffle(opts)
        k = opts.index(correct) + 1
        q = {'text': text, 'ch': opts, 't': 'mc', 'key': [str(k)], 'exp': E(idea, lines, correct)}
        if frm: q['from'] = frm
        if passage: q['pass'] = passage
        s.q.append(q)
    def fixed(s, text, opts, k, idea, lines, frm=None, passage=None):
        """ตัวเลือกเรียงตายตัว (เช่น ก. และ ข. เท่านั้น)"""
        q = {'text': text, 'ch': opts, 't': 'mc', 'key': [str(k)], 'exp': E(idea, lines, opts[k - 1])}
        if frm: q['from'] = frm
        if passage: q['pass'] = passage
        s.q.append(q)
    def save(s, desc='ดัดแปลงแนวเดียวกับชุดต้นฉบับ (ไม่ใช้รูป)'):
        for i, q in enumerate(s.q): q['n'] = i + 1
        out = {'exp': {}, 'sets': [{'n': 2, 'desc': desc, 'q': s.q}]}
        import patches
        out = patches.apply(s.pid, out)
        json.dump(out, open(f'/home/claude/pyukt/alevel/content/{s.pid}.json', 'w'), ensure_ascii=False)
        print(s.pid, len(s.q))

ABCD = ['ก. และ ข. เท่านั้น', 'ก. และ ค. เท่านั้น', 'ข. และ ค. เท่านั้น', 'ข. และ ง. เท่านั้น', 'ค. และ ง. เท่านั้น']
