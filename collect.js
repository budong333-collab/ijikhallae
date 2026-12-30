// 협회 홈페이지(www.khma.org) 탭에서 실행합니다. 공개 목록을 천천히 읽어 window.__ijik에 담습니다.
window.__ijik = { state: '읽는 중' };
(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const txt = e => e.textContent.replace(/\s+/g, ' ').trim();
  async function page(code, grade, n) {
    const u = `/portal/00011/00109/${code}.web?gradeType=${grade}&workGrade=&sigungu=&userPageUint=30&cpage=${n}`;
    for (let t = 1; ; t++) {
      try {
        const r = await fetch(u);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return new DOMParser().parseFromString(await r.text(), 'text/html');
      } catch (e) { if (t >= 3) throw e; await wait(4000 * t); }
    }
  }
  function rows(doc, grade, out) {
    for (const tr of doc.querySelectorAll('tr')) {
      const m = tr.innerHTML.match(/amode=view&(?:amp;)?idx=(\d+)/), c = [...tr.children].map(txt);
      if (!m || c.length < 8 || !/^\d{4}-\d\d-\d\d$/.test(c[6]) || out.has(m[1])) continue;
      const o = { i: m[1] };
      [...(grade === 'A' ? 'trnsed' : 'trgned')].forEach((k, x) => o[k] = c[x + 2]);
      out.set(m[1], o);
    }
  }
  async function board(code, grade, name) {
    const d = await page(code, grade, 1), out = new Map();
    const m = txt(d.body).match(/총\s*([\d,]+)\s*건의 글이 있습니다\.\s*\(\s*\d+\s*\/\s*(\d+)/);
    if (!m) throw new Error(name + ' 목록 화면의 형식이 바뀌었습니다.');
    const total = +m[1].replace(/,/g, ''), pages = Math.min(+m[2], 200);
    rows(d, grade, out);
    for (let n = 2; n <= pages; n++) { await wait(700); rows(await page(code, grade, n), grade, out); window.__ijik.state = `읽는 중 ${name} ${n}/${pages}쪽`; }
    if (out.size < Math.max(1, total * 0.9)) throw new Error(`${name} ${total}건 중 ${out.size}건만 읽힘`);
    return { total, list: [...out.values()] };
  }
  try {
    const a = await board('00111', 'A', '소장구인'), b = await board('00114', 'B', '직원구인');
    const at = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
    window.__ijik = { state: '완료', n: [a.list.length, b.list.length], total: [a.total, b.total], json: JSON.stringify({ at, rows: a.list, staff: b.list }) };
  } catch (e) { window.__ijik = { state: '실패: ' + e.message }; }
})();
window.__ijik.state;
