'use strict';
const $=id=>document.getElementById(id);
const roles=[
  {name:'失忆的列车调度员',clue:'所有时刻表都是你的笔迹。最末一行写着「只要有人记得这里，本站就不会消失」。',a:'给这座车站留下一分钟',b:'把末班车的时间拨到明天'},
  {name:'来自未来的证词收藏家',clue:'你听见一段由明天寄来的录音。四个人一起笑着，背景里传来这座车站的钟声。',a:'让全车听见这段笑声',b:'把录音留给明天的乘客'},
  {name:'最后一站的逃票诗人',clue:'你的车票上慢慢浮出一句诗。念出上半句，车会停下。念出下半句，车会穿过没有尽头的隧道。',a:'念「我们曾在这里等过彼此」',b:'念「下一程，我们去没有名字的地方」'},
  {name:'掌管重逢的站台灯长',clue:'整列车突然熄灯。掌心最后一粒火种，只够点亮一块站牌，或开往远方的一盏车头灯。',a:'点亮旧站牌',b:'点亮车头灯'}
];
const props={'怀表':'秒针在向后走','磁带':'录下了刚才没说出口的那句话','车票':'多出了第五个人的名字','提灯':'照出了玻璃里另一节车厢'};
const defaults=[
 ['阿湛','掌舵','怀表','这趟车并没有晚点。'],
 ['小鹿','观察','磁带','好像有人在等我们。'],
 ['阿澈','即兴','车票','万一我就是来查票的呢？'],
 ['知夏','守护','提灯','灯亮着，就还来得及。']
];
const traits=['掌舵','观察','即兴','守护'];
const limits=['可以提问','不向我提问','只做旁白'];
const promptText='请帮我为《浮生新戏》的四人夜车创作一张入场卡。只根据我现在主动提供的偏好，先问我想扮演的气质、随身信物和表演边界。不要翻阅历史聊天、通讯录或其他资料。不要使用任何真实姓名、隐私或其他人的经历。拟一个虚构化名和一句给同车人的原创台词，供我核对。只返回一段合法 JSON，格式为 {"化名":"河灯","气质":"观察","信物":"车票","台词":"等钟声响起再打开它。","边界":"不向我提问"}。化名限 10 字，台词限 48 字。气质只选掌舵、观察、即兴、守护之一。信物只选怀表、磁带、车票、提灯之一。边界只选可以提问、不向我提问、只做旁白之一。';
$('prompt').value=promptText;
let seats,seat=0,turn=0,votes=[],last='';
function fresh(){
  seats=defaults.map(([alias,trait,object,voice])=>({alias,trait,object,voice,limit:limits[0]}));
  votes=[];turn=0;last='';
  if($('edit').open)$('edit').close();
  clearFields();$('play').replaceChildren();$('play').hidden=true;$('lobby').hidden=false;drawSeats();
}
function el(tag,text,cls){
  const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;
}
function action(label,fn,cls='ghost'){
  const b=el('button',label,cls);b.type='button';b.onclick=fn;return b;
}
function role(person){return roles[traits.indexOf(person.trait)]}
function drawSeats(){
  $('seats').replaceChildren(...seats.map((person,i)=>{
    const b=action('',()=>edit(i),'seat');
    b.append(el('span','0'+(i+1)),el('b',person.alias),el('i',role(person).name),el('span','↗'));
    return b;
  }));
}
function clearFields(){
  for(const id of ['alias','voice','import','trait','limit','object'])$(id).value='';
  $('alert').textContent='';$('match').textContent='';$('assist').open=false;
}
function fill(person){
  for(const key of ['alias','trait','object','voice','limit'])$(key).value=person[key];
  match();
}
function match(){
  const i=traits.indexOf($('trait').value);
  const other=seats.findIndex((p,j)=>j!==seat&&p.trait===traits[i]);
  $('match').textContent='喜欢「'+traits[i]+'」的你，本局担任'+roles[i].name+'。'+(other<0?'':'确认后会和 '+seats[other].alias+' 交换角色，信物和边界跟随各自的入场卡。');
}
function edit(i,assisted=false){
  seat=i;clearFields();fill(seats[i]);
  $('editTitle').textContent='0'+(i+1)+' 号车票';
  $('assist').open=assisted;$('edit').showModal();$('edit').scrollTop=0;
}
$('invite').onclick=()=>edit(0,true);
$('close').onclick=()=>$('edit').close();
$('edit').addEventListener('close',clearFields);
$('trait').onchange=match;
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(promptText);$('alert').textContent='已复制。仅含通用提示词，没有座位信息。'}
  catch{$('prompt').focus();$('prompt').select();$('alert').textContent='请手动复制选中的提示词。'}
};
$('apply').onclick=()=>{
  try{
    const card=JSON.parse($('import').value.trim().replace(/^```(?:json)?\s*|\s*```$/gi,''));
    if(Object.keys(card).sort().join('/')!==['化名','气质','信物','台词','边界'].sort().join('/'))throw Error();
    const {'化名':alias,'气质':trait,'信物':object,'台词':voice,'边界':limit}=card;
    if(!traits.includes(trait)||!limits.includes(limit)||typeof object!=='string'||!Object.hasOwn(props,object))throw Error();
    if(typeof alias!=='string'||!alias.trim()||alias.length>10||typeof voice!=='string'||voice.length>48||/[\n\r<>]/.test(alias+voice))throw Error();
    fill({alias,trait,object,voice,limit});
    $('alert').textContent='已读入待确认内容。请核对下方五项，确认后才会入座。';
    $('import').value='';$('assist').open=false;
  }catch{$('alert').textContent='无法读入，请按提示词中的五个字段和可选值填写。也可直接手动填写。'}
};
$('approve').onclick=()=>{
  const alias=$('alias').value.trim(),trait=$('trait').value;
  if(!alias||seats.some((p,j)=>j!==seat&&p.alias===alias)){
    $('alert').textContent='请使用不同的化名。';$('alias').focus();return;
  }
  const other=seats.find(p=>p.trait===trait);
  other.trait=seats[seat].trait;
  seats[seat]={alias,trait,object:$('object').value,voice:$('voice').value.trim(),limit:$('limit').value};
  $('edit').close();drawSeats();
};
function picture(caption,title,story){
  $('lobby').hidden=true;$('play').hidden=false;
  const box=$('play');
  box.replaceChildren(el('small',caption),el('h2',title),el('p',story));
  if(innerWidth<801)$('panel').scrollIntoView({block:'start'});
  return box;
}
function passage(title,body){
  const div=el('div','','pass');div.append(el('h3',title),el('p',body));return div;
}
function play(){
  if(turn===4)return crossing();
  const p=seats[turn],r=role(p);
  const intro=last||'列车员说，只有这节车厢能决定今晚停不停站。把屏幕交给第一位乘客。';
  const box=picture('第一幕　/　0'+(turn+1)+'　共四席',p.alias+' · '+r.name,intro);
  const part=passage('你的'+p.object+props[p.object]+'。',r.clue);
  if(p.voice&&p.limit!=='只做旁白')part.append(el('p','「'+p.voice+'」'));
  box.append(part);
  if(p.limit==='只做旁白'){
    box.append(el('p','这位乘客只读旁白，无需做决定。','muted'),action('交给下一席',()=>choose(null),'primary'));
  }else{
    box.append(el('p',p.limit==='可以提问'?'可以请同伴说说想法，最终由这一席选择。':'这一席静默选择。请同伴不要追问。','muted'),
      action(r.a,()=>choose('stay')),action(r.b,()=>choose('go')));
  }
  box.append(action('跳过这一席',()=>choose(null),'quiet'));
}
function choose(v){
  const p=seats[turn];
  const named=p.alias+'的'+p.object;
  last=v==='stay'?named+'留下一点暖光。站台上出现了你们四个的影子。':
       v==='go'?named+'响了三下。窗外的铁轨向一片陌生的海延伸。':'车轮声填满了这一小段安静。';
  votes.push(v);turn++;play();
}
function crossing(){
  const margin=votes.filter(v=>v==='stay').length-votes.filter(v=>v==='go').length;
  const key=margin>0?'旧站':margin<0?'海边':'岔路';
  const options=margin>0?['一起下车，找回那一分钟','留一张字条给明天的我们']:
    margin<0?['一起去海边等天亮','请司机给旧站留一盏灯']:['去站台和过去的自己打个招呼','把第五张票寄给未来的我们'];
  const box=picture('第二幕　/　共同决定',key+'，零点前的最后一秒',last);
  box.append(passage('列车广播',margin>0?'列车停下了。车门外，四个十年前的你们正屏住呼吸。':margin<0?'铁轨穿过隧道。你们第一次闻到海风，车站已经退成一颗星。':'两条铁轨同时亮了起来。列车员把最后一枚道岔钥匙交还给车厢。'));
  box.append(el('p','用一句话商量最后一站。也可以让这趟车继续往前。','muted'));
  options.forEach((s,i)=>box.append(action(s,()=>finish(key,i,s))));
  box.append(action('跳过，听车轮声',()=>finish(key,2,'继续向前'),'quiet'));
}
function finish(key,i,choice){
  const scenes={
    '旧站':[['迟到的合照','相机自己按下快门。十年后的你们终于出现在当年那张空白的相纸上。'],['明天见','字条钻进时刻表。第二天，四个人同时想起了同一间老茶馆。']],
    '海边':[['天光第一班','海水把铁轨洗成了白色。你们脱下鞋，决定第一天谁也不问几点。'],['开往远方的灯','那盏灯越变越小，最后成了四个人口袋里，四颗温热的星星。']],
    '岔路':[['月台上的回声','你们向窗外挥手，月台上也伸出四只手。来不及说的那句话，忽然有了回声。'],['第五位乘客','十年后，一封没有落款的信送到四人桌上。里面是一张通往今夜的车票。']]
  };
  const [name,story]=i===2?['无名站','车轮又转了一圈。没有人催促你们决定，天就这样亮了。']:scenes[key][i];
  const box=picture('终幕　/　'+key,name,story);
  const summary=votes.map((v,n)=>'0'+(n+1)+' 席 · '+(!v?'留白':v==='stay'?'留住一刻':'驶向明天')).join('　');
  const card=passage('今夜的共同记忆',choice);card.append(el('p',summary,'muted'));box.append(card);
  box.append(el('p','默认不保存。四席均同意后，可下载不含化名、信物和台词的纪念票。','muted'));
  const grants=el('div','','consents');
  const save=action('下载纪念票',()=>{
    if(grants.querySelectorAll('input:checked').length!==4)return;
    const url=URL.createObjectURL(new Blob([['浮生新戏 · 不存在的夜车',name,choice,story,summary].join('\n')],{type:'text/plain;charset=utf-8'}));
    const a=el('a','');a.href=url;a.download='浮生新戏-纪念票.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
  });
  save.disabled=true;
  seats.forEach((p,n)=>{
    const l=el('label',''),cb=el('input','');cb.type='checkbox';
    cb.onchange=()=>{save.disabled=grants.querySelectorAll('input:checked').length!==4};
    l.append(cb,'0'+(n+1)+' 席同意');grants.append(l);
  });
  box.append(grants,save,action('散场并清空',fresh,'primary'));
}
$('start').onclick=play;$('demo').onclick=$('erase').onclick=fresh;
window.addEventListener('pagehide',fresh);
fresh();
