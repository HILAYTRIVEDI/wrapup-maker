/* One scoring rule, used by the page and by the leaderboard check, so both always agree.
   It measures public GitHub activity in one year. It does not measure skill. */
const REPO='HILAYTRIVEDI/wrapup-maker';
const LEVELS=[[0,'Casual','#9aa5a7'],[150,'Steady','#dfe3dc'],[350,'Strong','#0b5a57'],[600,'Elite','#ff5b3a'],[850,'Legend','#f7df3e']];
const AI_LEVELS=['','AI explorer','AI user','AI power user','AI builder','AI expert'];
const RULES=[['Contributions',350,s=>Math.sqrt(s.contributions/4000)],['Active days',250,s=>s.days/300],['Merged pull requests',200,s=>Math.sqrt(s.merged/200)],['Longest streak',100,s=>s.streak/60],['Stars',100,s=>Math.log10(1+s.stars)/4]];
function rate(s){
 const parts=RULES.map(([n,max,f])=>[n,Math.round(max*Math.min(1,Math.max(0,f(s)||0))),max]),score=parts.reduce((a,p)=>a+p[1],0);
 let level=1;LEVELS.forEach((l,i)=>{if(score>=l[0])level=i+1});
 const top=(v,steps,f)=>{let k=-1;steps.forEach((x,i)=>{if(v>=x)k=i});return k<0?null:{tier:k,name:f(steps[k])}};
 const badges=[top(s.streak,[7,30,100],n=>`${n}-day streak`),top(s.days,[50,100,250],n=>`${n} active days`),top(s.best,[25,50,100],n=>`${n} in a day`),top(s.merged,[10,50,100],n=>`${n} PRs merged`),top(s.stars,[10,100,1000],n=>`${n} stars`),top(s.languages,[3,5,8],n=>`${n} languages`)].filter(Boolean).sort((a,b)=>b.tier-a.tier).map(b=>b.name);
 return{score,level,name:LEVELS[level-1][1],next:LEVELS[level]?LEVELS[level][0]-score:0,nextName:LEVELS[level]?LEVELS[level][1]:'',parts,badges}}
/* days: [{date,count}] */
function calendarStats(days){let run=0,streak=0,active=0,total=0,best=0;for(const d of[...days].sort((a,b)=>a.date<b.date?-1:1)){total+=d.count;best=Math.max(best,d.count);if(d.count){active++;run++;streak=Math.max(streak,run)}else run=0}return{contributions:total,days:active,streak,best}}
if(typeof module!='undefined')module.exports={REPO,LEVELS,AI_LEVELS,RULES,rate,calendarStats};
