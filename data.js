/* Reads public GitHub data in the visitor's browser. No key, no server, no AI. */
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const WEEKDAYS=['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'];
const handle={
 github:s=>{s=s.trim().replace(/^(https?:\/\/)?(www\.)?github\.com\//i,'').replace(/^@/,'').split(/[/?#]/)[0];return /^[a-z\d](?:[a-z\d-]{0,38})$/i.test(s)?s:''},
 linkedin:s=>{s=s.trim().replace(/^(https?:\/\/)?([a-z]+\.)?linkedin\.com\/(in|company)\//i,'').replace(/^(in\/|@)/,'').split(/[/?#]/)[0];try{return decodeURIComponent(s)}catch{return s}},
 instagram:s=>s.trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i,'').replace(/^@/,'').split(/[/?#]/)[0]};
/* first sentence only, without a repeated "Name:" in front */
const brief=(d,n)=>{d=(d||'').trim();const i=d.indexOf(':');if(i>0&&nice(d.slice(0,i)).toLowerCase()==nice(n).toLowerCase())d=d.slice(i+1).trim();const m=d.match(/^.{12,}?[.!?](?=\s|$)/);d=(m?m[0]:d).replace(/\.$/,'');return d.charAt(0).toUpperCase()+d.slice(1)};
const nice=s=>s.replace(/[-_]+/g,' ').trim();
/* answers are kept for 30 minutes in this tab, because GitHub allows only 60 requests an hour */
async function getJSON(u){try{const c=JSON.parse(sessionStorage.getItem(u));if(c&&Date.now()-c.t<18e5)return c.d}catch{}const r=await fetch(u);if(r.ok){const d=await r.json();try{sessionStorage.setItem(u,JSON.stringify({t:Date.now(),d}))}catch{}return d}const e=new Error('HTTP '+r.status);e.status=r.status;e.reset=+r.headers.get('x-ratelimit-reset')||0;throw e}
function readDays(days,year){
 const today=new Date(),iso=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
 days=days.filter(d=>d.date.startsWith(year+'-')&&d.date<=iso).sort((a,b)=>a.date<b.date?-1:1);
 const o={days,total:0,active:0,best:null,streak:{n:0,a:0,b:0},month:-1,weekday:-1},M=Array(12).fill(0),WD=Array(7).fill(0);let run=0;
 days.forEach((d,i)=>{const[y,m,dd]=d.date.split('-').map(Number);d.m=m-1;d.d=dd;o.total+=d.count;if(d.count){o.active++;run++;if(run>o.streak.n)o.streak={n:run,a:i-run+1,b:i};if(!o.best||d.count>o.best.count)o.best=d}else run=0;M[m-1]+=d.count;WD[new Date(Date.UTC(y,m-1,dd)).getUTCDay()]+=d.count});
 if(o.total){o.month=M.indexOf(Math.max(...M));o.weekday=WD.indexOf(Math.max(...WD))}return o}
async function loadGitHub(login,year){
 const api='https://api.github.com';let user;
 try{user=await getJSON(`${api}/users/${login}`)}catch(e){
  if(e.status==404)throw new Error(`GitHub has no user called "${login}". Check the spelling.`);
  if(e.status==403||e.status==429)throw new Error(`GitHub limits how often one network can ask. Try again${e.reset?' after '+new Date(e.reset*1000).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):' in an hour'}.`);
  throw new Error('Could not reach GitHub. Check your connection and try again.')}
 const q=encodeURIComponent(`author:${user.login} type:pr is:merged is:public merged:${year}-01-01..${year}-12-31`);
 const[repos,cal,prs]=await Promise.allSettled([getJSON(`${api}/users/${user.login}/repos?per_page=100&sort=pushed`),getJSON(`https://github-contributions-api.jogruber.de/v4/${user.login}?y=${year}`),getJSON(`${api}/search/issues?q=${q}&per_page=1`)]);
 const notes=[],own=(repos.value||[]).filter(r=>!r.fork),used=own.filter(r=>r.pushed_at&&r.pushed_at.slice(0,4)>=year&&r.created_at.slice(0,4)<=year);
 if(!repos.value)notes.push('your repositories');if(!cal.value)notes.push('your contribution calendar');if(!prs.value)notes.push('your merged pull requests');
 const score=r=>(r.created_at.startsWith(String(year))?3:0)+Math.log2(r.stargazers_count+1)+(r.description?2:0)+(r.homepage?1:0);
 const pick=used.filter(r=>r.name.toLowerCase()!=user.login.toLowerCase()&&!/\.github\.io$/i.test(r.name)).sort((a,b)=>score(b)-score(a)).slice(0,3);
 const L={};used.forEach(r=>{if(r.language)L[r.language]=(L[r.language]||0)+1});
 return{year,partial:!repos.value||!prs.value,login:user.login,name:user.name||user.login,avatar:user.avatar_url,since:+user.created_at.slice(0,4),followers:user.followers,publicRepos:user.public_repos,stars:own.reduce((a,r)=>a+r.stargazers_count,0),merged:prs.value?prs.value.total_count:0,cal:cal.value?readDays(cal.value.contributions,year):null,languages:Object.keys(L).length,langs:Object.entries(L).sort((a,b)=>b[1]-a[1]).slice(0,4),
  builds:pick.map(r=>({name:nice(r.name),desc:brief(r.description,r.name),old:!r.created_at.startsWith(String(year)),meta:[r.language,r.stargazers_count?`${fmt(r.stargazers_count)} star${r.stargazers_count>1?'s':''}`:''].filter(Boolean).join('  /  '),img:null})),notes}}
