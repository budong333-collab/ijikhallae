// jobs.json의 공고 날짜를 단지별 기록(freq.json)에 더합니다. 30일 안에 다시 올린 공고는 한 번으로 합치고 400일이 지나면 지웁니다.
const C=require('./core.cjs'),fs=require('fs'),rd=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\ufeff/,''));
const J=rd('jobs.json'),F=rd('freq.json');
if(F.n!==C.X.r.length||!/^\d{4}-\d\d-\d\d$/.test(J.at)||!J.rows.length||!J.staff.length)throw new Error('자료 형식이 맞지 않습니다.');
if(J.at<F.at){console.log('이미 더 새 기록이 있습니다.');process.exit()}
let k=0;for(const j of J.rows)k+=C.add(F.m,j,'A');for(const j of J.staff)k+=C.add(F.m,j,'B');
const m=C.tidy(F.m,J.at),n=Object.keys(m).length;if(n<Object.keys(F.m).length*.5)throw new Error('기록이 너무 많이 줄어 저장하지 않았습니다.');
fs.writeFileSync('freq.json',JSON.stringify({at:J.at,n:F.n,m}));console.log(J.at,'연결',k,'단지',n);
