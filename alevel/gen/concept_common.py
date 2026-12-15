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
    def sub(s, text, stmts, yes, idea, lines, frm=None, passage=None):
        """เลือกตอบเชิงซ้อน ใช่/ไม่ใช่ (yes = list ของ True/False ต่อข้อความ)"""
        body = text + '<br>' + '<br>'.join(f'{i+1}. {x}' for i, x in enumerate(stmts))
        ans = ' '.join(f'{i+1}) {"ใช่" if y else "ไม่ใช่"}' for i, y in enumerate(yes))
        q = {'text': body, 't': 'sub', 'nsub': len(stmts), 'key': [['1' if y else '2'] for y in yes], 'exp': E(idea, lines, ans)}
        if frm: q['from'] = frm
        if passage: q['pass'] = passage
        s.q.append(q)
    def save(s, desc='ดัดแปลงแนวเดียวกับชุดต้นฉบับ (ไม่ใช้รูป)', n=2):
        import os
        for i, q in enumerate(s.q): q['n'] = i + 1
        fp = f'/home/claude/pyukt/alevel/content/{s.pid}.json'
        sets = []
        if os.path.exists(fp):
            sets = [x for x in json.load(open(fp)).get('sets', []) if x['n'] != n]
        sets.append({'n': n, 'desc': desc, 'q': s.q}); sets.sort(key=lambda x: x['n'])
        old = json.load(open(fp)) if os.path.exists(fp) else {}
        out = {'exp': old.get('exp', {}), 'sets': sets}
        import patches
        out = patches.apply(s.pid, out)
        json.dump(out, open(fp, 'w'), ensure_ascii=False)
        print(s.pid, len(s.q))

ABCD = ['ก. และ ข. เท่านั้น', 'ก. และ ค. เท่านั้น', 'ข. และ ค. เท่านั้น', 'ข. และ ง. เท่านั้น', 'ค. และ ง. เท่านั้น']
