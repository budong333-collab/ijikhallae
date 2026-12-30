// 공고 제목·단지명을 단지 목록과 맞춰 단지별로 공고 날짜만 쌓습니다(지도 화면과 같은 대조 규칙).
const fs=require('fs'),path=require('path'),X=JSON.parse(fs.readFileSync(path.join(__dirname,'rec.json')));
X.r.forEach((r,i)=>r.id=i);
const {match,kinds}=new Function('D','REC','JD','window',fs.readFileSync(path.join(__dirname,'match.js'),'utf8')+';return{match,kinds}')(X,X.r,{known:X.known},{});
const DAY=864e5,num=s=>Math.round(Date.parse(s)/DAY),GAP=30,KEEP=400,memo=new Map();
function merge(l){l.sort((a,b)=>a[0]-b[0]);const o=[];for(const [a,b] of l){const q=o[o.length-1];if(q&&a-q[1]<GAP)q[1]=Math.max(q[1],b);else o.push([a,b])}return o}
function add(m,j,grade){const ks=grade==='A'?['sojang']:kinds(j);if(!ks.length)return 0;const c=grade+j.r+'|'+j.n+'|'+(j.s||'')+(grade==='A'?'':j.t);let i=memo.get(c);if(i===undefined)memo.set(c,i=match(j));if(i<0)return 0;const o=m[i]=m[i]||{},d=num(j.d);for(const k of ks)(o[k]=o[k]||[]).push([d,d]);return 1}
function tidy(m,at){const cut=num(at)-KEEP,out={};for(const i in m){const o={};for(const k in m[i]){const l=merge(m[i][k]).filter(x=>x[1]>=cut);if(l.length)o[k]=l}if(Object.keys(o).length)out[i]=o}return out}
module.exports={X,add,tidy,num,GAP};
