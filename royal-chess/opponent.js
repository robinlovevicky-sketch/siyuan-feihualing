// Royal Chess V1.4 · Dedicated worker, no network evaluation.
importScripts('engine.js')
const squares=Array.from({length:80},(_,i)=>i)
const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]
function ray(i,[dx,dy]){
 const result=[]
 for(let x=i%10+dx,y=rank(i)+dy;x>=0&&x<10&&y>=0&&y<8;x+=dx,y+=dy)result.push(10*y+x)
 return result
}
const rays=squares.map(i=>dirs.map(d=>ray(i,d)))
const knights=squares.map(i=>squares.filter(j=>Math.abs((i%10-j%10)*(rank(i)-rank(j)))===2))
// Reverse attack test, equivalent to engine.js's check at the search frontier.
function inCheck(s,t=s.t){
 const b=s.b,k=b.indexOf(own('K',t))
 for(const j of knights[k])if(side(b[j])===-t&&'NAC'.includes(kind(b[j])))return true
 for(let d=0;d<8;d++)for(const j of rays[k][d]){
  let p=b[j];if(!p)continue
  if(side(p)===-t){
   let a=kind(p),adj=rays[k][d][0]===j
   if((d<4?'RCQ':'BAQ').includes(a)||adj&&(a==='K'||(a==='P'&&d>=4&&rank(j)-rank(k)===t)))return true
  }
  break
 }
 return false
}
check=inCheck
const value={K:0,C:1200,T:825,A:735,Q:930,R:515,N:322,B:350,P:100}
const cost=p=>p?value[p.toUpperCase()]:0
function score(s){
 let score=0
 for(let i=0;i<80;i++){
  const p=s.b[i];if(!p)continue
  const t=side(p),x=i%10,y=t>0?rank(i):7-rank(i),mid=8-Math.abs(x-4.5)-Math.abs(y-3.5),k=kind(p)
  let v=cost(p)
  if(k==='P')v+=y*y*3+mid*3
  if('NAB'.includes(k))v+=mid*7+(y>0?15:0)
  if(k==='K')v+=y===0&&(x<=2||x>=8)?44:-y*10
  if(k==='C')v+=mid*2
  if(k==='R'||k==='Q')v+=mid
  score+=v*t
 }
 return score*s.t
}
function moves(s,onlyTakes=false){
 const list=[]
 for(let i=0;i<80;i++){
  let p=s.b[i];if(side(p)!==s.t)continue
  for(let m of pseudo(s,i)){
   const target=s.b[m.take??m.j],promo=kind(p)==='P'&&(m.j<10||m.j>=70)
   if(kind(target)==='K'||(onlyTakes&&!target&&!promo))continue
   let order=target?10000+10*cost(target)-cost(p):m.rook!=null?95:0
   if(promo)for(let c of 'QCARNB')list.push({...m,c,order:order+cost(c)+4000})
   else list.push({...m,order})
  }
 }
 return list.sort((a,b)=>b.order-a.order)
}
const stop=Symbol('deadline'),mate=100000
function choose(history,level){
 const root=history.at(-1),start=performance.now(),deadline=start+[150,480,1250,2850][level]
 const counts=new Map()
 for(const s of history){let id=key(s);counts.set(id,(counts.get(id)||0)+1)}
 const starters=moves(root).filter(m=>!check(apply(root,m),root.t))
 let nodes=0,best=starters[0],depth=0
 // Assess every mate, including an immediate second mate after succession.
 function search(s,d,alpha,beta,ply,q){
  if((++nodes&31)===0&&performance.now()>deadline)throw stop
  if(!canMove(s)){
   if(!check(s))return 0
   resolve(s,[])
   if(s.end)return s.end.winner?ply-mate:0
  }
  if(s.quiet>=100||s.b.filter(Boolean).length===2)return 0
  const id=key(s),seen=counts.get(id)||0
  if(seen>=2)return 0
  const checked=check(s),stand=score(s)-(checked?28:0)
  if(d<=0&&q<=0)return stand
  const tactical=d<=0&&!checked
  if(tactical){if(stand>=beta)return stand;alpha=Math.max(alpha,stand)}
  counts.set(id,seen+1)
  let top=tactical?stand:-Infinity
  for(const m of moves(s,tactical)){
   let a=apply(s,m,m.c)
   if(check(a,s.t))continue
   let v=-search(a,d-1,-beta,-alpha,ply+1,q-(d<=0?1:0))
   top=Math.max(top,v);alpha=Math.max(alpha,v)
   if(alpha>=beta)break
  }
  counts.set(id,seen)
  return top
 }
 for(let d=1;d<=[1,2,4,7][level];d++){
  let top=-Infinity,lead=best
  try{
   for(let m of starters){
    let v=-search(apply(root,m,m.c),d-1,-Infinity,level<2?Infinity:-top,1,[0,0,2,4][level])
    if(level<2&&Math.abs(v)<90000)v+=Math.random()*(level===0?105:23)
    m.v=v
    if(v>top){top=v;lead=m}
   }
  }catch(e){if(e!==stop)throw e;break}
  depth=d;best=lead
  starters.sort((a,b)=>a===lead?-1:b===lead?1:b.v-a.v)
  if(top>=mate-1)break
 }
 return {move:best,depth,nodes}
}
self.onmessage=({data})=>self.postMessage(choose(data.history,data.level))
