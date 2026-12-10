/* Four physical editions, with one set of plates for either orientation. */
window.Imprints=(()=>{
  const {box,oval,grad,path}=CollectorEditions;
  const themes=[
    {name:'日光样刊',en:'Folio',base:'#f3ecdd',ink:'#35392f',metal:'#aaa383',shine:'#fff8df',stock:'#e7e1d4',finish:0},
    {name:'失重光碟',en:'MiniDisc',base:'#c3d0d6',ink:'#243d76',metal:'#7a8fba',shine:'#edfaff',stock:'#a8b5c2',finish:2},
    {name:'橘子汽水',en:'Soda Press',base:'#ffd341',ink:'#193da6',metal:'#f65a3d',shine:'#fff4c5',stock:'#ffbda4',finish:1},
    {name:'安可入场券',en:'Encore',base:'#471f31',ink:'#f9dfce',metal:'#c7a9af',shine:'#fff5ea',stock:'#35232d',finish:0}
  ];
  const packColors=[
    ['#9c957f','#d9cdb4','#fffbdf','#b5ae98','#d1cfb3','#ada28e','#403e35'],
    ['#233a61','#98acc2','#e6f3fa','#7684a7','#b7d9e8','#8997ba','#1c3764'],
    ['#e26946','#ffd06a','#fff3a5','#e3a336','#ffca48','#fa9670','#283981'],
    ['#3e1d2d','#8d6671','#f4c6b3','#683345','#b58285','#6e4158','#fff1d2']
  ];
  function fill(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function rule(c,x,y,X,Y,ink,width=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=ink;c.lineWidth=width;c.stroke();
  }
  function type(c,s,x,y,font,ink,align='left',max=700){
    c.fillStyle=ink;c.font=font;c.textAlign=align;c.fillText(s,x,y,max);
  }
  function border(c,x,y,w,h,r,ink,lw=1){
    box(c,x,y,w,h,r);c.lineWidth=lw;c.strokeStyle=ink;c.stroke();
  }
  function rosette(c,x,y,r,a,b,scale=1){
    c.save();c.translate(x,y);c.scale(scale,1);
    for(let i=0;i<9;i++){
      const angle=i*Math.PI*2/9;
      oval(c,Math.cos(angle)*r*.58,Math.sin(angle)*r*.58,r*.50,r*.23,a,null,angle);
    }
    oval(c,0,0,r*.32,r*.32,b);c.restore();
  }
  function emblem(c,k,x,y,r,ink){
    c.save();c.translate(x,y);
    if(k===0){
      for(let i=0;i<4;i++){c.lineWidth=r*.033;oval(c,(i-1.5)*r*.23,0,r*.53,r*.74,null,ink,-.37);}
    }else if(k===1){
      for(let i=0;i<3;i++){c.lineWidth=r*.043;oval(c,0,0,r*(1-i*.20),r*.36,null,ink,-.42+i*.12);}
      CollectorEditions.sparkle(c,r*.76,-r*.48,r*.34,ink);
    }else if(k===2)rosette(c,0,0,r,ink,'#ffad62');
    else{
      // Two loops of satin ribbon and the fishtail ends.
      c.lineWidth=r*.10;c.strokeStyle=ink;c.lineCap='round';c.lineJoin='round';
      for(const side of [-1,1]){
        c.save();c.scale(side,1);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(r*.24,-r*.42,r,-r*.83,r*.89,-r*.28);
        c.bezierCurveTo(r*.80,r*.08,r*.44,r*.12,0,0);c.stroke();
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(r*.22,r*.22,r*.24,r*.61,r*.55,r*.69);c.stroke();c.restore();
      }
    }c.restore();
  }
  function rect(k,w,h,f){
    const wide=w>h,p=f?30:10;
    const footer=[wide?60:80,wide?41:48,wide?53:62,wide?62:80][k];
    if(k===1)return [p+6,p+(f?13:3),w-2*p-12,h-p*2-footer-(f?13:3),f?19:12];
    if(k===2)return [p+8,p+4,w-2*p-16,h-2*p-footer-4,4];
    return [p,p,w-2*p,h-2*p-footer,k===3?8:2];
  }
  function mount(c,m,p,r,t){
    const [x,y,w,h,radius]=r,im=p.im;
    const inset=p.full?Math.ceil(radius*.32)+2:0;
    const W=w-2*inset,H=h-2*inset;
    const scale=p.full?Math.min(W/im.width,H/im.height):Math.max(w/im.width,h/im.height)*(p.zoom||1);
    const dw=im.width*scale,dh=im.height*scale;
    const X=x+inset+(W-dw)*(p.full?.5:p.x),Y=y+inset+(H-dh)*(p.full?.5:p.y);
    for(const ctx of [c,m]){
      ctx.save();box(ctx,x,y,w,h,radius);ctx.clip();
      fill(ctx,x,y,w,h,ctx===m?'#141414':t.stock);
      if(ctx===m)fill(ctx,X,Y,dw,dh,'#00ff00');else ctx.drawImage(im,X,Y,dw,dh);
      ctx.restore();
    }
  }
  function back(c,k,w,h,mask,t){
    const ink=mask?'#aaa':t.ink,metal=mask?'#bbb':t.metal,base=mask?'#282828':t.base;
    const x=w/2,y=h/2,r=Math.min(w,h)*.37;
    if(k===0){
      // Letterpress blind deboss: the same oval printed into uncoated stock.
      for(let i=0;i<31;i++){
        const a=(i-15)*.027;
        c.lineWidth=2;oval(c,x+1.4,y+2,r*.67,r,null,mask?'#444':'#fff9ed',a);
        c.lineWidth=1.1;oval(c,x,y,r*.67,r,null,metal,a);
      }
      border(c,17,17,w-34,h-34,2,metal,1);
    }else if(k===1){
      c.save();box(c,17,17,w-34,h-34,24);c.clip();
      for(let i=0;i<74;i++){
        const rad=r*(1.39-i*.015);
        c.lineWidth=i%5?1:2;oval(c,x,y,rad,rad,null,i%3?metal:ink);
      }
      oval(c,x,y,r*.29,r*.29,base,ink);
      fill(c,w*.67,16,w*.23,h-32,mask?'#505050':grad(c,w*.67,0,w*.91,0,['#8593a9','#eaf0ef','#a5b2be','#dbe5ea']));
      border(c,w*.735,h*.27,w*.09,h*.46,12,metal,3);c.restore();
      border(c,12,12,w-24,h-24,25,ink,2);
    }else if(k===2){
      fill(c,0,h*.65,w,h*.35,mask?'#505050':'#1748b2');
      c.save();c.translate(x,y-h*.05);c.rotate(-.15);
      rosette(c,3,4,r,mask?'#666':'#ef7139',base);
      rosette(c,0,0,r,mask?'#999':'#ff6545',mask?'#444':'#ffcf32');
      c.restore();
      for(let i=0;i<13;i++)fill(c,i*w/12,h-32,w/24,18,i%2?base:metal);
    }else{
      for(const edge of [14,21,31])border(c,edge,edge,w-edge*2,h-edge*2,16,metal,edge===21?2:1);
      for(let i=0;i<5;i++){c.lineWidth=i%2?2:1;oval(c,x,y,r*(1-i*.039),r*(.76-i*.035),null,metal,-.13);}
      emblem(c,3,x,y,r*.63,ink);
      for(const X of [47,w-47])for(const Y of [49,h-49])CollectorEditions.sparkle(c,X,Y,12,metal);
    }
  }
  function front(c,k,w,h,r,f,mask,t,p,seq){
    const [x,y,W,H,radius]=r,edge=y+H,band=h-edge;
    const ink=mask?'#bcbcbc':t.ink,metal=mask?'#909090':t.metal;
    const number=String(seq+1).padStart(2,'0');
    if(k===0){
      if(f){for(const X of [x-5,x+W+5])for(const Y of [y-5,edge+5]){
        rule(c,X-3,Y,X+3,Y,metal);rule(c,X,Y-3,X,Y+3,metal);}}
      rule(c,x,edge+9,x+W,edge+9,metal,1);
      emblem(c,k,x+19,edge+band*.54,16,ink);
      type(c,'Folio',x+48,edge+band*.67,'italic '+Math.round(band*.42)+'px Georgia',ink);
      if(!mask)type(c,f?p.date:'',w-x-54,edge+band*.63,'20px Georgia',t.ink,'right',W*.44);
      type(c,number,w-x,edge+band*.64,'18px monospace',ink,'right');
    }else if(k===1){
      border(c,x-3,y-3,W+6,H+6,radius+3,ink,3);
      for(const X of [9,w-9])for(const Y of [12,h-12]){oval(c,X,Y,3.5,3.5,metal);rule(c,X-2,Y+1,X+2,Y-1,ink);}
      // A clipped aluminium shutter overlaps the outer corner of the sleeve.
      const tab=Math.min(94,W*.16),right=x+W-3;
      path(c,[[right-tab,y-4],[right,y-4],[right,y+22],[right-tab+16,y+22]],
        mask?'#aaa':grad(c,right-tab,y,right,y+18,['#e7f2ef','#9aaec2','#e8f1f3']),metal);
      for(let j=0;j<4;j++)rule(c,right-10-j*5,y+3,right-15-j*5,y+15,ink,1.3);
      emblem(c,k,x+32,edge+band*.50,23,ink);
      type(c,'MD',x+68,edge+band*.65,'italic bold 24px Arial',ink);
      for(let i=0;i<12;i++)fill(c,w-x-85+i*5,edge+band*.49,2,8+i%4*2,ink);
      if(!mask&&f)type(c,p.date,w*.51,edge+band*.65,'18px monospace',ink,'center',W*.32);
    }else if(k===2){
      border(c,x-4,y-4,W+8,H+8,5,ink,4);
      // Misregistered two-colour ink and a tiny die-cut sun cross the trim.
      const rad=f?24:17;
      rosette(c,x+W-rad*.6+2,y+rad*.68+2,rad,mask?'#555':'#1746aa',ink);
      rosette(c,x+W-rad*.6,y+rad*.68,rad,mask?'#aaa':'#ff784e',mask?'#666':'#ffde44');
      const Y=edge+band*.56;
      rosette(c,36,Y,18,mask?'#999':'#ff593c',ink);
      type(c,'Soda',64,Y+10,'italic bold 35px Georgia',ink);
      if(!mask&&f)type(c,p.date,w*.61,Y+8,'19px monospace',ink,'center',W*.30);
      for(let i=0;i<6;i++)fill(c,w-88+i*10,Y-8+(i%2)*10,10,10,ink);
    }else{
      border(c,x-2,y-2,W+4,H+4,radius+1,metal,1.5);
      // Ribbon threaded through two punched holes at the top left.
      const tie=x+26,top=y+5;
      for(const dx of [-9,10]){oval(c,tie+dx,top,4.7,4.7,metal);oval(c,tie+dx,top,2.8,2.8,mask?'#222':'#4f3544');}
      emblem(c,k,tie,top+1,f?24:19,mask?'#999':'#d7a3ad');
      c.save();c.setLineDash([6,5]);rule(c,4,edge+10,w-4,edge+10,metal,1.3);c.restore();
      for(const X of [0,w])oval(c,X,edge+10,7,7,mask?'#444':'#ceb8ae');
      type(c,'Encore',x+9,edge+band*.71,'italic '+Math.round(band*.49)+'px Georgia',ink);
      if(!mask&&f)type(c,p.date,w*.63,edge+band*.69,'18px Georgia',ink,'center',W*.30);
      emblem(c,k,w-x-28,edge+band*.60,21,mask?'#aaa':'#e8bac5');
    }
  }
  function make(p,backSide,seq){
    const k=p.style-6,t=themes[k],wide=LandscapePrint.isWide(p);
    const w=wide?850:550,h=wide?550:850,f=p.layout==='frame';
    const art=PrintArt.canvas(w,h),mask=PrintArt.canvas(w,h),c=art.getContext('2d'),m=mask.getContext('2d');
    const stock=k===1?grad(c,0,0,w,h,['#b1bfca','#ecf3ef','#b0c1d1','#9aaac3']):t.base;
    fill(c,0,0,w,h,stock);fill(m,0,0,w,h,k===1?'#777':'#202020');
    if(backSide){back(c,k,w,h,false,t);back(m,k,w,h,true,t);}
    else{const r=rect(k,w,h,f);mount(c,m,p,r,t);front(c,k,w,h,r,f,false,t,p,seq);front(m,k,w,h,r,f,true,t,p,seq);}
    return {art,mask};
  }
  return {themes,make,packColors,emblem};
})();
