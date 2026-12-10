/* Original drawings for three collectible editions. All motifs are painted on
   the print plate so they stay on the card as it turns. */
window.CollectorEditions = (function(){
  'use strict';
  const themes=[
    {name:'星糖贴纸',en:'Sugar Star',base:'#d7eef6',ink:'#554563',metal:'#a099bd',shine:'#fff9fc',stock:'#e3f5fa',finish:0},
    {name:'午夜票根',en:'After Hours',base:'#211f35',ink:'#f2eaf7',metal:'#a79fc2',shine:'#fafaff',stock:'#242738',finish:2},
    {name:'花笺手帐',en:'Field Notes',base:'#fbf3df',ink:'#535543',metal:'#a59a74',shine:'#fff7db',stock:'#f2ead7',finish:1}
  ];
  const tau=Math.PI*2;
  function grad(c,x,y,X,Y,colors){
    const g=c.createLinearGradient(x,y,X,Y);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
  }
  function oval(c,x,y,rx,ry,fill,stroke,angle=0){
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}
  }
  function box(c,x,y,w,h,r){
    r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);
    c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
  }
  function path(c,pts,fill,stroke){
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}
  }
  function star(c,x,y,r,rotation=0,plate=false,small=false){
    c.save();c.translate(x,y);c.rotate(rotation);
    const tint=small?['#fff4cb','#f4c476','#cb8f97']:['#fffcff','#ffb8d9','#d784bb','#c7c6f9'];
    const pts=[];
    for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,v=i%2?.5*r:r;pts.push([v*Math.cos(a),v*Math.sin(a)]);}
    c.lineJoin='round';c.lineWidth=r*.16;
    if(!plate){c.save();c.translate(r*.035,r*.07);path(c,pts,'#9c7a9b','rgba(80,56,90,.30)');c.restore();}
    path(c,pts,plate?'#777':grad(c,-r,-r,r*.55,r,tint),plate?'#777':'#fffafc');
    c.save();c.clip();
    for(let i=0;i<10;i++){
      const ridge=i%2===0;
      path(c,[[0,-r*.04],pts[i],pts[(i+1)%10]],plate?(ridge?'#949494':'#646464'):
        ridge?'rgba(255,255,255,.28)':'rgba(100,54,112,.11)');
    }
    c.restore();c.lineWidth=r*.025;path(c,pts,null,plate?'#aaa':'#ad89a3');
    c.lineCap='round';c.beginPath();c.moveTo(-r*.19,-r*.44);c.quadraticCurveTo(-r*.10,-r*.72,0,-r*.85);
    c.strokeStyle=plate?'#eee':'#fffcf8';c.lineWidth=r*.055;c.stroke();c.restore();
  }
  function sparkle(c,x,y,r,color){
    c.fillStyle=color;c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+1,y-1,x+r*.65,y);
    c.quadraticCurveTo(x+1,y+1,x,y+r);c.quadraticCurveTo(x-1,y+1,x-r*.65,y);
    c.quadraticCurveTo(x-1,y-1,x,y-r);c.fill();
  }
  function flower(c,x,y,r,plate=false){
    c.save();c.translate(x,y);
    for(let i=0;i<7;i++){c.rotate(tau/7);c.lineWidth=r*.035;oval(c,0,-r*.50,r*.29,r*.51,plate?'#525252':'#fffbeb',plate?'#777':'#b8ad93');}
    for(let j=0;j<7;j++){c.rotate(tau/7);c.strokeStyle=plate?'#aaa':'#e0cfaa';c.lineWidth=r*.02;
      c.beginPath();c.moveTo(0,-r*.31);c.quadraticCurveTo(r*.05,-r*.59,-r*.025,-r*.85);c.stroke();}
    oval(c,0,0,r*.29,r*.29,plate?'#aaa':grad(c,-r*.2,-r*.2,r*.2,r*.23,['#f8d682','#d9a94e','#bd8847']));
    for(let j=0;j<12;j++){const a=j*2.40,rad=r*.071*Math.sqrt(j);oval(c,Math.cos(a)*rad,Math.sin(a)*rad,r*.025,r*.022,plate?'#bbb':'#f4d89a');}c.restore();
  }
  function sprig(c,x,y,size,angle,plate=false){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
    c.strokeStyle=plate?'#777':'#69795b';c.lineWidth=2.5;c.beginPath();c.moveTo(0,7);c.bezierCurveTo(0,-33,-16,-82,6,-143);c.stroke();
    for(let i=0;i<5;i++){const yy=-12-i*23, xx=i>3?0:-4;c.lineWidth=1;
      const side=i%2?1:-1;oval(c,xx+side*9,yy-4,16,5,plate?'#555':'#9da184',plate?'#666':'#708264',-side*.66);}
    flower(c,7,-145,22,plate);c.restore();
  }
  function checks(c,x,y,w,h,step,color){
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=color;
    for(let i=x;i<x+w;i+=step*2)c.fillRect(i,y,step,h);
    for(let i=y;i<y+h;i+=step*2)c.fillRect(x,i,w,step);c.restore();
  }
  function tape(c,x,y,w,angle,plate=false){
    c.save();c.translate(x,y);c.rotate(angle);const pts=[[1,0],[w,0],[w-3,8],[w,14],[w-3,20],[w,28],[0,28],[3,20],[0,13],[3,7]];
    path(c,pts,plate?'#252525':'rgba(236,207,176,.85)');
    c.clip();checks(c,0,0,w,28,6,plate?'#292929':'rgba(174,103,93,.25)');
    for(let i=0;i<41;i++){const x=i*w/41,y=(i*17)%28;
      c.fillStyle=plate?'#565656':'rgba(255,248,225,.52)';c.fillRect(x,y,4+(i%4)*1.7,.8);}
    c.fillStyle=plate?'#777':'rgba(255,251,232,.77)';c.fillRect(0,1,w,1.4);c.restore();
  }
  function bars(c,x,y,w,h,col){
    c.fillStyle=col;let at=0,i=0;
    while(at<w){const size=[2,4,1,3,2,1,5][i%7];c.fillRect(x+at,y,Math.min(size,w-at),h);at+=size+[2,1,3][i++%3];}
  }
  function disc(c,x,y,r,plate=false){
    oval(c,x,y,r,r,plate?'#333':grad(c,x-r,y-r,x+r,y+r,['#ece8f7','#aaa1e6','#343457','#a7cfe2','#d8a4c1']));
    for(let i=.33;i<.99;i+=.034){c.lineWidth=r*.006;oval(c,x,y,r*i,r*i,null,plate?'#777':'rgba(38,34,66,.43)');}
    oval(c,x,y,r*.28,r*.28,plate?'#555':'#d6ef99');oval(c,x,y,r*.068,r*.068,plate?'#242424':'#282437');
  }
  function printImage(c,m,p,rect){
    const [x,y,w,h,r]=rect,im=p.im;
    const sc=p.full?Math.min(w/im.width,h/im.height):Math.max(w/im.width,h/im.height)*(p.zoom||1);
    const iw=im.width*sc,ih=im.height*sc,X=x+(w-iw)*(p.full?.5:p.x),Y=y+(h-ih)*(p.full?.5:p.y);
    for(const ctx of [c,m]){
      ctx.save();box(ctx,x,y,w,h,p.full?0:r);ctx.clip();ctx.fillStyle=ctx===m?'#151515':themes[p.style-3].stock;ctx.fillRect(x,y,w,h);
      if(ctx===m){ctx.fillStyle='#00ff00';ctx.fillRect(X,Y,iw,ih);}else ctx.drawImage(im,X,Y,iw,ih);
      ctx.restore();
    }
  }
  function sugar(c,back,plate,frame,rect){
    const pink=plate?'#767676':'#d28cba',blue=plate?'#656565':'#8bbace';
    if(back){
      checks(c,0,0,550,850,24,plate?'#1c1c1c':'rgba(255,255,255,.24)');
      c.save();c.translate(275,425);c.rotate(-.30);
      for(const radius of [196,206]){c.lineWidth=radius===196?6:2;oval(c,0,0,radius,102,null,blue);}
      c.restore();star(c,275,425,135,-.14,plate);star(c,122,506,35,-.32,plate,true);
      star(c,431,328,26,.22,plate,true);
      [[84,120,19],[441,174,28],[111,714,21],[460,740,16],[354,228,12]].forEach(([x,y,r])=>sparkle(c,x,y,r,pink));
    }else{
      c.lineWidth=3;box(c,...rect);c.strokeStyle=plate?'#8c8c8c':'#fffaf7';c.stroke();
      const offset=frame?28:7;
      star(c,475-offset,70+offset,45,.23,plate);sparkle(c,508-offset,116+offset,15,blue);
      star(c,52+offset,741-offset,33,-.23,plate,true);star(c,85+offset,775-offset,22,.22,plate);
      sparkle(c,36+offset,792-offset,12,pink);
    }
  }
  function ticket(c,back,plate,frame){
    const lime=plate?'#707070':'#dcf89d',lilac=plate?'#969696':'#c8c1f8';
    if(back){
      for(let i=-8;i<20;i++){c.fillStyle=plate?'#272727':'#302d46';c.fillRect(0,i*43,550,1.7);}
      disc(c,255,357,178,plate);
      c.save();c.translate(0,510);c.rotate(-.19);
      for(let i=0;i<3;i++){c.fillStyle=i===1?lilac:lime;c.fillRect(-50,i*14,690,i===1?3:5);}
      c.restore();
      for(let i=0;i<12;i++){const h=27+55*Math.pow(Math.sin((i+1)*.53),2);c.fillStyle=i%3?lilac:lime;c.fillRect(44+i*41,645-h,8,h);}
    }else{
      c.fillStyle=lime;path(c,[[0,0],[149,0],[117,15],[0,15]],lime);
      for(let i=0;i<3;i++)path(c,[[422+i*28,15],[440+i*28,15],[431+i*28,28],[413+i*28,28]],lilac);
      bars(c,40,frame?701:758,154,24,lilac);
      if(!frame){c.fillStyle=lime;c.font='bold 23px monospace';c.textAlign='right';c.fillText('ADMIT ONE',510,788);}
    }
    const seam=back?690:frame?673:727;
    c.save();c.setLineDash([8,7]);c.lineWidth=2;c.strokeStyle=lilac;c.beginPath();c.moveTo(0,seam);c.lineTo(550,seam);c.stroke();c.restore();
    for(const x of [0,550])oval(c,x,seam,11,11,plate?'#333':'#bcb2c8');
    if(back)bars(c,83,745,384,40,lilac);
  }
  function journal(c,back,plate,frame,rect){
    if(back){
      checks(c,0,0,550,850,23,plate?'#262626':'rgba(162,164,117,.18)');
      c.save();c.translate(270,416);c.rotate(-.095);
      c.fillStyle=plate?'#333':'#e5dcc3';c.fillRect(-167,-198,348,432);
      c.fillStyle=plate?'#222':'#fff9e8';c.fillRect(-175,-206,349,430);
      for(let x=-152;x<170;x+=16){oval(c,x,-195,3,3,plate?'#666':'#c2ba9f');}
      for(let i=0;i<10;i++){c.fillStyle=plate?'#282828':'#e8e0cc';c.fillRect(-152,-137+i*29,298,1.3);}
      sprig(c,20,122,1.65,-.25,plate);sprig(c,-16,112,1.20,.30,plate);tape(c,-67,-223,128,.02,plate);c.restore();
    }else{
      c.lineWidth=2;box(c,...rect);c.strokeStyle=plate?'#777':'#d1c7b2';c.stroke();
      tape(c,10,frame?75:32,101,-.23,plate);
      sprig(c,495,frame?716:821,.59,.21,plate);flower(c,475,frame?720:825,13,plate);
    }
  }
  function make(p,back,seq){
    const W=550,H=850,k=p.style-3,frame=p.layout==='frame';
    const art=PrintArt.canvas(W,H),mask=PrintArt.canvas(W,H);
    const c=art.getContext('2d'),m=mask.getContext('2d');
    c.fillStyle=[grad(c,0,0,W,H,['#c7eafa','#f8ecff','#fac6dd']),'#242336','#f5edd8'][k];c.fillRect(0,0,W,H);
    m.fillStyle='#161616';m.fillRect(0,0,W,H);
    const rect=(frame?[[32,77,486,602,23],[26,60,498,597,3],[43,78,464,603,2]]:
      [[12,17,526,813,21],[14,45,522,665,3],[24,26,502,738,2]])[k];
    if(!back){
      if(k===2)checks(c,0,0,W,H,14,'rgba(163,153,124,.075)');
      printImage(c,m,p,rect);
    }
    [c,m].forEach((ctx,i)=>{
      if(k===0)sugar(ctx,back,!!i,frame,rect);
      if(k===1)ticket(ctx,back,!!i,frame);
      if(k===2)journal(ctx,back,!!i,frame,rect);
    });
    if(!back)CardTrim.finish(c,m,p.style,frame,seq,p.date);
    return {art,mask};
  }
  return {themes,make,star,sparkle,flower,grad,checks,oval,box,path,disc};
}());
