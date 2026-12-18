// 李将 · 2026-12-18 · GPL-3.0 · Simplified Terrarium tiles. Reuse the closest
// available ancestor tile outside the detailed region. No geocoding or tracking.
window.useLocalElevation = function(lib) {
  if(window.localElevationReady)return;
  window.localElevationReady = true;
  const levels = new Set(["4/12/6", "4/13/6", "5/25/12", "5/26/12", "6/50/24", "6/50/25", "6/51/24", "6/51/25", "6/52/24", "6/52/25", "7/101/48", "7/101/49", "7/101/50", "7/101/51", "7/102/48", "7/102/49", "7/102/50", "7/102/51", "7/103/48", "7/103/49", "7/103/50", "7/103/51", "7/104/48", "7/104/49", "7/104/50", "7/104/51", "8/203/100", "8/203/101", "8/203/102", "8/203/103", "8/203/96", "8/203/97", "8/203/98", "8/203/99", "8/204/100", "8/204/101", "8/204/102", "8/204/103", "8/204/96", "8/204/97", "8/204/98", "8/204/99", "8/205/100", "8/205/101", "8/205/102", "8/205/103", "8/205/96", "8/205/97", "8/205/98", "8/205/99", "8/206/100", "8/206/101", "8/206/102", "8/206/103", "8/206/96", "8/206/97", "8/206/98", "8/206/99", "8/207/100", "8/207/101", "8/207/102", "8/207/103", "8/207/96", "8/207/97", "8/207/98", "8/207/99", "8/208/100", "8/208/101", "8/208/102", "8/208/103", "8/208/96", "8/208/97", "8/208/98", "8/208/99"]);
  lib.addProtocol('relief', async ({url},control)=>{
    const [z,x,y]=url.slice('relief://'.length).split('/').map(Number);
    let parent=z;
    while(parent>3&&!levels.has(parent+'/'+(x>>(z-parent))+'/'+(y>>(z-parent))))parent--;
    const factor=1<<(z-parent);
    const path='assets/terrain/dem/'+parent+'/'+Math.floor(x/factor)+'/'+Math.floor(y/factor)+'.png';
    const response=await fetch(path,{signal:control.signal});
    if(!response.ok)throw new Error(path);
    if(factor===1)return {data:await response.arrayBuffer()};
    const source=await createImageBitmap(await response.blob(),{colorSpaceConversion:'none'});
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=256;
    const g=canvas.getContext('2d');
    // Terrarium uses RGB as a single number. Never interpolate its color channels.
    g.imageSmoothingEnabled=false;
    g.drawImage(source,(x%factor)*256/factor,(y%factor)*256/factor,256/factor,256/factor,0,0,256,256);
    source.close();
    const blob=await new Promise(resolve=>canvas.toBlob(resolve));
    return {data:await blob.arrayBuffer()};
  });
};
