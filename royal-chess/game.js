const $=id=>document.getElementById(id), modal=$('modal'), names={C:'王子',A:'公主',K:'王',Q:'后',B:'象',R:'车',N:'马',P:'兵'},who=t=>t===1?'思远':'老爸',team=t=>t===1?'白':'黑',drawPiece=p=>icon(own(kind(p),side(p)))
const saveKey='royal-1.3'
let hist=[initial()],selected=-1,options=[],flip=false,had=false,local=true
try{let state=JSON.parse(localStorage.getItem(saveKey));if(state?.hist?.length){hist=state.hist;flip=state.flip;had=true}}catch{}
const now=()=>hist[hist.length-1]
function save(){try{localStorage.setItem(saveKey,JSON.stringify({hist,flip}));had=true}catch{local=false}}
function home(){$('game').hidden=true;$('home').hidden=false;$('start').textContent=now().end?'查看终局':had?'继续对弈':'开始对弈'}
function enter(){$('home').hidden=true;$('game').hidden=false;render();if(now().end)result()}
function fresh(){hist=[initial()];flip=false;save();enter()}
function popup(title,body,buttons=[]){
 modal.innerHTML=(title?'<h2>'+title+'</h2>':'')+body
 for(let [label,fn,style] of buttons){let btn=document.createElement('button');btn.className=style||'';btn.textContent=label;btn.onclick=()=>{modal.close();if(fn)fn()};modal.appendChild(btn)}
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function confirmAction(title,text,go){popup(title,'<p>'+text+'</p>',[['确认',go,'gold'],['取消']])}
function player(t){
 let s=now(),active=!s.end&&s.t===t
 return '<div class="player '+(active?'active':'')+'"><i class="dot '+(t<0?'black':'')+'"></i><strong>'+who(t)+'</strong><small>'+team(t)+'方</small><span>'+(s.b.includes(own('C',t))?'可继位':hist.some(a=>a.heir!=null&&a.t===t)?'已继位':'无继承人')+'</span><em>'+(active?'● 走棋中':'')+'</em></div>'
}
function render(i=-1){
 let s=now(),t=s.t,checked=check(s);selected=i;options=i<0?[]:legal(s,i)
 $('top').innerHTML=player(flip?1:-1);$('bottom').innerHTML=player(flip?-1:1)
 let html=''
 for(let a=0;a<80;a++){
  let j=flip?rank(a)*10+9-a%10:70-rank(a)*10+a%10,p=s.b[j],m=options.find(q=>q.j===j),xy=sq(j)
  let cls=['cell',(j%10+rank(j))%2?'':'sea',s.last?.includes(j)?'last':'',j===i?'chosen':'',m?'go'+(p||m.take!=null?' take':''):'',checked&&p===own('K',t)?'danger':''].join(' ')
  html+='<button data-id="'+j+'" class="'+cls+'" aria-label="'+xy+(p?team(side(p))+names[kind(p)]:'')+'">'+(p?drawPiece(p):'')+(a%10===0?'<b>'+xy[1]+'</b>':'')+(a>=70?'<i>'+xy[0]+'</i>':'')+(p.toUpperCase()==='T'?'<u>升</u>':'')+'</button>'
 }
 $('board').innerHTML=html
 $('status').textContent=s.end?(s.end.winner?who(s.end.winner)+'获胜':'和棋')+' · '+s.end.why:(checked?'将军！请解将　':'')+(i<0?(s.heir!=null?'新王已在 '+sq(s.heir)+' 继位 · ':'')+'轮到'+who(t)+'走棋':names[kind(s.b[i])]+' '+sq(i)+' · '+(options.length?'点标记移动或吃子':'没有合法走法'))
 $('undo').disabled=hist.length===1
 $('last').textContent=(local?'':'本机无法存档 · ')+(s.note||'白方先行 · 选择一枚棋子')
}
function play(m,c){
 let s=now(),p=s.b[m.i],a=resolve(apply(s,m,c),hist)
 a.last=[m.i,m.j];a.note=who(s.t)+' · '+names[kind(p)]+' '+sq(m.i)+(s.b[m.j]||m.take!=null?' × ':' → ')+sq(m.j)+(m.rook!=null?' 易位':'')+(m.take!=null?' 过路兵':'')+(c?' 升为'+names[c]:'')+(a.heir!=null?' · '+who(a.t)+'继位':'')
 hist.push(a);save();render()
 if(a.end)result()
 else if(a.heir!=null)popup('王子继位','<p>'+who(a.t)+'的王子在 '+sq(a.heir)+' 原地加冕。<br>新王只能走一格，仍由'+who(a.t)+'走棋。'+(check(a)?'请立即解将！':'')+'</p>',[['继续对弈',null,'gold']])
}
$('board').onclick=e=>{
 let btn=e.target.closest('button'),s=now();if(!btn||s.end)return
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
function finish(winner,why){hist.push({...now(),end:{winner,why},note:why,heir:null});save();render();result()}
$('start').onclick=enter
$('flip').onclick=()=>{flip=!flip;save();render()}
$('undo').onclick=()=>{if(hist.length>1){hist.pop();save();render()}}
$('record').onclick=()=>popup('对局棋谱','<article>'+ (hist.slice(1).map((a,i)=>'<p>'+(i+1)+'　'+a.note+'</p>').join('')||'还没有走棋。')+'</article>',[['返回棋盘',null,'gold']])
$('more').onclick=()=>popup('对局选项','',[
 ...(now().end?[['查看结果',result,'gold']]:[['提议和棋',()=>confirmAction('双方和棋',who(-now().t)+'，同意和棋吗？',()=>finish(0,'双方同意和棋')),'outline'],['认输',()=>confirmAction(who(now().t)+'认输','确认后由'+who(-now().t)+'获胜。',()=>finish(-now().t,who(now().t)+'认输')),'outline']]),
 ['重新开局',()=>confirmAction('重新开局','当前对局和棋谱将被清除。',fresh),'outline'],['返回棋盘']])
function rules(){
 let lines=['王子 · 沿横竖线走，或跳马步。','公主 · 沿斜线走，或跳马步。','王 · 向任意方向走一格，不能走入攻击范围。','后 · 横、竖、斜走任意格。','车 · 横、竖走任意格。','象 · 斜走任意格。','马 · 两格再转一格，可以越子。','兵 · 直进一格，首次可进两格，斜前方吃子。']
 popup('皇家国际象棋 · V1.3','<article>思远执白先行，老爸执黑。同屏轮流下棋。点棋子再点绿点移动，红圈表示可吃。每步只选一种走法，沿线不能越子。'+lines.map((l,i)=>'<div class="row">'+icon('CAKQRBNP'[i])+l+'</div>').join('')+`
 <p><b>王位继承</b>　被将军必须解将。将死时若初始王子尚在，移除老王，王子在原格变为王，仍由该方走。若新王也被将死或没有继承人，对方获胜。每方只能继位一次。</p>
 <p><b>王车易位</b>　点王再点 c 或 i 列，车到 d 或 h 列。只限未动过的初始王和对应初始车。两者间无棋子，王的起点、途经格和终点均安全。</p>
 <p><b>过路兵与升变</b>　对方兵首次走两格到己方兵旁，紧接一步可斜进到它经过的格子吃掉它。兵到底线必须换成后、车、象、马、王子或公主。标“升”的王子不能继位。</p>
 <p><b>和棋</b>　未受将却无合法着法、双方同意、仅剩双王、同一局面出现三次或连续 100 步无动兵、吃子或继位。</p>
 <p><b>本机存档</b>　每步自动保存到当前浏览器。清理网站数据会删除棋局。iPhone 用 Safari 打开后，可通过分享菜单添加到主屏幕。</p></article>`,[['知道了',null,'gold']])
}
home()
if(location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
