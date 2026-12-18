const $=id=>document.getElementById(id),tabs=document.querySelectorAll('nav button');
let filter=0,saved=new Set(),temporary=false;
try{saved=new Set(JSON.parse(localStorage.getItem('agent.daily.v1')||'[]'))}catch{temporary=true}
function show(){
  const term=$('q').value.trim().toLowerCase(),list=$('items');
  list.replaceChildren();
  tabs.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===filter)));
  for(const [date,title,url,desc] of records){
    const paper=url.startsWith('https://arxiv.org/');
    if($('date').value&&date!==$('date').value)continue;
    if(!(title+' '+desc).toLowerCase().includes(term))continue;
    if((filter===1&&!paper)||(filter===2&&paper)||(filter===3&&!saved.has(url)))continue;
    const item=document.createElement('article');
    item.innerHTML='<small></small><div class="line"><h2><a target="_blank" rel="noopener noreferrer"></a></h2><button></button></div><p></p>';
    item.querySelector('small').textContent=date+(paper?'　/　论文':'　/　开源');
    const link=item.querySelector('a');link.href=url;link.textContent=title+' ↗';
    item.querySelector('p').textContent=desc;
    const star=item.querySelector('button');
    star.textContent=saved.has(url)?'★ 已收藏':'☆ 收藏';star.setAttribute('aria-pressed',String(saved.has(url)));
    star.onclick=()=>{
      if(saved.has(url))saved.delete(url);else saved.add(url);
      try{localStorage.setItem('agent.daily.v1',JSON.stringify([...saved]))}catch{temporary=true}
      show();
    };
    list.append(item);
  }
  $('n').textContent=(list.children.length?'找到 '+list.children.length+' 条':'暂无匹配内容，换个筛选条件试试')+'　·　已收藏 '+saved.size+' 条'+(temporary?'（仅当前页面）':'');
}
tabs.forEach((button,i)=>button.onclick=()=>{filter=i;show()});
$('q').oninput=$('date').onchange=show;show();
