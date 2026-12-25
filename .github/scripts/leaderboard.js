/* Handles join and leave issues, then refreshes scores. The person is whoever opened the issue, never what the text says.
   Issue text is untrusted: only a year, an AI level from 0 to 5 and two handles are read, each against a strict pattern. */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),root=path.join(__dirname,'../..');
const{REPO,rate,calendarStats}=require(path.join(root,'score.js')),FILE=path.join(root,'leaderboard.json');
const repo=process.env.GITHUB_REPOSITORY||REPO,token=process.env.GITHUB_TOKEN,H={authorization:`Bearer ${token}`,accept:'application/vnd.github+json','user-agent':'wrapup-leaderboard'};
async function api(p,method='GET',body){const r=await fetch('https://api.github.com'+p,{method,headers:H,body:body&&JSON.stringify(body)});if(!r.ok)throw new Error(`${method} ${p}: ${r.status}`);return r.status==204?null:r.json()}
const Q=`query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){login databaseId contributionsCollection(from:$from,to:$to){contributionCalendar{weeks{contributionDays{date contributionCount}}}}repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC,orderBy:{field:PUSHED_AT,direction:DESC}){nodes{stargazerCount pushedAt createdAt primaryLanguage{name}}}}}`;
/* REST search on purpose: with the Actions token, GraphQL search returns 0 for other repositories. Spaced out to stay under 30 a minute. */
let last=0;async function merged(login,year){const w=last+2200-Date.now();if(w>0)await new Promise(r=>setTimeout(r,w));last=Date.now();const r=await api(`/search/issues?per_page=1&q=${encodeURIComponent(`author:${login} type:pr is:merged is:public merged:${year}-01-01..${year}-12-31`)}`);if(r.incomplete_results)throw new Error(`incomplete search for ${login}`);return r.total_count}
async function stats(login,year){const today=new Date().toISOString().slice(0,10),r=await api('/graphql','POST',{query:Q,variables:{login,from:`${year}-01-01T00:00:00Z`,to:`${year}-12-31T23:59:59Z`}}),u=r.data&&r.data.user;
 if(!u)throw new Error(`no data for ${login}`);let cal;try{const c=await fetch(`https://github-contributions-api.jogruber.de/v4/${login}?y=${year}`,{signal:AbortSignal.timeout(15000)});if(c.ok)cal=(await c.json()).contributions}catch{}
 /* same public calendar as the page, so both show one score. GitHub's own API is the backup. */
 const days=(cal||u.contributionsCollection.contributionCalendar.weeks.flatMap(w=>w.contributionDays).map(d=>({date:d.date,count:d.contributionCount}))).filter(d=>d.date.startsWith(year+'-')&&d.date<=today),repos=u.repositories.nodes;
 const s={...calendarStats(days),merged:await merged(login,year),stars:repos.reduce((a,x)=>a+x.stargazerCount,0),languages:new Set(repos.filter(x=>x.pushedAt&&x.pushedAt.slice(0,4)>=String(year)&&x.createdAt.slice(0,4)<=String(year)&&x.primaryLanguage).map(x=>x.primaryLanguage.name)).size},q=rate(s);
 return{id:u.databaseId,login:u.login,score:q.score,level:q.level,contributions:s.contributions,days:s.days,streak:s.streak,merged:s.merged,stars:s.stars,badges:q.badges.slice(0,3),updated:new Date().toISOString()}}
function parse(issue){const now=new Date().getUTCFullYear(),t=String(issue.title||''),b=String(issue.body||'').slice(0,2000),m=/^\s*(join|leave) leaderboard(?:\s+(\d{4}))?\s*$/i.exec(t);if(!m)return null;const get=(k,re)=>{const x=new RegExp(`^${k}:[ \\t]*(${re})[ \\t]*\\r?$`,'im').exec(b);return x?x[1]:''};
 const year=+(m[2]||now);return{action:m[1].toLowerCase(),year,ok:year==now||year==now-1,ai:+get('ai','[0-5]')||0,linkedin:get('linkedin','[A-Za-z0-9%_-]{2,100}'),instagram:get('instagram','[A-Za-z0-9._]{1,30}')}}
async function main(){const db=JSON.parse(fs.readFileSync(FILE,'utf8')),done=[],fresh=new Set;
 for(let page=1;page<=5;page++){const list=await api(`/repos/${repo}/issues?state=open&sort=created&direction=asc&per_page=100&page=${page}`);for(const i of list){if(i.pull_request)continue;const p=parse(i);if(!p)continue;const id=i.user.id;
   if(p.action=='leave'){for(const y in db.seasons)db.seasons[y]=db.seasons[y].filter(e=>e.id!=id);done.push([i.number,'You are off the leaderboard. Your old entry can still be seen in this repository\'s history.']);continue}
   if(!p.ok){done.push([i.number,`Only this year and last year are open. ${p.year} is not.`]);continue}
   try{const e=await stats(i.user.login,p.year);if(!e.contributions){done.push([i.number,`I found no public contributions for ${p.year}, so there is no score yet. If your work is private, turn on private contributions on your GitHub profile and open a new issue.`]);continue}
    Object.assign(e,{ai:p.ai,linkedin:p.linkedin,instagram:p.instagram});const L=db.seasons[p.year]=(db.seasons[p.year]||[]).filter(x=>x.id!=e.id);L.push(e);fresh.add(p.year+':'+e.id);done.push([i.number,e,p.year])}catch(err){console.error(err.message)}}
  if(list.length<100)break}
 /* refresh the entries that have waited longest */
 const old=Object.entries(db.seasons).filter(([y])=>+y>=new Date().getUTCFullYear()-1).flatMap(([y,L])=>L.map(e=>[y,e])).filter(([y,e])=>!fresh.has(y+':'+e.id)&&Date.now()-Date.parse(e.updated)>20*36e5).sort((a,b)=>a[1].updated<b[1].updated?-1:1).slice(0,150);
 for(const[y,e]of old)try{Object.assign(e,await stats(e.login,y))}catch(err){console.error(err.message);e.updated=new Date().toISOString()}
 for(const y in db.seasons)db.seasons[y].sort((a,b)=>b.score-a.score||b.days-a.days||b.contributions-a.contributions);
 if(!done.length&&!old.length){console.log('nothing to do');return}
 db.updated=new Date().toISOString();fs.writeFileSync(FILE,JSON.stringify(db,null,1)+'\n');
 if(process.env.DRY_RUN){console.log(JSON.stringify(done));return}
 const git=(...a)=>execFileSync('git',a,{cwd:root,stdio:'inherit'});git('config','user.name','github-actions[bot]');git('config','user.email','41898282+github-actions[bot]@users.noreply.github.com');git('add','leaderboard.json');git('commit','-m','Update leaderboard');git('pull','--rebase');git('push');
 /* answer only after the new list is saved */
 for(const[n,x,y]of done){const m=typeof x=='string'?x:`You are number ${db.seasons[y].findIndex(e=>e.id==x.id)+1} of ${db.seasons[y].length} for ${y}, with ${x.score} points. To leave, open an issue titled "Leave leaderboard".`;try{await api(`/repos/${repo}/issues/${n}/comments`,'POST',{body:m});await api(`/repos/${repo}/issues/${n}`,'PATCH',{state:'closed'})}catch(err){console.error(err.message)}}}
module.exports={parse,stats};if(require.main===module)main().catch(e=>{console.error(e);process.exit(1)});
