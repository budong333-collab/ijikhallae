"""jobs.json의 공고를 history.json에 더합니다. 등록한 지 90일이 지난 공고는 지웁니다."""
import datetime, json, os

jobs = json.load(open('jobs.json', encoding='utf-8-sig'))
hist = json.load(open('history.json', encoding='utf-8')) if os.path.exists('history.json') else {'since': jobs['at'], 'rows': {}}
rows = hist['rows']
for key, grade in (('rows', 'A'), ('staff', 'B')):
    for j in jobs[key]:
        rows[str(j['i'])] = [j['t'], j['r'], j.get('g', ''), j['n'], j.get('s', ''), j['d'], grade]
cut = (datetime.date.fromisoformat(jobs['at']) - datetime.timedelta(days=90)).isoformat()
rows = {k: rows[k] for k in sorted(rows, key=int) if cut <= rows[k][5] <= jobs['at']}
with open('history.json', 'w', encoding='utf-8') as f:
    json.dump({'since': hist['since'], 'at': jobs['at'], 'rows': rows}, f, ensure_ascii=False, separators=(',', ':'))
print(f"{jobs['at']} 기준 최근 90일 공고 {len(rows)}건")
