'use strict';
const $=id=>document.getElementById(id);
const body=$('body'),paper=$('paper'),title=$('title');
const images=new Map();
let timer,uid=0,replaceId=null,revision=0;
function message(text){
  clearTimeout(timer);$('message').textContent=text;
  timer=setTimeout(()=>$('message').textContent='',4000);
}
function load(example){
  revision++;images.clear();replaceId=null;
  title.value=example?'山间有信':'';
  body.value=example?'# 入山\n清晨六点，第一班车把我放在山脚。路边的茶摊刚刚生火，老板递给我一杯热茶，指了指远处的石阶。\n\n> 雨停以后，先听见山，再看见山。\n\n# 听泉\n拐过一片竹林，泉水沿着青石往下走。我关掉耳机，站在桥头等了好一会儿，才听出流水里还藏着一声鸟鸣。\n\n# 留白\n回来的路上，我把手机收进口袋。今天最想带回去的，是**这一小段安静**。':'';
  render();$('scroll').scrollTop=0;
}
function change(example){
  if((body.value||title.value)&&!confirm(example?'用示例替换当前内容和图片？':'清空标题、正文和图片？'))return;
  load(example);title.focus();
}
$('sample').onclick=()=>change(true);
$('clear').onclick=()=>change(false);
themes.forEach((t,i)=>$('theme').add(new Option(t.name,i)));
for(const i of [0,1,2,4,6,7,8,9]){
  const b=document.createElement('button'),t=themes[i];
  b.setAttribute('aria-label',t.name);b.title=t.name;b.dataset.theme=i;
  b.style.background='linear-gradient(135deg,'+t.colors[0]+' 50%,'+t.colors[2]+' 50%)';
  b.onclick=()=>{$('theme').value=i;render()};
  $('swatches').append(b);
}
function escapeText(s){
  return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
}
function format(s){
  return escapeText(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
}
function render(){
  const theme=themes[+$('theme').value], [p,ink,accent]=theme.colors;
  const variant=$('layout').selectedIndex;
  const size=Number($('size').value);
  for(const b of $('swatches').children)b.setAttribute('aria-pressed',String(b.dataset.theme===$('theme').value));
  $('count').textContent=body.value.replace(/\s/g,'').length+' 字';
  let html='<section style="overflow-wrap:anywhere;background:'+p+';color:'+ink+';font-size:'+size+'px;line-height:1.92;padding:30px 23px;font-family:system-ui,sans-serif">';
  html+='<section style="text-align:'+(variant===1?'left':'center')+';padding:0 0 14px">';
  html+='<section style="width:130px;margin:'+(variant===1?'0':'0 auto')+'"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 140" width="130" height="114" style="display:block">'+theme.art+'</svg></section>';
  if(title.value.trim())html+='<h1 style="margin:12px 0;font:700 1.8em/1.5 serif;letter-spacing:.08em;color:'+ink+'">'+escapeText(title.value)+'</h1>';
  html+='</section>';
  let order=0;
  for(const row of body.value.split('\n')){
    const s=row.trim();if(!s)continue;
    const marker=s.match(/^\[图片(\d+)\]$/);
    if(marker&&images.has(marker[1])){
      html+='<img data-key="'+marker[1]+'" style="display:block;width:100%;height:auto;margin:18px 0" alt="插图 '+marker[1]+'" src="'+images.get(marker[1])+'">';
    }else if(/^#{1,3}\s/.test(s)){
      const decoration=['border-top:2px solid '+accent+';padding-top:12px','border-left:4px solid '+accent+';padding-left:12px','border:1px solid '+ink+';padding:8px;text-align:center;border-radius:5px'][variant];
      order++;
      html+='<h2 style="margin:24px 0 12px;font:700 1.27em/1.6 serif;color:'+ink+';'+decoration+'">'+(variant===1?String(order).padStart(2,'0')+'　':'')+format(s.replace(/^#+\s+/,''))+'</h2>';
    }else if(s.startsWith('>')){
      html+='<section style="border-left:3px solid '+accent+';padding:6px 15px;margin:20px 0;background:rgba(128,128,128,.09);font-family:serif">'+format(s.slice(1).trim())+'</section>';
    }else html+='<p style="margin:12px 0;line-height:1.92;text-align:justify">'+format(s)+'</p>';
  }
  // All author text passes through escapeText. SVG strings only come from the local motif library.
  paper.innerHTML=html+'</section>';
  $('save').disabled=$('copy').disabled=!title.value.trim()&&!body.value.trim();
}
function splice(text,select=false){
  const start=body.selectionStart;
  body.setRangeText(text,start,body.selectionEnd,'end');
  if(select)body.setSelectionRange(start,start+text.length);
  body.focus();render();
}
function prefix(sign){
  const pos=body.value.lastIndexOf('\n',body.selectionStart-1)+1;
  const end=body.selectionEnd;
  body.setRangeText(sign,pos,pos);
  body.focus();body.setSelectionRange(end+sign.length,end+sign.length);render();
}
$('section').onclick=()=>prefix('# ');
$('quote').onclick=()=>prefix('> ');
$('bold').onclick=()=>splice('**'+(body.value.slice(body.selectionStart,body.selectionEnd)||'重点文字')+'**',true);
for(const node of [title,body,$('theme'),$('layout'),$('size')])node.oninput=render;
$('add').onclick=()=>{replaceId=null;$('file').click()};
paper.onclick=e=>{if(e.target.tagName==='IMG'){replaceId=e.target.dataset.key;$('file').click()}};
$('file').onchange=async e=>{
  const file=e.target.files[0],id=replaceId,rev=revision;
  e.target.value='';if(!file)return;
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>6*1024*1024)return message('请选择 6 MB 以内的 JPG、PNG 或 WebP 图片');
  if(!id&&images.size>=12)return message('本页最多载入 12 张图片，点击已有图片可替换');
  try{
    const bitmap=await createImageBitmap(file);
    if(rev!==revision){bitmap.close();return}
    const canvas=document.createElement('canvas'),ratio=Math.min(1,1500/Math.max(bitmap.width,bitmap.height));
    canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
    const key=id||String(++uid);
    images.set(key,canvas.toDataURL('image/webp',.9));
    if(!id)splice('\n[图片'+key+']\n');else render();
    const el=paper.querySelector('img[data-key="'+key+'"]');
    if(el&&matchMedia('(min-width:751px)').matches)$('scroll').scrollTop+=el.getBoundingClientRect().top-$('scroll').getBoundingClientRect().top-35;
    message(id?'图片已替换，正文保持不变':'已插入，删除对应的 [图片编号] 即可移除');
  }catch{message('无法读取这张图片，请换一张再试')}
};
$('save').onclick=()=>{
  const source='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escapeText(title.value)+'</title><body style="max-width:620px;margin:0 auto">'+paper.innerHTML+'</body></html>';
  const url=URL.createObjectURL(new Blob([source],{type:'text/html;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='纸序图文.html';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
};
$('copy').onclick=async()=>{
  try{
    await navigator.clipboard.write([new ClipboardItem({
      'text/html':new Blob([paper.innerHTML],{type:'text/html'}),
      'text/plain':new Blob([paper.innerText],{type:'text/plain'})
    })]);message('图文已复制，请在目标编辑器粘贴并核对');
  }catch{
    const r=document.createRange();r.selectNodeContents(paper);
    getSelection().removeAllRanges();getSelection().addRange(r);
    let ok=false;try{ok=document.execCommand('copy')}catch{}
    message(ok?'已复制，请粘贴并核对格式':'已选中图文，请手动复制或导出 HTML');
  }
};
load(true);
