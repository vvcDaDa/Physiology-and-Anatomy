function icon(i){
 const d=['M5 4h14v17H5z M9 2h6v5H9z M9 13l2 2 4-4','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14','M5 3h14v18l-7-4-7 4z M12 7v4 M12 13v.5','M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v6l3 2','M12 3a9 9 0 1 0 .01 0 M12 11v5 M12 7v.5','M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z','M13 2c1 6-4 7-3 11-2 0-3-2-3-4-7 9 2 15 8 12 6-2 6-10 1-14q0 3-2 4c2-5-1-9-1-9z']
 return `<svg width="${i>4?22:18}" height="${i>4?22:18}" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d[i]}"/></svg>`
}
document.querySelector('.about').insertAdjacentHTML('afterbegin',icon(4))
const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog')
const types=['单项选择','填空题','名词解释','问答题']
const format=[
 {t:0,bio:true,n:15,p:1},
 {t:1,bio:false,n:30,p:0.5},
 {t:2,bio:true,n:5,p:3},
 {t:2,bio:false,n:5,p:3},
 {t:3,bio:true,n:4,p:5},
 {t:3,bio:false,n:2,p:5},
 {t:3,bio:false,n:1,p:10}
]
const subject=x=>x.c<=10?'生理':'解剖'
const groupLabel=x=>x.long?'解剖综合问答':x.t===1&&!x.blank?'解剖多空练习':subject(x)+types[x.t]
const rowLabel=['生理 15 × 1 分','解剖 30 空 × 0.5 分','生理 5 × 3 分 · 解剖 5 × 3 分','生理 4 × 5 分<br>解剖 2 × 5 分 ＋ 1 × 10 分']
const totalFor=t=>format.filter(f=>f.t===t).reduce((sum,f)=>sum+f.n*f.p,0)
const maxFor=(r,id)=>r.version===2?Q[id].p:[1,2,2,6][Q[id].t]
const norm=s=>s.normalize('NFKC').replace(/[\s。．.]/g,'').toLowerCase()
const chapters='全部章节 绪论 细胞的基本功能 血液 血液循环 呼吸 消化与吸收 能量代谢与体温 尿的生成与排出 感觉器官 神经生理 骨与关节 肌学 消化系统 呼吸系统 泌尿系统 心血管 眼 耳 中枢神经 周围神经'.split(' ')
const sources=['课件预测','回忆改编','拓展练习'],Q=[]
let t
for(const l of bank.trim().split(/\r?\n/)){
 if(l.startsWith('#')){t=+l[1];continue}
 if(!l.trim())continue
 let [n,q,a,...rest]=l.split('|')
 const type=t===4?1:t===5?3:t
 const p=t===4?0.5:t===5?10:[1,2,3,5][t]
 Q.push({id:Q.length,t:type,p,blank:t===4,long:t===5,aliases:t===4?[a,...rest]:[],c:parseInt(n),s:n.endsWith('*')?1:n.endsWith('+')?2:0,q,a,opts:t?[]:[a,...rest.slice(0,3)],why:rest[3]})
}
let state={wrong:[],history:[]},view=0,run,filter
try{Object.assign(state,JSON.parse(localStorage.getItem('ap26-v1')))}catch{}
function save(){try{localStorage.setItem('ap26-v1',JSON.stringify(state))}catch{$('.about').textContent='未能保存'}}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function mix(arr){let a=arr.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function paper(old){
 if(old)return Q.filter(x=>x.s===1).map(x=>x.id)
 const comprehensive=mix(Q.filter(x=>x.long))[0]
 return format.flatMap(f=>{
  if(f.p===10)return [comprehensive.id]
  const pool=mix(Q.filter(x=>x.t===f.t&&(x.c<=10)===f.bio&&x.p===f.p&&!(x.t===3&&x.c===comprehensive.c)))
  if(pool.length<f.n)throw Error('题量不足')
  const chosen=[],seen=new Set()
  for(const x of pool){
   if(!seen.has(x.c)){seen.add(x.c);chosen.push(x)}
   if(chosen.length>=Math.ceil(f.n*0.7))break
  }
  return mix(chosen.concat(pool.filter(x=>!chosen.includes(x))).slice(0,f.n)).map(x=>x.id)
 })
}
const btn=(label,action,cls='')=>`<button class="btn ${cls}" onclick="${action}">${label}</button>`
function popup(title,body){modal.innerHTML=`<div class="line"><h2>${title}</h2><button style="font-size:25px" aria-label="关闭" onclick="modal.close()">×</button></div>${body}`;modal.showModal()}
function info(){popup('资料与组卷说明',`<p>本题库面向 2026 秋季《人体解剖学与生理学》（电医）复习。依据 11 份解剖课件、11 份生理课件、《生理学重点浓缩版》和 2025 秋季回忆版整理。</p><p>回忆改编题按原线索补全题干与选项。课件预测优先选择章末思考题、复习重点与去年考点的交集及相邻知识点。拓展题用于计算迁移。仅有一届回忆材料，推荐次序不代表命中率。</p><p>新卷共 62 题，生理、解剖各 50 分。生理单选 15×1 分，解剖填空 30×0.5 分，两科名词解释各 5×3 分。问答题中，生理 4×5 分，解剖 2×5 分及 1×10 分。单选自动判分，单空题匹配标准答案或别名自动得分，其余答案对照自评。综合题的分步给分点仅供练习。2025 回忆卷保留 39 题和旧版模拟分值，原多空题仅用于回忆卷和专项练习。数据只保存在此浏览器。</p><b>公开资料对照</b><p><a target="_blank" rel="noopener" href="https://jnumed.jnu.edu.cn/_t1549/2018/0930/c7328a261108/page.psp">暨南大学 · 生理学 B（水利尿比较）</a><br><a target="_blank" rel="noopener" href="https://jcxy.jzmu.edu.cn/__local/C/F1/7F/122327E52BEB39A3EB9763E0C7C_BAE08D0C_8F4BD2.pdf?e=.pdf#page=198">锦州医科大学 · 血液循环（降压反射）</a><br><a target="_blank" rel="noopener" href="https://jwc.gzhmu.edu.cn/pub/jwc/docs/2016-11/20161104152944817253.pdf#page=124">广州医科大学 · 教学大纲（房水与输尿管）</a></p>外校材料仅用于核对考点及设问方式。没有本年度官方试题或评分标准。`)}
function go(v,k=-1){
 if(run&&!run.end&&run!==state.current&&!confirm('退出后本次专项练习不保留，确认退出？'))return
 view=v;run=null;filter={mode:0,t:k,c:0,s:-1,text:''}
 $('nav').innerHTML=['模拟考试','题库练习','错题本','考试记录'].map((s,i)=>`<button class="${i===v?'active':''}" onclick="go(${i})">${icon(i)}${s}</button>`).join('')
 if(!v)home();else if(v===3)historyPage();else library()
 window.scrollTo(0,0)
}
const picks=[
['水利尿与渗透性利尿','比较快速','第八章第 45 页连续列出饮水和糖尿病多尿，去年考过渗透性利尿。建议把两种机制放在一起比较。'],
['房水循环与眼压','写出房水','眼课件第 11、19 页与回忆卷重合。注意区分房水和泪液的去向。'],
['压力感受性反射','动脉压突然','第四章第 79 页要求掌握反射弧、过程和意义。去年考名词，今年可练习完整因果链。'],
['脑脊液循环途径','描述脑脊液','神经系统 1 第 38 页明确列为思考题，适合沿用去年的通路类问法。'],
['氧解离曲线右移','哪些因素使氧','第五章第 48 页有同主题选择题，去年为简答。复习时要能从曲线移动推断组织供氧。']]
function focusQ(i){let x=Q.find(x=>x.q.startsWith(picks[i][1]));popup(picks[i][0],`<p class="muted">${picks[i][2]}</p><p>${x.q}</p><details><summary>查看参考答案</summary>${solution(x)}</details><div class="space">${btn('练习本题','modal.close();start(['+x.id+'])','primary')}</div>`)}
function home(){
 const icons=['M5 5h14v14H5z M8 12l3 3 5-6','M4 20l5-1L20 8l-5-5L4 14z M13 5l5 5','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14','M6 2h9l4 4v16H5V2z M9 11h6M9 15h5']
 main.innerHTML=`<section class="hero"><svg class="trace" viewBox="0 0 1110 316" preserveAspectRatio="none" fill="none"><path d="M410 202H504l12-10 9 10h21l10-37 12 74 12-53 10 16h18q14-19 29 0h54m231 0h37l9-11 9 11h16l9-36 11 70 11-47 8 13h24q12-16 22 0h40" stroke="#7be9ff" stroke-width="1.6" opacity=".45"/></svg><img src="heart.svg?v=2" alt="心脏结构示意图"><div class="tag">2026 秋季 · 电医期末复习</div><h1>人体解剖学与生理学</h1><div class="stats"><span>全卷 62 题</span><span>满分 100 分</span><span>不限时</span></div>
 <div class="actions">${state.current?btn('继续答题 · '+Object.keys(state.current.answers).length+'/'+state.current.list.length,'resume()','primary'):''}${btn('随机组卷　→','start(null,false)',state.current?'':'primary')}${btn('2025 回忆卷','start(null,true)')}</div></section>
 <div class="grid"><section class="card"><div class="line"><h2>${icon(5)}试卷结构</h2><button class="link" onclick="go(1)">全部 ${Q.length} 题　›</button></div><div class="list">${types.map((name,i)=>`<button class="item" onclick="go(1,${i})"><span class="ico i${i}"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[i]}"/></svg></span><b class="structure">${name}<small>${rowLabel[i]}</small></b><span class="subtotal">${totalFor(i)} 分</span><span class="arrow">›</span></button>`).join('')}</div></section>
 <section class="card"><div class="line"><h2>${icon(6)}重点预测</h2><button class="link" onclick="info()">预测依据　›</button></div><div class="list">${picks.map(([name],i)=>`<button class="item pred" onclick="focusQ(${i})"><span class="num">0${i+1}</span><b>${name}</b><span class="pill ${i!==1&&i!==3?'hot':''}">${i===1||i===3?'解剖学':'生理学'}</span><span class="arrow">›</span></button>`).join('')}</div></section></div><footer>基于课程课件与 2025 秋季回忆卷整理 · 预测题仅供复习</footer>`
}
function solution(x){return `<div class="answer"><b>参考答案</b><p>${x.a.replace(/([②③④⑤])/g,'\n$1')+(x.aliases.length>1?'\n也可填 '+x.aliases.slice(1).join('、'):'')}</p>${x.why||''}<div class="muted space">${x.c>10?'解剖学':'生理学'} · ${chapters[x.c]} · ${sources[x.s]}</div></div>`}
function library(){
 let sel=(key,list,offset)=>`<select aria-label="${list[0]}" onchange="filter.${key}=+this.value;listing()">${list.map((v,i)=>`<option value="${i-offset}" ${filter[key]===i-offset?'selected':''}>${v}</option>`).join('')}</select>`
 main.innerHTML=`<div class="line"><h2>${view===1?'题库练习':'错题本'}</h2><div id="practice"></div></div><div class="filters">${sel('t',['全部题型',...types],1)}${sel('mode',['全部类别','生理','解剖','单空题','10 分综合题'],0)}${sel('c',chapters,0)}${sel('s',['全部来源',...sources],1)}<input type="search" placeholder="搜索题目或答案" oninput="filter.text=this.value.trim();listing()"></div><div id="list"></div>`
 listing()
}
let filtered
function listing(){
 let f=filter
 filtered=Q.filter(x=>[true,x.c<=10,x.c>10,x.blank,x.long][f.mode]&&(view!==2||state.wrong.includes(x.id))&&(f.t<0||x.t===f.t)&&(!f.c||x.c===f.c)&&(f.s<0||x.s===f.s)&&(x.q+x.a).includes(f.text))
 $('#practice').innerHTML=filtered.length?btn('随机练习 '+Math.min(10,filtered.length)+' 题','start(mix(filtered).slice(0,10).map(x=>x.id))','primary'):''
 $('#list').innerHTML=filtered.length?`<small>共 ${filtered.length} 题</small>`+filtered.map(x=>`<section class="card question"><small>${groupLabel(x)} · ${x.p} 分 · ${chapters[x.c]} · ${sources[x.s]}</small><h3>${x.q}</h3>${mix(x.opts).map((o,i)=>'<p>'+'ABCD'[i]+'. '+o+'</p>').join('')}<div class="line space"><button class="link" onclick="start([${x.id}])">练习本题</button><button onclick="toggle(${x.id},this)">${state.wrong.includes(x.id)?'移出错题本':'加入错题本'}</button></div><details class="space"><summary>查看答案</summary>${solution(x)}</details></section>`).join(''):'<div class="card">当前没有匹配的题目。'+(view===2?'交卷后，答错和自评未满分的题会收录在这里。':'')+'</div>'
}
function toggle(id,b){if(state.wrong.includes(id)){state.wrong=state.wrong.filter(i=>i!==id);b.textContent='加入错题本'}else{state.wrong.push(id);b.textContent='移出错题本'}save();if(view===2)listing()}

function start(ids,old){
 if(!ids&&state.current&&!confirm('新试卷会替换未交的整卷，继续吗？'))return
 let list=ids||paper(old)
 run={version:old?1:2,title:ids?'专项练习':old?'2025 回忆卷 · 旧版计分':'随机模拟卷',list,orders:list.map(i=>mix(Q[i].opts)),answers:{},scores:{},pos:0}
 if(!ids)state.current=run
 save();show(0)
}
function resume(){run=state.current;show(run.pos)}
function answered(j){return !!run.answers[j]?.trim()}
function mark(j,val){
 if(val.trim())run.answers[j]=val;else delete run.answers[j]
 save();panel()
}
function panel(){
 let r=run,n=r.list.length,used=Object.keys(r.answers).length,total=r.list.reduce((s,id)=>s+maxFor(r,id),0),score=Object.values(r.scores).reduce((a,b)=>a+b,0),left=n-Object.keys(r.scores).length
 $('#panel').innerHTML=`<div class="line"><h3>${r.end?'得分':'答题卡'}</h3><strong>${r.end?score+' / '+total+' 分':used+' / '+n}</strong></div>
 ${r.version===2&&r.list.length===62?'<div class="breakdown">'+['生理','解剖'].map(name=>{
 const sum=r.list.reduce((s,id,j)=>s+(subject(Q[id])===name?(r.end?r.scores[j]||0:+answered(j)):0),0)
 return '<small>'+name+' '+sum+' / '+(r.end?'50 分':name==='生理'?24:38)+'</small>'
 }).join('')+'</div>':''}
 <div class="nums">${r.list.map((id,j)=>`<button class="${j===r.pos?'now ':''}${r.end?(r.scores[j]==null?'':r.scores[j]<maxFor(r,id)?'bad':'done'):answered(j)?'done':''}" onclick="show(${j})">${j+1}</button>`).join('')}</div>
 ${r.end?(left?btn('继续自评 · 剩 '+left+' 题','show(run.list.findIndex((_,i)=>run.scores[i]==null))','primary wide'):'<p class="muted">评分完成，未满分题已加入错题本。</p>'+btn('查看记录','go(3)','wide space')):btn('提交试卷','submitPaper()','primary wide')}`
}
function show(j){
 let r=run;r.pos=j;save()
 let x=Q[r.list[j]],a=r.answers[j],p=maxFor(r,x.id)
 main.innerHTML=`<div class="line"><h2>${r.title}</h2><button class="link" onclick="leave()">${r.end?'返回记录':r===state.current?'保存并退出':'退出练习'}</button></div>
 <div class="test space"><section class="card question" style="margin:0"><div class="line"><strong>第 ${j+1} / ${r.list.length} 题</strong><span class="pill">${groupLabel(x)} · ${p} 分</span></div><h3>${x.t===2?'名词解释　':''}${x.q}</h3>
 ${x.t?(r.end?`<div style="white-space:pre-wrap;overflow-wrap:anywhere">我的答案　${esc(a||'未作答')}</div>`:`<textarea placeholder="${x.blank?'填写一个答案':'在这里填写答案…'}" oninput="mark(${j},this.value)">${esc(a)}</textarea>`):r.orders[j].map((o,i)=>`<button class="btn opt ${a===o?'selected':''}" ${r.end?'disabled':''} onclick="mark(${j},run.orders[${j}][${i}]);show(${j})">${'ABCD'[i]}　${o}</button>`).join('')}
 ${r.end?solution(x)+`<div class="space">${!answered(j)?'未作答 · 0 分':!x.t?(r.scores[j]?'回答正确 · 1 分':'回答错误 · 0 分'):'对照要点自评${x.blank&&r.scores[j]===0.5?" · 已得 0.5 分":""}<div class="actions" style="margin-top:10px">'+(p===0.5?[0,0.5]:Array.from({length:p+1},(_,i)=>i)).map(i=>btn(i+' 分','rate('+i+')',r.scores[j]===i?'selected':'')).join('')+'</div>'}</div>`:''}
 <div class="line space">${j?btn('上一题','show('+(j-1)+')'):'<span></span>'}${j<r.list.length-1?btn('下一题 →','show('+(j+1)+')','primary'):r.end?'':btn('交卷','submitPaper()','primary')}</div></section><aside class="card" id="panel"></aside></div>`
 panel();scrollTo(0,0)
}
function leave(){go(run.end?3:view)}
function updateWrong(j){
 const id=run.list[j]
 if(run.scores[j]<maxFor(run,id)){if(!state.wrong.includes(id))state.wrong.push(id)}
 else state.wrong=state.wrong.filter(i=>i!==id)
}
function rate(i){run.scores[run.pos]=i;updateWrong(run.pos);show(run.pos)}
function submitPaper(){
 let r=run,m=r.list.length-Object.keys(r.answers).length
 if(r.end||!confirm((m?'还有 '+m+' 题未答，将计 0 分。':'')+'确认交卷并查看答案？'))return
 r.end=new Date().toLocaleString('zh-CN')
 r.list.forEach((id,j)=>{let x=Q[id];if(!answered(j)||!x.t){
  r.scores[j]=answered(j)&&r.answers[j]===x.a?1:0
  updateWrong(j)
 }else if(x.blank&&x.aliases.some(a=>norm(a)===norm(r.answers[j]))){
  r.scores[j]=0.5
  updateWrong(j)
 }})
 if(state.current===r)delete state.current
 state.history.unshift(r);state.history.length=Math.min(50,state.history.length)
 save();show(0)
}
function historyPage(){
 main.innerHTML='<h2>考试记录</h2><small>当前浏览器最近 50 次交卷</small>'+ (state.history.length?state.history.map((r,i)=>{
 let left=r.list.length-Object.keys(r.scores).length
 return `<section class="card line space"><div><h3>${r.title} · ${r.list.length} 题</h3><small>${r.end}</small></div><strong>${left?'待自评 '+left+' 题':Object.values(r.scores).reduce((a,b)=>a+b,0)+' / '+r.list.reduce((s,id)=>s+maxFor(r,id),0)+' 分'}</strong>${btn(left?'继续评分':'复盘','run=state.history['+i+'];show('+(left?r.list.findIndex((_,j)=>r.scores[j]==null):0)+')')}</section>`
 }).join(''):'<div class="card space">还没有交卷记录。</div>')
}
go(0)

