const $=id=>document.getElementById(id), modal=$('modal'), names={C:'王子',A:'公主',K:'王',Q:'后',B:'象',R:'车',N:'马',P:'兵'},who=t=>solo?(t===1?human:'电脑'):(t===1?'思远':'老爸'),team=t=>t===1?'白':'黑',drawPiece=p=>icon(own(kind(p),side(p)))
const levels=['初级','中级','高级','大师'],players=['思远','老爸'],mem={}
let hist=[initial()],selected=-1,options=[],flip=false,local=true,solo=false,job=null
function read(k,d){try{return JSON.parse(localStorage.getItem(k))??mem[k]??d}catch{return mem[k]??d}}
function put(k,v){mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch{local=false}}
const prefs=read('royal-settings',{voice:false,warn:true,human:'思远'}),scores=read('royal-score',{})
let human=prefs.human,level=0
const now=()=>hist.at(-1),machine=()=>solo&&now().t===-1&&!now().end
const soloKey=h=>'royal-ai-'+h,duoKey='royal-1.3'
function save(){put(solo?soloKey(human):duoKey,{hist,flip,level})}
function home(){
 cancelJob()
 $('game').hidden=true;$('home').hidden=false
 let d=read(duoKey,null),a=read(soloKey(prefs.human),null)
 $('duoDesc').textContent=d?.hist.length>1&&!d.hist.at(-1).end?'继续对弈':'思远 vs 老爸'
 $('soloDesc').textContent=a&&!a.hist.at(-1).end?'继续 · '+levels[a.level]:'四档难度'
}
function enter(){
 $('home').hidden=true;$('game').hidden=false;render()
 if(now().end)result();else reply()
}
function fresh(){cancelJob();hist=[initial()];flip=false;save();enter()}
function startSolo(h,l,resume=false){
 human=prefs.human=h;put('royal-settings',prefs);level=l;solo=true
 if(resume){let a=read(soloKey(h),null);hist=a.hist;flip=a.flip;enter()}
 else fresh()
}
function setup(h=prefs.human,l=read(soloKey(h),{})?.level??0){
 const a=read(soloKey(h),null),mid=a&&a.hist.length>1&&!a.hist.at(-1).end
 const desc=['练习走法，电脑偶尔失误','留意吃子和反击','多步搜索，计算连续交换','更长时间思考，寻找战术机会']
 popup('人机对弈','<div class="chooser"><small>选择执白的棋手</small><div class="people">'+players.map(n=>'<button aria-pressed="'+(n===h)+'">'+n+'</button>').join('')+'</div><small>选择电脑难度</small><div class="levels">'+levels.map((n,i)=>'<button aria-pressed="'+(l===i)+'"><i>'+('◆'.repeat(i+1))+'</i>'+n+'</button>').join('')+'</div><p>'+desc[l]+'</p></div>',[
 ...(mid?[['继续上局 · '+levels[a.level],()=>startSolo(h,a.level,true),'gold']]:[]),
 [mid?'新开一局 · '+levels[l]:'开始对弈',()=>mid?confirmAction('新开一局','将替换'+h+'未下完的人机棋局。',()=>startSolo(h,l)):startSolo(h,l),mid?'outline':'gold'],
 ['返回首页']])
 modal.querySelectorAll('.people button').forEach((b,i)=>b.onclick=()=>setup(players[i]))
 modal.querySelectorAll('.levels button').forEach((b,i)=>b.onclick=()=>setup(h,i))
}
function tally(delta){
 let s=now()
 if(!solo||!s.end||delta<0&&!s.counted)return
 let id=human+level,arr=scores[id]??=[0,0,0],index=1-s.end.winner
 arr[index]=Math.max(0,arr[index]+delta);s.counted=delta>0
 put('royal-score',scores)
}
function stats(h=prefs.human){
 const rows=levels.map((n,i)=>scores[h+i]||[0,0,0]),tot=rows.reduce((a,b)=>a.map((v,i)=>v+b[i]),[0,0,0])
 popup('人机战绩','<div class="people">'+players.map(n=>'<button aria-pressed="'+(n===h)+'">'+n+'</button>').join('')+'</div><table><thead><tr><th>难度</th><th>胜</th><th>和</th><th>负</th></tr></thead><tbody>'+rows.concat([tot]).map((a,i)=>'<tr><th>'+(levels[i]||'合计')+'</th>'+a.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table><small>只统计本机已结束的人机棋局</small>',[['返回',null,'gold']])
 modal.querySelectorAll('.people button').forEach((b,i)=>b.onclick=()=>stats(players[i]))
}
function announce(msg){
 if(!msg||!prefs.voice||!window.speechSynthesis)return
 try{speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(msg);u.lang='zh-CN';u.rate=.95;speechSynthesis.speak(u)}catch{}
}
function popup(title,body,buttons=[]){
 modal.innerHTML=(title?'<h2>'+title+'</h2>':'')+body
 for(let [label,fn,style] of buttons){let btn=document.createElement('button');btn.className=style||'';btn.textContent=label;btn.onclick=()=>{modal.close();if(fn)fn()};modal.appendChild(btn)}
 cancelJob();if(!modal.open)modal.showModal();modal.scrollTop=0
}
function confirmAction(title,text,go){popup(title,'<p>'+text+'</p>',[['确认',go,'gold'],['取消']])}
function player(t){
 let s=now(),active=!s.end&&s.t===t
 return '<div class="player '+(active?'active':'')+'"><i class="dot '+(t<0?'black':'')+'"></i><strong>'+who(t)+'</strong><small>'+(solo&&t<0?levels[level]:team(t)+'方')+'</small><span>'+(s.b.includes(own('C',t))?'可继位':hist.some(a=>a.heir!=null&&a.t===t)?'已继位':'无继承人')+'</span><em>'+(active?(machine()?'思考中':'● 走棋中'):'')+'</em></div>'
}
function render(i=-1){
 let s=now(),t=s.t,checked=check(s);selected=i;options=i<0?[]:legal(s,i)
 $('top').innerHTML=player(flip?1:-1);$('bottom').innerHTML=player(flip?-1:1)
 let html=''
 const risk=new Set()
 if(prefs.warn&&!s.end&&!machine())s.b.forEach((p,j)=>{
  if(side(p)===-t)for(const m of pseudo(s,j,true))if(side(s.b[m.j])===t)risk.add(m.j)
 })
 for(let a=0;a<80;a++){
  let j=flip?rank(a)*10+9-a%10:70-rank(a)*10+a%10,p=s.b[j],m=options.find(q=>q.j===j),xy=sq(j)
  let cls=['cell',risk.has(j)?'risk':'',(j%10+rank(j))%2?'':'sea',s.last?.includes(j)?'last':'',j===i?'chosen':'',m?'go'+(p||m.take!=null?' take':''):'',checked&&p===own('K',t)?'danger':''].join(' ')
  html+='<button data-id="'+j+'" class="'+cls+'" aria-label="'+xy+(p?team(side(p))+names[kind(p)]:'')+'">'+(p?drawPiece(p):'')+(a%10===0?'<b>'+xy[1]+'</b>':'')+(a>=70?'<i>'+xy[0]+'</i>':'')+(p.toUpperCase()==='T'?'<u>升</u>':'')+'</button>'
 }
 $('board').innerHTML=html
 $('status').textContent=s.end?(s.end.winner?who(s.end.winner)+'获胜':'和棋')+' · '+s.end.why:(checked?'将军！请解将　':'')+(i<0?(s.heir!=null?'新王已在 '+sq(s.heir)+' 继位 · ':'')+'轮到'+who(t)+'走棋':names[kind(s.b[i])]+' '+sq(i)+' · '+(options.length?'点标记移动或吃子':'没有合法走法'))
 if(machine())$('status').textContent=levels[level]+'电脑正在思考…'
 $('hint').hidden=!solo;$('flip').hidden=solo
 $('hint').disabled=machine()||!!s.end
 $('undo').disabled=hist.length===1
 $('last').textContent=(local?'':'本机无法存档 · ')+(s.note||'白方先行 · 选择一枚棋子')
}
function play(m,c){
 cancelJob()
 let s=now(),p=s.b[m.i],a=resolve(apply(s,m,c),hist)
 a.last=[m.i,m.j];a.note=who(s.t)+' · '+names[kind(p)]+' '+sq(m.i)+(s.b[m.j]||m.take!=null?' × ':' → ')+sq(m.j)+(m.rook!=null?' 易位':'')+(m.take!=null?' 过路兵':'')+(c?' 升为'+names[c]:'')+(a.heir!=null?' · '+who(a.t)+'继位':'')
 hist.push(a);tally(1);save();render()
 announce(a.end?(a.end.winner?who(a.end.winner)+'获胜':'和棋'):a.heir!=null?'王子继位':check(a)?'将军':'')
 if(a.end)result()
 else if(a.heir!=null)popup('王子继位','<p>'+who(a.t)+'的王子在 '+sq(a.heir)+' 原地加冕。<br>新王只能走一格，仍由'+who(a.t)+'走棋。'+(check(a)?'请立即解将！':'')+'</p>',[['继续对弈',null,'gold']])
 else reply()
}
$('board').onclick=e=>{
 let btn=e.target.closest('button'),s=now();if(!btn||s.end||machine())return
 cancelJob()
 let i=Number(btn.dataset.id),m=options.find(o=>o.j===i)
 if(!m)return render(i!==selected&&side(s.b[i])===s.t?i:-1)
 if(kind(s.b[m.i])==='P'&&[0,7].includes(rank(i))){
 popup('兵升变','<small>升变的王子没有继承权</small><div id="promote"></div>',[['取消']])
 for(let c of 'QRBNCA'){let b=document.createElement('button');b.innerHTML=icon(own(c,s.t))+names[c];b.onclick=()=>{modal.close();play(m,c)};$('promote').appendChild(b)}
 }else play(m)
}
const crown=`<svg id="crown" viewBox="0 0 240 165"><defs><linearGradient id="au" x2="1" y2=".6"><stop stop-color="#b36712"/><stop offset=".34" stop-color="#fff5a8"/><stop offset=".62" stop-color="#eca327"/><stop offset=".88" stop-color="#ffe990"/><stop offset="1" stop-color="#b2650f"/></linearGradient></defs><g stroke="#ffdc71" stroke-width="3" fill="url(#au)"><path d="M37 118L13 43Q76 105 120 14Q163 105 227 43L203 118Z"/><rect x="36" y="125" width="168" height="19" rx="8"/><circle cx="13" cy="42" r="9"/><circle cx="227" cy="42" r="9"/><circle cx="120" cy="14" r="11"/><path d="M120 59L137 84L120 108L103 84Z" fill="#9e1225"/><path d="M120 60V85L104 84Z" fill="#ff6871" stroke="none"/><circle cx="62" cy="95" r="7" fill="#19469d"/><circle cx="178" cy="95" r="7" fill="#19469d"/></g></svg>`
function result(){
 let {winner,why}=now().end
 popup('',(winner?crown+'<h1>WIN！</h1><h2>'+who(winner)+'获胜</h2>':'<h2>和棋</h2>')+'<p>'+why+'</p>',[['再来一局',fresh,'gold'],['查看棋盘']])
}
function finish(winner,why){hist.push({...now(),end:{winner,why},note:why,heir:null,manual:true});tally(1);save();render();announce(winner?who(winner)+'获胜':'和棋');result()}
function cancelJob(){
 if(!job)return
 clearTimeout(job.timer);clearTimeout(job.guard);job.worker?.terminate()
 job=null
}
function reply(){if(machine()&&!modal.open&&!$('game').hidden&&!job)think(false)}
function think(hint){
 if(job||now().end||hint===machine())return
 const s=now(),token=job={},started=performance.now()
 if(hint){render();$('status').textContent='正在分析棋局…'}
 function deliver(move){
  if(token!==job||now()!==s)return
  clearTimeout(token.guard);token.worker?.terminate()
  const choices=s.b.flatMap((p,i)=>legal(s,i))
  let m=choices.find(a=>a.i===move?.i&&a.j===move?.j)||choices[0]
  if(!m){cancelJob();return}
  const choice=kind(s.b[m.i])==='P'&&(m.j<10||m.j>=70)?move?.c||'Q':undefined
  token.timer=setTimeout(()=>{
   if(job!==token||now()!==s)return
   cancelJob()
   if(!hint){play(m,choice);return}
   render(m.i)
   $('board').querySelector('[data-id="'+m.j+'"]').classList.add('suggest')
   $('status').textContent='建议'+names[kind(s.b[m.i])]+' '+sq(m.i)+' → '+sq(m.j)+(choice?' 升为'+names[choice]:'')
  },Math.max(0,(hint?120:560)-(performance.now()-started)))
 }
 function fallback(){
  if(token!==job)return
  let best=-Infinity,move
  for(let m of s.b.flatMap((p,i)=>legal(s,i))){
   let a=resolve(apply(s,m),hist),v=a.end?a.end.winner*s.t*1000:(' PNBRATQC'.indexOf((s.b[m.take??m.j]||' ').toUpperCase())+Number(check(a))+Math.random())
   if(v>best){best=v;move=m}
  }
  deliver(move)
 }
 try{
  token.worker=new Worker('./opponent.js')
  token.worker.onmessage=e=>deliver(e.data.move)
  token.worker.onerror=fallback
  token.guard=setTimeout(fallback,6500)
  token.worker.postMessage({history:hist,level:hint?2:level})
 }catch{fallback()}
}
modal.addEventListener('close',()=>{if(!modal.open)reply()})
$('solo').onclick=()=>setup()
$('start').onclick=()=>{
 solo=false;const d=read(duoKey,null);hist=d?.hist||[initial()];flip=d?.flip||false;enter()
}
function rotate(){cancelJob();flip=!flip;save();render();reply()}
$('flip').onclick=rotate
$('hint').onclick=()=>think(true)
$('undo').onclick=()=>{
 if(hist.length<2)return
 cancelJob();tally(-1)
 let last=hist.pop()
 if(solo&&!last.manual&&now().t<0&&hist.length>1)hist.pop()
 save();render();reply()
}
$('record').onclick=()=>popup('对局棋谱','<article>'+ (hist.slice(1).map((a,i)=>'<p>'+(i+1)+'　'+a.note+'</p>').join('')||'还没有走棋。')+'</article>',[['返回棋盘',null,'gold']])
function toggle(k){
 if(k==='voice'&&!window.speechSynthesis){popup('语音不可用','<p>当前浏览器不支持语音播报。</p>',[['返回',more]]);return}
 prefs[k]=!prefs[k];put('royal-settings',prefs)
 if(k==='voice'){if(prefs.voice)announce('语音播报已开启');else speechSynthesis.cancel()}
 render();more()
}
function more(){
 const loser=solo?1:now().t
 popup(solo?'人机对弈 · '+levels[level]:'双人对弈','',[
 ...(now().end?[['查看结果',result,'gold']]:[
 ...(!solo?[['提议和棋',()=>confirmAction('双方和棋',who(-now().t)+'，同意和棋吗？',()=>finish(0,'双方同意和棋')),'outline']]:[]),
 ['认输',()=>confirmAction(who(loser)+'认输','确认后由'+who(-loser)+'获胜。',()=>finish(-loser,who(loser)+'认输')),'outline']]),
 ...(solo?[['翻转棋盘',rotate,'outline']]:[]),
 ['危险提醒 · '+(prefs.warn?'开':'关'),()=>toggle('warn'),'outline'],
 ['语音播报 · '+(prefs.voice?'开':'关'),()=>toggle('voice'),'outline'],
 ['重新开局',()=>confirmAction('重新开局','当前对局和棋谱将被清除。',fresh),'outline'],
 ['返回棋盘']])
}
$('more').onclick=more
function rules(){
 let lines=['王子 · 沿横竖线走，或跳马步。','公主 · 沿斜线走，或跳马步。','王 · 向任意方向走一格，不能走入攻击范围。','后 · 横、竖、斜走任意格。','车 · 横、竖走任意格。','象 · 斜走任意格。','马 · 两格再转一格，可以越子。','兵 · 直进一格，首次可进两格，斜前方吃子。']
 popup('皇家国际象棋 · V1.4','<article>人机模式由你执白，电脑执黑。双人模式由思远执白，老爸执黑。白方先走。点棋子再点绿点移动，红圈表示可吃。每步只选一种走法，沿线不能越子。'+lines.map((l,i)=>'<div class="row">'+icon('CAKQRBNP'[i])+l+'</div>').join('')+`
 <p><b>王位继承</b>　被将军必须解将。将死时若初始王子尚在，移除老王，王子在原格变为王，仍由该方走。若新王也被将死或没有继承人，对方获胜。每方只能继位一次。</p>
 <p><b>王车易位</b>　点王再点 c 或 i 列，车到 d 或 h 列。只限未动过的初始王和对应初始车。两者间无棋子，王的起点、途经格和终点均安全。</p>
 <p><b>过路兵与升变</b>　对方兵首次走两格到己方兵旁，紧接一步可斜进到它经过的格子吃掉它。兵到底线必须换成后、车、象、马、王子或公主。标“升”的王子不能继位。</p>
 <p><b>和棋</b>　未受将却无合法着法、双方同意、仅剩双王、同一局面出现三次或连续 100 步无动兵、吃子或继位。</p>
 <p><b>对弈助手</b>　人机模式点「提示」查看建议，青色框标出落点。红色小三角表示己方棋子处于敌方攻击范围，包括被牵制的敌子。可在「更多」切换危险提醒和语音。悔棋会回到上次自己走棋之前。</p>
 <p><b>本机存档</b>　每步自动保存到当前浏览器。清理网站数据会删除棋局。iPhone 用 Safari 打开后，可通过分享菜单添加到主屏幕。</p></article>`,[['知道了',null,'gold']])
}
home()
if(location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
