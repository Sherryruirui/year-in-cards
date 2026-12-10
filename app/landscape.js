/* Horizontal printing plates. Coordinates refer to the finished 850 × 550 stock. */
window.LandscapePrint = (() => {
  const W=850,H=550, E=CollectorEditions;
  function isWide(p) {
    if(p.orientation==='landscape')return true;
    if(p.orientation==='portrait')return false;
    return p.im.width>p.im.height;
  }
  function stock(c,k,t,mask){
    const colors=[[t.shine,t.stock,t.base],['#26354a','#111e34','#2f3644'],['#e8eadc','#c1d1c8','#e3e7d7'],
      ['#cbeafb','#f4ecff','#f9cddd'],['#211f32','#2c2a43','#232436'],['#fcf5e5','#e8dfcb','#f6eedc']][k];
    c.fillStyle=mask?'#202020':E.grad(c,0,0,W,H,colors);c.fillRect(0,0,W,H);
    if(k===3||k===5)E.checks(c,0,0,W,H,k===3?26:14,mask?'#282828':k===3?'rgba(255,255,255,.17)':'rgba(135,128,90,.065)');
  }
  function border(c,x,y,w,h,r,ink,weight){
    E.box(c,x,y,w,h,r);c.strokeStyle=ink;c.lineWidth=weight;c.stroke();
  }
  function emblem(c,k,x,y,size,mask){
    if(k<3){c.save();c.translate(x,y);c.scale(size/17,size/17);CardPatterns.stamp(c,k,0,0,mask);c.restore();}
    else if(k===3)E.star(c,x,y,size,-.13,mask);
    else if(k===4)E.disc(c,x,y,size,mask);
    else E.flower(c,x,y,size,mask);
  }
  function stroke(c,points,color,width){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function reverse(c,k,t,mask){
    const metal=mask?'#999':t.metal,light=mask?'#ccc':t.shine;
    border(c,12,12,W-24,H-24,14,metal,2);
    border(c,18,18,W-36,H-36,10,light,1);
    c.save();E.box(c,24,24,W-48,H-48,9);c.clip();
    if(k===0||k===1){
      // Engine-turned oval and stepped gold rays around an upright seal.
      for(let j=0;j<13;j++){const pts=[];
        for(let i=0;i<=360;i+=2){const a=i*Math.PI/180,d=Math.cos(a*(k===0?14:20)+j*.44);
          pts.push([425+Math.cos(a)*(253+j*3+12*d),275+Math.sin(a)*(149+j*2+8*d)]);}
        stroke(c,pts,j%4===0?metal:light,j%4===0?1.4:.85);
      }
      for(const x of [64,786])for(const y of [60,490])E.sparkle(c,x,y,13,metal);
      emblem(c,k,425,275,k===0?69:76,mask);
    }else if(k===2){
      for(let i=-10;i<27;i++){const pts=[];for(let x=0;x<=W;x+=5)pts.push([x,12+i*24+42*Math.sin(x/117+i*.21)]);
        stroke(c,pts,i%3===0?metal:light,1.6);}
      emblem(c,k,425,275,111,mask);
    }else if(k===3){
      c.lineWidth=3;for(const r of [235,245])E.oval(c,425,275,r,95,null,metal,-.18);
      E.star(c,425,275,104,-.14,mask);E.star(c,190,302,42,-.31,mask,true);E.star(c,654,197,27,.21,mask,true);
      for(const [x,y] of [[89,96],[741,439],[619,93],[223,419]])E.sparkle(c,x,y,14,light);
    }else if(k===4){
      E.disc(c,303,276,191,mask);
      for(let i=0;i<31;i++){const h=20+Math.pow(Math.sin(.31*i),2)*82;
        stroke(c,[[551+i*6,328-h],[551+i*6,328]],i%3?metal:mask?'#aaa':'#d8ee9f',3);}
      c.setLineDash([7,6]);stroke(c,[[516,25],[516,525]],light,1.4);
    }else{
      c.translate(425,275);c.rotate(-.055);
      c.fillStyle=mask?'#383838':'#d3cbb5';c.fillRect(-249,-137,510,295);
      c.fillStyle=mask?'#222':'#fff9e9';c.fillRect(-255,-147,510,294);
      for(let j=0;j<9;j++)stroke(c,[[-224,-102+26*j],[220,-102+26*j]],mask?'#393939':'#e4ddca',1.2);
      stroke(c,[[-95,92],[-21,-7],[41,-77]],metal,2);
      for(let i=0;i<5;i++)E.oval(c,-67+i*17,52-i*22,23,7,mask?'#666':'#a6b193',null,i%2?.46:-.42);
      E.flower(c,45,-79,42,mask);E.flower(c,-17,-13,24,mask);
    }c.restore();
  }
  function aperture(k,frame){
    if(k===4)return frame?[32,38,653,474]:[13,16,700,518];
    if(!frame)return [10,10,830,530];
    const pad=k===5?40:29;
    return [pad,30,W-2*pad,438];
  }
  function aperturePath(c,k,frame,rect){
    const [x,y,w,h]=rect;
    if(k===1&&frame){const cut=25;E.path(c,[[x+cut,y],[x+w-cut,y],[x+w,y+cut],[x+w,y+h],[x,y+h],[x,y+cut]],null,null);}
    else E.box(c,x,y,w,h,k===0&&frame?18:k===3?12:3);
  }
  function image(c,m,p,source,rect){
    const [x,y,w,h]=rect,k=p.style,framed=p.layout==='frame';
    // In full-image mode the rectangular photograph sits entirely inside the moulding.
    const inset=p.full?(k===1&&framed?14:k===0&&framed?7:4):0;
    const iw=w-2*inset,ih=h-2*inset;
    const scale=p.full?Math.min(iw/source.width,ih/source.height):Math.max(w/source.width,h/source.height)*(p.zoom||1);
    const dw=source.width*scale,dh=source.height*scale;
    const dx=x+inset+(iw-dw)*(p.full?.5:p.x),dy=y+inset+(ih-dh)*(p.full?.5:p.y);
    for(const ctx of [c,m]){
      ctx.save();aperturePath(ctx,k,framed,rect);ctx.clip();
      // The unprinted margins reveal the stock, while only the photo gets laminate.
      if(ctx===m){ctx.fillStyle='#00ff00';ctx.fillRect(dx,dy,dw,dh);}
      else ctx.drawImage(source,dx,dy,dw,dh);
      ctx.restore();
    }
  }
  function trim(c,p,rect,t,seq,mask){
    const k=p.style,f=p.layout==='frame',metal=mask?'#bbb':t.metal;
    aperturePath(c,k,f,rect);c.strokeStyle=metal;c.lineWidth=f?2:1;c.stroke();
    if(k===4){
      const seam=rect[0]+rect[2]+12;
      c.save();c.setLineDash([7,6]);stroke(c,[[seam,1],[seam,H-1]],metal,1.4);c.restore();
      for(const y of [0,H])E.oval(c,seam,y,8,8,mask?'#444':'#a6a0bb');
      const mid=(seam+W)/2;emblem(c,k,mid,142,36,mask);
      for(let i=0;i<26;i++){c.fillStyle=i%4?metal:mask?'#888':'#d6ec9c';c.fillRect(mid-41+i*3,336,i%3===0?2:1,36);}
      if(f&&!mask){PrintArt.text(c,'NO. '+seq,mid,267,18,t.ink,'monospace','center',112);
        PrintArt.text(c,p.date||'',mid,296,17,t.ink,PrintArt.serif,'center',118);}
      return;
    }
    if(!f){
      // Keep the full photograph clear. Blind stamps and edge tooling live on the trim.
      if(k===0){for(const x of [32,818])for(let j=0;j<7;j++)E.oval(c,x+(x===32?1:-1)*j*9,5,3,2,null,metal);}
      if(k===1){for(const x of [28,822])for(let j=0;j<3;j++)stroke(c,[[x,4+j*2],[x+(x===28?1:-1)*(63-j*12),4+j*2]],metal,1);}
      if(k===2){for(let x=26;x<W-25;x+=9)stroke(c,[[x,3],[x,x%3?6:9]],metal,1.5);}
      if(k===3){for(let i=0;i<9;i++)E.sparkle(c,366+i*15,5,i%2?2.6:4,metal);}
      if(k===5){for(let x=32;x<W-25;x+=23)E.oval(c,x,5,1.8,1.8,metal);}
      return;
    }
    border(c,10,10,830,530,9,metal,1.3);
    const y=502;
    emblem(c,k,60,y,16,mask);
    if(k===3)E.star(c,82,y+6,8,.19,mask,true);
    for(const side of [-1,1]){
      const x=side<0?103:556;stroke(c,[[x,y],[x+190,y]],metal,1.1);
      if(k===1)stroke(c,[[x,y+4],[x+184,y+4]],metal,.8);
      if(k===2)for(let i=0;i<14;i++)stroke(c,[[x+3+i*13,y-6],[x+3+i*13,y-2]],metal,1.2);
    }
    if(!mask){
      PrintArt.text(c,p.date||'',425,y+7,23,t.ink,PrintArt.serif,'center',246);
      PrintArt.text(c,seq,795,y+6,19,t.ink,'Georgia','center',55);
    }
  }
  function make(p,back,index,source,t){
    const art=PrintArt.canvas(W,H),mask=PrintArt.canvas(W,H),c=art.getContext('2d'),m=mask.getContext('2d');
    stock(c,p.style,t,false);stock(m,p.style,t,true);
    if(back){reverse(c,p.style,t,false);reverse(m,p.style,t,true);}
    else{
      const rect=aperture(p.style,p.layout==='frame'),seq=String((index||0)+1).padStart(2,'0');
      image(c,m,p,source,rect);trim(c,p,rect,t,seq,false);trim(m,p,rect,t,seq,true);
    }
    return {art,mask};
  }
  return {isWide,make};
})();
