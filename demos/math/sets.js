const $=id=>document.getElementById(id);
const values=id=>[...new Set($(id).value.trim().split(/[\s,，、]+/).filter(Boolean))];
const opButtons=document.querySelectorAll('#ops button'),labels=document.querySelectorAll('svg text');
const names=['A ∩ B','A ∪ B','A − B'],explanations=['两个集合里都有的元素。','至少属于一个集合的元素。','属于 A 且不属于 B 的元素。'];
let op=0,expected;
function draw(){
  const a=values('a'),b=values('b');
  const regions=[a.filter(x=>!b.includes(x)),a.filter(x=>b.includes(x)),b.filter(x=>!a.includes(x))];
  const sets=[regions[1],[...a,...regions[2]],regions[0]];
  opButtons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===op)));
  document.querySelectorAll('#areas path').forEach((el,i)=>{
    el.classList.toggle('lit',[[1],[0,1,2],[0]][op].includes(i));
    const text=regions[i].join(', ');
    labels[i+2].textContent=text.length>(i===1?5:9)?regions[i].length+' 项':text||'∅';
  });
  $('result').textContent=names[op]+' = '+(sets[op].length?'{ '+sets[op].join(', ')+' }':'∅');
  $('explain').textContent=explanations[op];
  const q=(op+1)%3;expected=sets[q].length;
  $('quiz').textContent='现在的 '+names[q]+' 里有多少个不同元素？';
  $('answer').textContent='';document.querySelector('form').reset();
}
opButtons.forEach((btn,i)=>btn.onclick=()=>{op=i;draw()});
$('a').oninput=$('b').oninput=draw;
$('swap').onclick=()=>{[$('a').value,$('b').value]=[$('b').value,$('a').value];draw()};
$('shuffle').onclick=()=>{
  for(const id of ['a','b'])$(id).value=Array.from({length:5},()=>Math.floor(Math.random()*9)+1).join(', ');
  draw();
};
document.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  $('answer').textContent=Number(e.target.elements[0].value)===expected?'答对了！共 '+expected+' 个不同元素。':'再试一次。'+explanations[(op+1)%3]+' 留意重复元素。';
};
draw();
