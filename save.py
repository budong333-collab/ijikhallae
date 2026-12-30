"""사용법: python3 -I save.py <브라우저 결과가 저장된 파일>. 내용을 확인한 뒤 jobs.json으로 저장합니다."""
import datetime, json, os, re, sys

raw = open(sys.argv[1], encoding='utf-8').read()
here = os.path.dirname(os.path.abspath(__file__))
dec, best = json.JSONDecoder(), None


def walk(x):
    global best
    while isinstance(x, str) and x.lstrip()[:1] in ('"', '{'):
        try:
            x = dec.raw_decode(x.lstrip())[0]
        except ValueError:
            return
    if isinstance(x, dict):
        if {'at', 'rows', 'staff'} <= x.keys():
            best = x
            return
        x = list(x.values())
    if isinstance(x, list):
        for v in x:
            walk(v)


for m in re.finditer(r'[\[{"]', raw):
    try:
        walk(dec.raw_decode(raw, m.start())[0])
    except ValueError:
        continue
    if best:
        break
if not best:
    sys.exit('실패: 파일에서 공고 자료를 찾지 못했습니다.')
today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).date().isoformat()
if best['at'] != today:
    sys.exit(f"실패: 자료 날짜 {best['at']}가 오늘({today})이 아닙니다.")
out = {'at': today}
for key, cols in (('rows', 'itrnsed'), ('staff', 'itrgned')):
    out[key] = [{k: str(r[k]) for k in cols} for r in best[key]
                if re.fullmatch(r'\d+', r['i']) and re.fullmatch(r'\d{4}-\d\d-\d\d', r['e']) and re.fullmatch(r'\d{4}-\d\d-\d\d', r['d'])]
path = os.path.join(here, 'jobs.json')
old = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else None
for key in ('rows', 'staff'):
    if not out[key] or old and len(out[key]) < len(old[key]) * 0.4:
        sys.exit(f'실패: {key} {len(out[key])}건은 지난번보다 너무 적어 저장하지 않았습니다.')
with open(path, 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
print(f"저장: {today} 소장 {len(out['rows'])}건, 직원 {len(out['staff'])}건")
