const order='RNABQKBCNR',side=p=>!p?0:p===p.toUpperCase()?1:-1,kind=p=>p.toUpperCase().replace('T','C'),own=(k,t)=>t===1?k:k.toLowerCase(),sq=i=>'abcdefghij'[i%10]+(1+Math.floor(i/10)),rank=i=>Math.floor(i/10)
function initial(){return {b:[...order+'P'.repeat(10),...Array(40).fill(''),...'p'.repeat(10)+order.toLowerCase()],t:1,rights:[0,9,70,79],ep:-1,quiet:0}}
function pseudo(s,i,attack=false){
 const b=s.b,p=b[i],t=side(p),k=kind(p),x=i%10,y=rank(i),out=[]
 function step(dx,dy,repeat=false){
 for(let n=1;n<10;n++){
 let X=x+n*dx,Y=y+n*dy,j=Y*10+X
 if(X<0||X>9||Y<0||Y>7)break
 if(attack||side(b[j])!==t)out.push({i,j})
 if(b[j]||!repeat)break
 }}
 if(k==='P'){
 for(let d of [-1,1])if(x+d>=0&&x+d<10){
 let j=i+t*10+d
 if(attack||side(b[j])===-t)out.push({i,j})
 else if(j===s.ep&&b[j-t*10]===own('P',-t))out.push({i,j,take:j-t*10})
 }
 let j=i+t*10
 if(!attack&&!b[j]){out.push({i,j});if(y===(t===1?1:6)&&!b[j+t*10])out.push({i,j:j+t*10})}
 return out
 }
 for(let a of [-1,1]){
 if('KQRC'.includes(k)){step(a,0,k!='K');step(0,a,k!='K')}
 for(let d of [-1,1]){
 if('KQBA'.includes(k))step(a,d,k!='K')
 if('NAC'.includes(k)){step(a,2*d);step(2*a,d)}
 }}
 if(k==='K'&&!attack&&i===(t===1?5:75)&&!check(s,t)){
 for(let d of [-1,1]){
 let rook=i+(d===1?4:-5)
 if(!s.rights.includes(rook)||b[rook]!==own('R',t))continue
 let ok=true
 for(let j=i+d;j!==rook;j+=d)if(b[j]||(Math.abs(j-i)<=3&&check(apply(s,{i,j}),t)))ok=false
 if(ok)out.push({i,j:i+3*d,rook,to:i+2*d})
 }}
 return out
}
function check(s,t=s.t){
 let j=s.b.indexOf(own('K',t))
 return s.b.some((p,i)=>side(p)===-t&&pseudo(s,i,true).some(m=>m.j===j))
}
function apply(s,m,choice='Q'){
 let {i,j,rook,to}=m,b=s.b.slice(),p=b[i],t=side(p),pawn=kind(p)==='P',cap=m.take??j,home=t===1?0:70
 let quiet=pawn||b[cap]?0:s.quiet+1
 b[i]=b[cap]='';b[j]=pawn&&[0,7].includes(rank(j))?own(choice==='C'?'T':choice,t):p
 if(rook!=null){b[to]=b[rook];b[rook]=''}
 return {b,t:-t,rights:s.rights.filter(r=>r!==i&&r!==j&&!(kind(p)==='K'&&r>=home&&r<home+10)),ep:pawn&&Math.abs(i-j)===20?(i+j)/2:-1,quiet}
}
function legal(s,i){return side(s.b[i])===s.t?pseudo(s,i).filter(m=>kind(s.b[m.j])!=='K'&&!check(apply(s,m),s.t)):[]}
const canMove=s=>s.b.some((p,i)=>legal(s,i).length)
function key(s){
 let ep=s.ep!==-1&&s.b.some((p,i)=>kind(p)==='P'&&legal(s,i).some(m=>m.take!=null))?s.ep:-1
 return s.b.map(p=>p||'.').join('')+'|'+s.t+'|'+s.rights.join()+'|'+ep
}
function resolve(s,history){
 let t=s.t,h=s.b.indexOf(own('C',t)),king=s.b.indexOf(own('K',t))
 if(!canMove(s)&&check(s)&&h>=0){
 s.b[king]='';s.b[h]=own('K',t);s.heir=h;s.quiet=0;s.ep=-1;s.rights=s.rights.filter(r=>side(s.b[r])!==t)
 }
 if(!canMove(s))s.end=check(s)?{winner:-t,why:'将死'}:{winner:0,why:'无子可动'}
 else if(s.b.filter(Boolean).length===2)s.end={winner:0,why:'只剩双王'}
 else if(s.quiet>=100)s.end={winner:0,why:'连续 100 步无动兵、吃子或继位'}
 else if(history.filter(a=>key(a)===key(s)).length>=2)s.end={winner:0,why:'三次重复局面'}
 return s
}
