"""대한주택관리사협회 소장구인·직원구인 목록을 읽어 jobs.json으로 저장합니다."""
import datetime, html, json, os, re, sys, time, urllib.request

BASE = os.environ.get('KHMA_BASE', 'https://www.khma.org/portal/00011/00109/')
WAIT = float(os.environ.get('KHMA_WAIT', '1.2'))
KST = datetime.timezone(datetime.timedelta(hours=9))


def get(board, grade, n):
    url = f'{BASE}{board}.web?gradeType={grade}&workGrade=&sigungu=&userPageUint=30&cpage={n}'
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; ijikhallae; +https://github.com/budong333-collab/ijikhallae)'})
    for t in range(1, 4):
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read().decode('utf-8', 'replace')
        except OSError:
            if t == 3:
                raise
            time.sleep(5 * t)


def plain(s):
    s = re.sub(r'<!--.*?-->', ' ', s, flags=re.S)
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', s)).split())


def rows(page, grade):
    page = re.sub(r'<!--.*?-->', ' ', page, flags=re.S)
    for row in re.findall(r'<tr[^>]*>(.*?)</tr>', page, re.S):
        m = re.search(r'amode=view&(?:amp;)?idx=(\d+)', row)
        c = [plain(x) for x in re.findall(r'<t[hd][^>]*>(.*?)</t[hd]>', row, re.S)]
        if not m or len(c) < 8 or not re.fullmatch(r'\d{4}-\d\d-\d\d', c[6]):
            continue
        keys = 'trnsed' if grade == 'A' else 'trgned'
        yield {'i': m[1], **dict(zip(keys, c[2:8]))}


def board(code, grade, name):
    page = get(code, grade, 1)
    m = re.search(r'총\s*([\d,]+)\s*건의 글이 있습니다\.\s*\(\s*\d+\s*/\s*(\d+)', plain(page))
    if not m:
        raise ValueError(f'{name} 목록 화면의 형식이 바뀌었습니다.')
    total, pages = int(m[1].replace(',', '')), min(int(m[2]), 200)
    out = {r['i']: r for r in rows(page, grade)}
    for n in range(2, pages + 1):
        time.sleep(WAIT)
        for r in rows(get(code, grade, n), grade):
            out.setdefault(r['i'], r)
    if len(out) < max(1, total * 0.9):
        raise ValueError(f'{name} {total}건 중 {len(out)}건만 읽혀 저장하지 않았습니다.')
    print(f'{name} {len(out)}건')
    return list(out.values())


def main():
    chief, staff = board('00111', 'A', '소장구인'), board('00114', 'B', '직원구인')
    data = {'at': datetime.datetime.now(KST).date().isoformat(), 'rows': chief, 'staff': staff}
    with open('jobs.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    try:
        main()
    except Exception as e:
        print(f'::error::{type(e).__name__}: {e} (이전 공고를 그대로 둡니다)')
        sys.exit(1)
