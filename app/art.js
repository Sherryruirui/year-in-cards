/* The framed edition retains its original 600 × 840 master. Metallic areas are painted into a separate plate. */
window.PrintArt = (function () {
  'use strict';
  const W=600,H=840, serif='"Songti SC","STSong","SimSun",Georgia,serif';
  const themes=[
    {name:'珠母银',en:'Nacre',base:'#efebe7',ink:'#443d4b',metal:'#ab9fae',shine:'#faf7ff',stock:'#d8d0d9',desc:'乳白珠母纸 · 银线浅浮雕'},
    {name:'鎏金夜色',en:'Nocturne',base:'#172339',ink:'#f1dfae',metal:'#b2955c',shine:'#ffe5a8',stock:'#24324d',desc:'午夜蓝纸 · 香槟金拱框'},
    {name:'热敏镭射',en:'Afterimage',base:'#e0e2db',ink:'#202728',metal:'#87969b',shine:'#d3ffef',stock:'#cbd7d6',desc:'热敏黑墨 · 光栅镭射箔'}
  ].concat(CollectorEditions.themes,Imprints.themes);
  function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  function line(c,points,color,width){c.beginPath();points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=color;c.lineWidth=width;c.stroke();}
  function text(c,s,x,y,size,color,font,align,max){c.fillStyle=color;c.font=size+'px '+font;c.textAlign=align||'center';c.fillText(s,x,y,max||560);}
  function diamond(c,x,y,sz,color){c.fillStyle=color;c.beginPath();c.moveTo(x,y-sz);c.quadraticCurveTo(x+1,y-1,x+sz*.76,y);c.quadraticCurveTo(x+1,y+1,x,y+sz);c.quadraticCurveTo(x-1,y+1,x-sz*.76,y);c.quadraticCurveTo(x-1,y-1,x,y-sz);c.fill();}
  function corners(c,t,k,color) {
    for(let a=0;a<4;a++){
      c.save();c.translate(a%2?W:0,a>1?H:0);c.scale(a%2?-1:1,a>1?-1:1);
      if(k===0){c.strokeStyle=color;c.lineWidth=1.8;
        for(let i=0;i<4;i++){const off=i*4;c.beginPath();c.moveTo(22+off,92-off);c.bezierCurveTo(29+off,52,51,52,89-off,22+off);c.bezierCurveTo(56,43+off,49,33,22+off,92-off);c.stroke();}
        diamond(c,33,33,9,color);diamond(c,50,49,4,color);
      }else if(k===1){for(let j=0;j<4;j++)line(c,[[20+j*5,88],[20+j*5,24+j*5],[88,24+j*5]],color,1.5);diamond(c,51,52,13,color);}
      else {for(let j=0;j<8;j++)line(c,[[16+j*4,22],[16+j*4,38+(j%3)*5]],color,1.8);}
      c.restore();
    }
    c.strokeStyle=color;c.lineWidth=1.25;c.strokeRect(13,13,W-26,H-26);c.strokeRect(18,18,W-36,H-36);
  }
  function silverwork(ctx,metal){
    // An engraved shell above the photograph, with two mirrored acanthus leaves.
    ctx.save();ctx.translate(300,65);
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1);ctx.strokeStyle=metal;ctx.lineWidth=2.1;
      for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(4,-5+i*2);ctx.bezierCurveTo(23,-24+i*4,34,7+i*3,60,-9+i*2);ctx.bezierCurveTo(45,8,27,11,10,2+i);ctx.stroke();}
      ctx.restore();
    }
    ctx.fillStyle=metal;ctx.beginPath();ctx.moveTo(0,-14);ctx.quadraticCurveTo(19,-1,0,15);ctx.quadraticCurveTo(-19,-1,0,-14);ctx.fill();ctx.restore();
  }
  function aperture(c,k,inset){
    const x=38+inset,y=64+inset,w=524-inset*2,b=695-inset;
    c.beginPath();
    if(k===1){c.moveTo(x,b);c.lineTo(x,y+176);c.bezierCurveTo(x+4,y+90,180,y+8,300,y-13);c.bezierCurveTo(420,y+8,600-x-4,y+90,600-x,y+176);c.lineTo(600-x,b);}
    else if(k===0){const r=32;c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w-r+1,y+r-1,x+w,y+r);c.lineTo(x+w,b-r);c.quadraticCurveTo(x+w-r,b-r,x+w-r,b);c.lineTo(x+r,b);c.quadraticCurveTo(x+r,b-r,x,b-r);c.lineTo(x,y+r);c.quadraticCurveTo(x+r,y+r,x+r,y);}
    else {c.rect(x,y,w,b-y);}
    c.closePath();
  }
  function thermal(original){
    const scale=Math.min(1,640/Math.max(original.width,original.height)),out=canvas(Math.max(1,Math.round(original.width*scale)),Math.max(1,Math.round(original.height*scale)));
    const c=out.getContext('2d');c.drawImage(original,0,0,out.width,out.height);
    const px=c.getImageData(0,0,out.width,out.height),p=px.data,pattern=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    for(let y=0,i=0;y<out.height;y++)for(let x=0;x<out.width;x++,i+=4){const lum=.299*p[i]+.587*p[i+1]+.114*p[i+2],ink=lum/255>(pattern[(y%4)*4+x%4]+.5)/16;
      p[i]=ink?226:35;p[i+1]=ink?226:42;p[i+2]=ink?213:44;}
    c.putImageData(px,0,0);return out;
  }
  function photo(c,m,p,k){
    if(k===2&&!p.thermal)p.thermal=thermal(p.im);
    const im=k===2?p.thermal:p.im;
    c.save();aperture(c,k,1);c.clip();c.fillStyle=themes[k].stock;c.fillRect(34,44,532,655);
    const x=38,y=k===1?53:64,w=524,h=695-y;
    const print=(left,top,width,height)=>{
      c.drawImage(im,left,top,width,height);
      m.save();aperture(m,k,1);m.clip();m.fillStyle='#00ff00';m.fillRect(left,top,width,height);m.restore();
    };
    if(p.full){
      // Keep group photos inside the narrowest portion of the ornamental aperture.
      const pad=k===1?18:7,top=k===1?180:pad;
      const s=Math.min((w-2*pad)/im.width,(h-top-pad)/im.height);
      print(x+(w-im.width*s)/2,y+top+(h-top-pad-im.height*s)/2,im.width*s,im.height*s);
    }else{
      const s=Math.max(w/im.width,h/im.height)*(p.zoom||1);
      print(x+(w-im.width*s)*p.x,y+(h-im.height*s)*p.y,im.width*s,im.height*s);
    }c.restore();
  }
  function photoPrint(p, art, mask) {
    const c=art.getContext('2d'), m=mask.getContext('2d'), k=p.style;
    if(k===2 && !p.thermal)p.thermal=thermal(p.im);
    const im=k===2?p.thermal:p.im;
    const pad=7, width=art.width-2*pad, height=art.height-2*pad;
    const scale=p.full ? Math.min(width/im.width,height/im.height) :
      Math.max(width/im.width,height/im.height)*(p.zoom||1);
    const w=im.width*scale, h=im.height*scale;
    const x=pad+(width-w)*(p.full?.5:p.x), y=pad+(height-h)*(p.full?.5:p.y);
    CardPatterns.paper(c,k);
    m.fillStyle='#606060';m.fillRect(0,0,art.width,art.height);
    // Mount a wide photo on the same stock. The visible ends echo the reverse.
    if(p.full && (height-h>34 || width-w>34)){
      CardPatterns.back(c,m,k);
      c.fillStyle=themes[k].base;c.fillRect(x-6,y-6,w+12,h+12);
    }
    c.save();c.beginPath();c.rect(pad,pad,width,height);c.clip();
    c.drawImage(im,x,y,w,h);c.restore();
    m.fillStyle='#00ff00';m.fillRect(Math.max(pad,x),Math.max(pad,y),Math.min(w,width),Math.min(h,height));
    [c,m].forEach((ctx,i)=>{
      ctx.strokeStyle=i?'#ddd':themes[k].shine;ctx.lineWidth=1.5;
      ctx.strokeRect(3.5,3.5,art.width-7,art.height-7);
      CardPatterns.stamp(ctx,k,art.width-38,art.height-40,!!i);
    });
  }
  function make(p,back,seq,total){
    if(back){
      const wide=LandscapePrint.isWide(p),framed=!wide&&p.style<3&&p.layout==='frame';
      return ReverseDies.make(wide?850:framed?W:550,wide?550:framed?H:850,p.style);
    }
    if(p.style>=6)return Imprints.make(p,back,seq);
    if(LandscapePrint.isWide(p)){
      if(!back&&p.style===2&&!p.thermal)p.thermal=thermal(p.im);
      return LandscapePrint.make(p,back,seq,p.style===2?p.thermal:p.im,themes[p.style]);
    }
    if(p.style>=3)return CollectorEditions.make(p,back,seq);
    const k=p.style,t=themes[k],framed=p.layout==='frame';
    const art=framed?canvas(W,H):canvas(550,850),mask=canvas(art.width,art.height);
    const c=art.getContext('2d'),m=mask.getContext('2d');
    if(back){CardPatterns.back(c,m,k);return {art,mask};}
    if(!framed){photoPrint(p,art,mask);CardTrim.finish(c,m,k,false,seq,p.date);return {art,mask};}
    c.fillStyle=t.base;c.fillRect(0,0,W,H);m.fillStyle='black';m.fillRect(0,0,W,H);
    const wash=c.createLinearGradient(0,0,W,H);wash.addColorStop(0,'rgba(255,255,255,.18)');wash.addColorStop(.48,'rgba(255,255,255,0)');wash.addColorStop(1,'rgba(61,45,71,.10)');c.fillStyle=wash;c.fillRect(0,0,W,H);
    for(let i=0;i<3200;i++){const x=(i*167.49)%W,y=(i*i*1.31+93*i)%H;c.fillStyle=i%2?'rgba(48,43,55,.045)':'rgba(255,255,255,.20)';c.fillRect(x,y,1.3,1);}
    m.fillStyle=k===2?'#505050':'#1b1b1b';m.fillRect(0,0,W,H);
    [c,m].forEach((ctx,i)=>corners(ctx,t,k,i?'white':t.metal));
    
      m.fillStyle='#000';aperture(m,k,0);m.fill();photo(c,m,p,k);
      [c,m].forEach((ctx,i)=>{for(const offset of [-5,-1,2]){aperture(ctx,k,offset);ctx.strokeStyle=i?'white':offset===-1?t.shine:t.metal;ctx.lineWidth=offset===-5?2:1.4;ctx.stroke();}});
      if(k===0){c.save();c.translate(.8,1.5);silverwork(c,'#746879');c.restore();silverwork(c,'#c1bac5');silverwork(m,'#fafafa');diamond(c,300,65,6.5,'#f9f4ef');}
      if(k===1){[c,m].forEach((ctx,i)=>{for(let j=0;j<5;j++){ctx.beginPath();ctx.arc(300,58,11+j*4,Math.PI*1.04,Math.PI*1.96);ctx.strokeStyle=i?'white':t.metal;ctx.lineWidth=1;ctx.stroke();}diamond(ctx,300,58,6,i?'white':t.shine);});}
    CardTrim.finish(c,m,k,true,seq,p.date);
    return {art,mask};
  }
  // Flat print proofs use a fixed light for contact sheets and devices without WebGL.
  function proof(front,k){
    const {art,mask}=front,w=art.width,h=art.height,cv=canvas(w,h),c=cv.getContext('2d');
    const foil=canvas(w,h),f=foil.getContext('2d');
    const pixels=mask.getContext('2d').getImageData(0,0,w,h);
    for(let n=0;n<pixels.data.length;n+=4)pixels.data[n+3]=Math.min(255,Math.max(0,pixels.data[n+1]-pixels.data[n])+pixels.data[n]*.72);
    f.putImageData(pixels,0,0);f.globalCompositeOperation='source-in';
    f.drawImage(CardFinishes.fixedLight(k),0,0,w,h);
    c.drawImage(art,0,0);c.globalCompositeOperation='screen';c.drawImage(foil,0,0);return cv;
  }
  return {themes:themes,make:make,proof:proof,canvas:canvas,text:text,serif:serif};
}());
