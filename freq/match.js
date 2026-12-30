const SDN={서울:'서울특별시',부산:'부산광역시',대구:'대구광역시',인천:'인천광역시',광주:'전남광주통합특별시',전남:'전남광주통합특별시',대전:'대전광역시',울산:'울산광역시',세종:'세종특별자치시',경기:'경기도',강원:'강원특별자치도',충북:'충청북도',충남:'충청남도',전북:'전북특별자치도',경북:'경상북도',경남:'경상남도',제주:'제주특별자치도'};
const nz=s=>s.toLowerCase().replace(/\(lh\)|\(변동\)|주상복합|아파트|\(경리.*?\)|(관리소장|관리과장|시설과장|기전과장|전기과장|기전기사|시설기사|기전주임|시설주임|경리주임|경리)(\s|구인|모집|채용|$).*/g,'').replace(/이편한세상/g,'e편한세상').replace(/e-편한/g,'e편한').replace(/the/g,'더').replace(/[\s\-·,.()\[\]\/&_]/g,'');
const roads=s=>{const o=new Set();for(const m of s.matchAll(/([가-힣A-Za-z0-9]+(?:로|길)(?:\s*\d+번?가?길)?)\s*(\d+(?:-\d+)?)(?!\s*번?길)/g))o.add(m[1].replace(/ /g,'')+' '+m[2]);return o};
function common(a,b){if(!a||!b)return 0;let best=0,x=0,y=0,p=[];for(let i=0;i<a.length;i++){const c=[];for(let j=0;j<b.length;j++)if(a[i]===b[j]){const k=c[j]=(j&&p[j-1]||0)+1;if(k>best){best=k;x=i-k+1;y=j-k+1}}p=c}return best?best+common(a.slice(0,x),b.slice(0,y))+common(a.slice(x+best),b.slice(y+best)):0}
const nums=s=>(s.match(/\d+(?=단지|차|블럭|블록|bl)/g)||[]).map(Number).sort((a,b)=>a-b).join();
let IDX;function index(){IDX=new Map();for(const r of REC){const k=D.sd[r[2]];let l=IDX.get(k);if(!l)IDX.set(k,l=[]);const q=nz(r[0]),dg=D.dg[r[4]].split(' ');l.push({r,k:q,m:nums(q),g:D.sg[r[3]].replace(/^(.+)시 (.+구)$/,'$1$2'),dg:dg.map(x=>x.replace(/\d가$/,'')),w:roads(r[9])})}}
function match(j){const key=j.r.replace(/\s/g,'')+'|'+j.n.replace(/\s/g,'');if(!window.__force&&Object.hasOwn(JD.known,key)&&!j.g)return JD.known[key];if(/상가|상업시설|지식산업|물류|빌딩|센터$|병원|본사|호텔|프라자|플라자|테크노|비즈|타워오피스|오피스텔/.test(j.n)&&!/아파트/.test(j.n)&&!/오피스텔/.test(j.n))return -1;if(/더몰$|^[가-힣]{2,3}동$|인근|근처|^\S+[동구]\s*아파트$|블라인드/.test(j.n))return -1;if(!IDX)index();
 const m=j.r.match(/^(\S+)\s*([^(]*)/);if(!m)return -1;const L=IDX.get(SDN[m[1]])||[],sg=m[2].trim().replace(/시(?=.+구$)/,'').replace(/[시군]+$/,''),h=+(((j.s||'').match(/\d[\d,]*/)||['0'])[0].replace(/,/g,'')),k=nz(j.n),w=roads(j.r),nk=nums(k),op=/오피스텔/.test(j.n);let b=null,bs=0,b2=0;if(k.length<2)return -1;const txt=j.r+' '+j.t+' '+j.n,em=j.r.match(/[가-힣]+(?:읍|면)(?=[\s)\/,]|$)/g)||[];
 for(const c of L){const g=sg&&(c.g.startsWith(sg)||m[1]==='세종'),q=[...w].some(x=>c.w.has(x));if(!g&&!q)continue;let s=2*common(k,c.k)/(k.length+c.k.length);const inc=k.length>=4&&c.k.length>=4&&(k.includes(c.k)||c.k.includes(k));if(inc)s=Math.max(s,.85);
  const hh=h&&Math.abs(c.r[1]-h)<=Math.max(3,h*.02),dn=c.dg.some(x=>x.length>1&&txt.includes(x));let t=s+(g?.25:-.15)+(hh?.3:0)+(q?.6:0)+(dn?.12:0);if(nk!==c.m)t-=(nk&&c.m)?.35:.06;if(em.length&&!em.some(x=>c.dg.includes(x)))t-=.2;if(op&&!/오피스텔/.test(c.r[0]))t-=h&&!hh?.6:.2;if(h&&!hh&&c.r[1]&&(h/c.r[1]>1.6||c.r[1]/h>1.6))t-=.2;
  if(t>bs){b2=bs;bs=t;b=c}else if(t>b2)b2=t}
 window.__last=[bs,b2];if(!b)return -1;return bs>=1.17||(bs>=1.0&&bs-b2>=.12&&2*common(k,b.k)/(k.length+b.k.length)>=.6&&(k.includes(b.k)||b.k.includes(k)||2*common(k,b.k)/(k.length+b.k.length)>=.8))?b.r.id:-1}
const G2=/^(기전직|시설기사|전기직|전기기사|설비직\(영선\))$/;
function kinds(j){const g=j.g||'',t=j.t,k=[];if(/블라인드됨/.test(t))return k;const u=t.replace(/[가-힣]*\s*[(（]\s*(기전|전기|시설|설비)\s*[)）]\s*과장/g,'').replace(/(기전|시설|전기|설비|기술|관리|소방|기계|영선)\s*과장/g,'');
 if(/과장/.test(g)||/과장/.test(t))k.push('gwajang');
 if(G2.test(g)||(/^(기타|관리주임|)$/.test(g)&&/기전|시설\s*(주임|기사|직|대리|반장|팀)|전기\s*(주임|기사|직)|영선|기관\s*(주임|기사)/.test(u))||(/과장/.test(g)&&/(기전|시설|전기)\s*(주임|직원|반장|대리|기사(?!\s*(필|자격|이상|선임)))/.test(u)))k.push('gijeon');
 if(g==='경리(회계)'||/경리|회계/.test(t))k.push('gyeongri');
 if(g==='서무직'||/서무/.test(t))k.push('seomu');return k}
