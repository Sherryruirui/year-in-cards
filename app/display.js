/* Coordinates follow the card camera's 600 × 800 proof area, including when it
   is surrounded by a wider viewport. The same set is used for the saved frame. */
window.DisplaySet=(function(){
  const sets=[
    {wall:['#eae2dd','#c4b9cb','#968ba7'],floor:['#ded4dc','#bcb1c1','#a99bae'],top:['#f3edef','#d4cbd8','#aba1b6'],rim:['#ccc2d0','#f7f3f3','#baaec0','#aaa0b3'],light:'255,231,218',tint:'169,210,224'},
    {wall:['#867c79','#465166','#263247'],floor:['#536071','#384455','#293543'],top:['#84909c','#515d70','#3a4658'],rim:['#4e596a','#d5c093','#546070','#354153'],light:'255,221,179',tint:'158,176,214'},
    {wall:['#e0e7da','#aabaaf','#7e9d9d'],floor:['#cedbd4','#adbfbb','#99adad'],top:['#eaf1de','#bfd6cc','#96b1af'],rim:['#afc6bf','#edf8e9','#b2cac3','#92aeab'],light:'251,245,201',tint:'201,174,223'}
  ].concat(CollectionSets.palettes);
  function gradient(c,x,y,X,Y,stops){
    const g=c.createLinearGradient(x,y,X,Y);stops.forEach(([at,color])=>g.addColorStop(at,color));return g;
  }
  function glow(c,x,y,rx,ry,rgb,alpha,rotation=0){
    c.save();c.translate(x,y);c.rotate(rotation);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba('+rgb+','+alpha+')');g.addColorStop(.56,'rgba('+rgb+','+alpha*.45+')');
    g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  const mounts=[
    ['#ad9ba9','#fff4ef','#beadbd'],['#856b48','#f0d098','#63563e'],
    ['#8b9e92','#e1ede1','#7f958d'],['#b195be','#f7e4ff','#aeb3d3'],
    ['#414450','#bfc4d2','#606071'],['#ae997e','#efe6cb','#ac916e'],
    ['#b9a68a','#efe5ce','#ae9e87'],['#788aa4','#daeaf4','#7786a0'],
    ['#f2a24a','#fff0a1','#d68242'],['#64414a','#e0bb9f','#81555c']
  ];
  function foot(c,pose,model,k){
    const yaw=(pose.yaw%360)*Math.PI/180,pitch=pose.pitch*Math.PI/180;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
    function point(x,y,z){
      const X=cy*x+sy*z,Z=-sy*x+cy*z,Y=cx*y-sx*Z,depth=sx*y+cx*Z;
      const w=1-depth/3.6;
      return [300+447*X/w,400-400*(1.1175*(Y+model.centerY)+.018)/w];
    }
    const a=point(-.44*model.width,-.7*model.height,0),b=point(.44*model.width,-.7*model.height,0);
    const dx=b[0]-a[0],dy=b[1]-a[1];
    // The footprint has no front or back. Ease it to level at either thin edge.
    const angle=Math.atan(dx*dy/(dx*dx+45*45));
    const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
    const ground=400-400*(1.1175*(-.7*model.height+model.centerY)+.018);
    const projected=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const shadowWidth=projected*.42+23;
    glow(c,mid[0]+24,ground+10,shadowWidth+24,12,'45,33,43',.21,angle*.19);
    glow(c,mid[0]+5,ground+4,shadowWidth,4.8,'34,29,38',.37,angle*.12);
    const [rim,shine,shade]=mounts[k];
    const w=model.width>1?117:79;
    c.save();c.translate(300,ground+1);
    const contour=[[-w,-1],[-w+12,-7],[w-8,-7],[w,-1],[w-7,4],[-w+8,4]];
    const face=(points,fill)=>CollectorEditions.path(c,points,fill);
    glow(c,6,9,w+12,6,'36,28,39',.30);
    face([[-w,-1],[-w+8,4],[w-7,4],[w,-1],[w-4,7],[w-12,10],[-w+11,10],[-w+3,6]],
      gradient(c,-w,0,w,0,[[0,shade],[.15,rim],[.37,shine],[.76,rim],[1,shade]]));
    face(contour,gradient(c,0,-7,0,4,[[0,rim],[.56,shine],[1,rim]]));
    c.lineWidth=1.2;c.beginPath();c.moveTo(-w+10,4);c.lineTo(w-10,4);c.strokeStyle=shine;c.stroke();
    c.beginPath();c.moveTo(-w+16,-1);c.lineTo(w-15,-1);c.lineWidth=2.7;c.strokeStyle=shade;c.stroke();
    c.restore();
  }
  function setLight(c,k,glow){
    const warm=[0,1,5,6,8,9].includes(k);
    glow(c,62,156,270,370,warm?'255,232,199':'210,232,255',k===9?.11:.15,-.32);
    glow(c,542,505,174,270,'48,40,58',.075,.16);
    // A bounced highlight and a feathered pool on the floor locate the plinth
    // within the room while leaving the photographic area clear.
    glow(c,132,755,164,12,warm?'255,226,184':'213,234,249',.14,-.045);
    if(k===6){
      c.save();c.translate(77,739);c.transform(1,.03,-.45,.29,0,0);
      for(let i=0;i<3;i++){c.fillStyle=['#afa18c','#c9bca5','#efe7d4'][i];
        c.fillRect(i,-i*3,74,25);}
      c.strokeStyle='#a99b84';c.lineWidth=1;c.strokeRect(9,-2,49,13);c.restore();
    }else if(k===7){
      c.save();c.translate(506,739);c.transform(1,-.021,-.48,.41,0,0);
      for(let j=0;j<7;j++){c.fillStyle='#64778e';c.fillRect(j*4,0,1.7,12);c.fillStyle='#dbe8ee';c.fillRect(j*4+1.7,0,1,12);}c.restore();
    }else if(k===8){
      c.save();c.translate(32,278);c.rotate(-.13);c.fillStyle='#db6346';
      for(let row=0;row<15;row++)for(let col=0;col<12;col++){
        const opacity=(1-col/12)*Math.sin((row+.5)*Math.PI/15);
        c.globalAlpha=opacity*.4;c.beginPath();c.arc(col*5.7+(row%2)*2.85,row*5.7,1.8*opacity+.3,0,Math.PI*2);c.fill();
      }c.restore();
    }else if(k===9){
      for(const side of [-1,1]){c.save();c.translate(side<0?0:600,0);c.scale(-side,1);
        for(let i=0;i<3;i++){c.beginPath();c.moveTo(-45,33+4*i);c.bezierCurveTo(4,43+i*6,55,70+i*5,109+i*3,-25);
          c.strokeStyle=i===1?'rgba(230,198,163,.38)':'rgba(102,68,68,.65)';c.lineWidth=i===1?1.3:2.7;c.stroke();}c.restore();}
    }
  }
  function scenery(c,w,h,k,area){
    const p=sets[k]||sets[0],box=area||{x:0,y:0,w,h};
    c.save();c.translate(box.x,box.y);c.scale(box.w/600,box.h/800);
    const left=-box.x*600/box.w,top=-box.y*800/box.h,W=w*600/box.w,H=h*800/box.h;
    c.fillStyle=gradient(c,-90,40,610,650,[[0,p.wall[0]],[.48,p.wall[1]],[1,p.wall[2]]]);c.fillRect(left,top,W,H);
    RoomPlates.paint(c,k,left,top,W,H);
    if(k<6){
      CollectionSets.backdrop(c,k);
      CollectionSets.surface(c,k,glow);
      CollectionSets.base(c,k,glow);
    }
    setLight(c,k,glow);c.restore();
  }
  let cache=null,cacheKey='';
  function room(c,w,h,k,pose,area,model={width:1,height:1,centerY:0}){
    const box=area||{x:0,y:0,w,h};
    const shift=447*(.7*model.height-model.centerY-.7);
    const setBox={x:box.x,y:box.y+shift*box.h/800,w:box.w,h:box.h};
    if(area){
      const key=[w,h,k,box.x,box.y,box.w,box.h,shift,RoomPlates.loaded(k)].join(',');
      if(key!==cacheKey){
        cache=cache||document.createElement('canvas');cache.width=w;cache.height=h;
        scenery(cache.getContext('2d'),w,h,k,setBox);cacheKey=key;
      }
      c.drawImage(cache,0,0);
    }else scenery(c,w,h,k,setBox);
    c.save();c.translate(box.x,box.y);c.scale(box.w/600,box.h/800);
    foot(c,pose,model,k);c.restore();
  }
  return {room};
}());
