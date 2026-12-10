/* A finished print is mounted intact in all three album layouts. Units are
   half-resolution print pixels (540 × 720); exports render at double scale. */
window.PhotoAlbum = (() => {
  const {box, oval, path} = CollectorEditions;
  const names = ['连拍相纸','波点剪贴','红心牌桌','独立样刊','光碟内页','拼色印场','巡演曲单'];
  const outside = ['#cdd7db','#c8c6c0','#233630','#d9d0bc','#a2afbd','#ffbc60','#441f30'];
  const ink = ['#58424c','#252629','#efe0c8'];
  const mono = '"Courier New",monospace';
  const serif = 'Georgia,"Songti SC",SimSun,serif';
  const paper = '#fffcf1';
  const proofs = new WeakMap();
  let grain;
  function getPrint(card, index, total) {
    const key = [card.style,card.layout,card.orientation,card.date,card.full,card.x,card.y,card.zoom,index,total].join('/');
    let entry = proofs.get(card);
    if (!entry || entry.key !== key) {
      entry = {key, image:PrintArt.proof(PrintArt.make(card,false,index,total),card.style)};
      proofs.set(card,entry);
    }
    return entry.image;
  }
  function word(c,value,x,y,font,color,align='left') {
    c.fillStyle=color;c.font=font;c.textAlign=align;c.fillText(value,x,y);
  }
  function rule(c,x,y,X,Y,color,w=1) {
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  function fill(c,color,x,y,w,h) {c.fillStyle=color;c.fillRect(x,y,w,h);}
  function speckle(c,opacity) {
    if(!grain){
      grain=PrintArt.canvas(150,150);
      const ctx=grain.getContext('2d'),pix=ctx.createImageData(150,150);
      let rand=91;
      for(let i=0;i<pix.data.length;i+=4){
        rand=(Math.imul(rand,1664525)+1013904223)>>>0;
        const tone=rand>>>31?255:0;
        pix.data[i]=pix.data[i+1]=pix.data[i+2]=tone;pix.data[i+3]=rand>>>25;
      }
      ctx.putImageData(pix,0,0);
    }
    c.save();c.globalAlpha=opacity;c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,540,720);c.restore();
  }
  function posterStar(c,x,y,outer,color,angle=0) {
    const pts=Array.from({length:10},(_,i)=>{
      const a=i*Math.PI/5-Math.PI/2+angle,r=outer*(i%2?.42:1);
      return [x+Math.cos(a)*r,y+Math.sin(a)*r];
    });
    path(c,pts,color);
  }
  function heart(c,x,y,s,color) {
    c.save();c.translate(x,y);c.scale(s,s);
    c.beginPath();c.moveTo(0,9);c.bezierCurveTo(-3,5,-12,0,-10,-6);c.bezierCurveTo(-9,-11,-3,-12,0,-6);
    c.bezierCurveTo(4,-13,11,-11,11,-5);c.bezierCurveTo(11,0,6,5,0,9);c.fillStyle=color;c.fill();c.restore();
  }
  function tape(c,x,y,w,angle,color) {
    c.save();c.translate(x,y);c.rotate(angle);
    path(c,[[-w/2,-5],[w/2,-5],[w/2-2,-1],[w/2+1,4],[-w/2,6],[-w/2+2,1]],color);
    for(let i=4;i<w;i+=6)rule(c,-w/2+i,-4,-w/2+i-3,5,'rgba(255,255,250,.36)',.8);
    c.restore();
  }
  function torn(c,x,y,w,h,color,phase) {
    const points=[[x,y],[x+w,y]];
    for(let i=0;i<=Math.ceil(w/5);i++){
      const d=Math.min(w,i*5);
      points.push([x+w-d,y+h+1.7*Math.sin(i*2.1+phase)+1.2*Math.cos(i*.71)]);
    }
    path(c,points,color);
  }
  function backdrop(c,mode,n) {
    if(mode>=3){Sleeves.backdrop(c,mode,n);speckle(c,mode===6?.21:.14);return;}
    if(mode===0){
      fill(c,'#d4e2e4',0,0,540,720);
      for(let x=-8;x<540;x+=24)fill(c,'rgba(125,154,170,.15)',x,0,10,720);
      for(let y=7;y<720;y+=24)fill(c,'rgba(255,252,244,.30)',0,y,540,10);
      // Scalloped strip printed like the edge of a photo envelope.
      fill(c,'#f6edde',0,0,540,87);
      for(let x=-1;x<548;x+=14)oval(c,x,86,7.4,5.2,'#f6edde');
      word(c,'Photomaton',25,61,'italic 52px '+serif,'#783844');
      word(c,'CONTACT SHEET',509,39,'12px '+mono,'#743847','right');
      word(c,'2026',509,61,'16px '+mono,'#743847','right');
    } else if(mode===1){
      fill(c,'#e9e7df',0,0,540,720);
      for(let y=-6;y<720;y+=14)for(let x=(y%28===8?5:-2);x<540;x+=15)oval(c,x,y,1.2,1.2,'#938e87');
      c.save();c.translate(49,73);c.rotate(-.042);
      c.shadowOffsetY=3;c.shadowBlur=7;c.shadowColor='#67635b4d';
      torn(c,0,0,468,565,'#faf7ee',7);c.restore();
      c.save();c.translate(360,69);c.rotate(.105);torn(c,0,0,160,79,'#c7c6de',2);
      for(let i=6;i<75;i+=8)rule(c,0,i,158,i,'#8e91ae73',.7);c.restore();
      c.save();c.translate(14,19);c.rotate(-.035);torn(c,0,0,308,65,'#28292b',1);
      word(c,'Collage',14,48,'italic 43px '+serif,'#fff8e5');
      word(c,'CUT & PASTE',289,45,'12px '+mono,'#e6e2dc','right');c.restore();
      posterStar(c,469,62,35,'#4d52ab',.26);posterStar(c,503,83,13,'#24272b',-.13);
    } else {
      fill(c,'#18332d',0,0,540,720);
      const light=c.createRadialGradient(139,151,12,255,427,500);
      light.addColorStop(0,'#365448');light.addColorStop(1,'#172b27');fill(c,light,0,0,540,720);
      for(let i=-720;i<560;i+=5)rule(c,i,0,i+720,720,'rgba(222,212,173,.032)',.8);
      for(const inset of [12,17]){
        box(c,inset,inset,540-inset*2,720-inset*2,17);c.strokeStyle='#a7ae8c';c.lineWidth=inset===12?1.3:.7;c.stroke();
      }
      heart(c,50,53,1.33,'#df8c81');word(c,'Hearts',72,69,'italic 51px '+serif,'#f7e9d1');
      word(c,'SUIT OF HEARTS',501,49,'13px '+serif,'#f2dfbd','right');word(c,'2026',501,72,'15px '+mono,'#dfbb9f','right');
    }
    speckle(c,mode===2?.19:.13);
    const col=ink[mode];
    rule(c,30,666,510,666,mode===2?'#a0a78c86':'#65556072',.8);
    word(c,'今年入藏',31,693,'17px '+serif,col);
    word(c,'2026   /   '+String(n).padStart(2,'0'),509,692,'15px '+mono,col,'right');
  }
  // Each tuple gives the centre and maximum printed height. The image aspect
  // is applied later. Groups of five retain two above and three below.
  const placements={
    1:[[270,373,457]],
    2:[[154,353,282],[384,395,282]],
    3:[[169,379,335],[402,244,210],[396,505,215]],
    4:[[151,235,218],[382,240,218],[156,500,218],[386,505,218]],
    5:[[159,228,217],[377,235,217],[103,507,191],[268,508,191],[434,506,191]],
    6:[[100,232,188],[269,237,188],[436,233,188],[104,500,188],[272,505,188],[438,501,188]]
  };
  const angles=[[0],[-6,5],[-5,6,-3],[-5,4,1,-4],[-6,5,-4,3,-2],[-5,1,4,2,-4,2]];
  // An oversized lead print and three smaller clippings make a magazine spread.
  const clippings={
    2:[[163,339,316],[382,425,261]],
    4:[[159,282,297],[399,211,192],[367,484,239],[147,538,176]],
    6:[[110,233,204],[285,238,179],[440,231,165],[104,505,176],[265,493,208],[431,519,185]]
  };
  const onFelt={
    2:[[183,350,316],[352,416,307]],
    4:[[151,246,215],[368,244,222],[174,474,244],[392,499,207]]
  };
  function print(c,im,x,y,w,h) {
    c.save();box(c,x,y,w,h,w*.031);c.clip();c.drawImage(im,x,y,w,h);c.restore();
  }
  function mount(c,im,i,height,mode){
    const w=height*im.width/im.height,h=height;
    const pad=mode===2?12:5,foot=mode===2?12:10;
    const x=-w/2-pad,y=-h/2-pad,W=w+2*pad,H=h+pad+foot;
    c.save();c.shadowColor='rgba(22,18,28,.33)';c.shadowOffsetX=2;c.shadowOffsetY=4;c.shadowBlur=7;
    box(c,x,y,W,H,mode===2?8:2);c.fillStyle=mode===2?'#f7efdb':paper;c.fill();c.restore();
    if(mode===2){
      box(c,x+3,y+3,W-6,H-6,5);c.lineWidth=.7;c.strokeStyle='#baa995';c.stroke();
      for(const reverse of [false,true]){
        c.save();if(reverse)c.rotate(Math.PI);
        word(c,['A','2','3','4','5','6'][i],-w/2-5.6,-h/2+5,'bold 11px '+serif,'#9c3344','center');
        heart(c,-w/2-5.4,-h/2+12,.31,'#ae3743');c.restore();
      }
    }
    print(c,im,-w/2,-h/2,w,h);
    if(mode===1)tape(c,i%2?w*.24:-w*.25,-h/2-pad+1,Math.min(48,w*.34),i%2?.13:-.15,i%2?'rgba(163,168,205,.80)':'rgba(218,193,154,.87)');
  }
  function booth(c,images) {
    let strips;
    const n=images.length;
    if(n===1)strips=[[[0],270,371,438,-3]];
    if(n===2)strips=[[[0],157,356,277,-6],[[1],382,393,277,5]];
    if(n===3)strips=[[[0],168,377,320,-4],[[1,2],396,380,203,4]];
    if(n===4)strips=[[[0,2],162,374,228,-4],[[1,3],377,381,228,4]];
    if(n===5)strips=placements[5].map(([x,y,h],i)=>[[i],x,y,h,[-3,3,-3,1,3][i]]);
    if(n===6)strips=[[[0,3],107,370,186,-3],[[1,4],269,389,186,1],[[2,5],433,375,186,4]];
    strips.forEach(([ids,x,y,h,angle])=>{
      const widths=ids.map(i=>h*images[i].width/images[i].height),W=Math.max(...widths)+16,H=ids.length*h+12*(ids.length-1)+38;
      c.save();c.translate(x,y);c.rotate(angle*Math.PI/180);
      c.save();c.shadowOffsetX=3;c.shadowOffsetY=5;c.shadowColor='rgba(40,41,51,.33)';c.shadowBlur=9;
      fill(c,paper,-W/2,-H/2,W,H);c.restore();
      for(let j=0;j<ids.length;j++){
        const Y=-H/2+10+j*(h+12);
        print(c,images[ids[j]],-widths[j]/2,Y,widths[j],h);
        if(j+1<ids.length){c.save();c.setLineDash([2,3]);rule(c,-W/2+3,Y+h+6,W/2-3,Y+h+6,'#a9a093',.65);c.restore();}
      }
      word(c,'2026',-W/2+9,H/2-9,'11px '+mono,'#824b52');
      heart(c,W/2-14,H/2-12,.46,'#a75060');
      c.restore();
    });
  }
  // Fit complete mounts to justified rows. Enumerate the (at most 24) ways
  // to break up six ordered prints, favouring the smallest readable photo.
  function mixed(c,images,mode){
    const left=27,top=112,width=486,height=518,gutter=14,rowGap=15;
    const pad=mode===2?12:mode===0?8:5,foot=mode===0?24:mode===2?12:10;
    let best=null;
    function evaluate(rows){
      const natural=rows.map(ids=>{
        const sum=ids.reduce((v,i)=>v+images[i].width/images[i].height,0);
        return (width-(ids.length-1)*gutter-ids.length*2*pad)/sum;
      });
      const budget=height-(rows.length-1)*rowGap-rows.length*(pad+foot);
      let lo=0,hi=Math.max(...natural);
      for(let i=0;i<14;i++){
        const mid=(lo+hi)/2,total=natural.reduce((sum,h)=>sum+Math.min(h,mid),0);
        if(total>budget)hi=mid;else lo=mid;
      }
      const heights=natural.map(h=>Math.min(h,lo));
      const areas=[];
      rows.forEach((ids,j)=>ids.forEach(i=>areas.push(heights[j]*Math.sqrt(images[i].width/images[i].height))));
      const score=Math.min(...areas)*.76+areas.reduce((a,b)=>a+b,0)/images.length*.24;
      if(!best||score>best.score)best={rows,heights,score};
    }
    function split(i,rows){
      if(i===images.length){evaluate(rows);return;}
      for(let end=i+1;end<=Math.min(i+3,images.length);end++){
        const ids=[];for(let j=i;j<end;j++)ids.push(j);
        split(end,rows.concat([ids]));
      }
    }
    split(0,[]);
    const used=best.heights.reduce((a,b)=>a+b+pad+foot,0)+(best.rows.length-1)*rowGap;
    let y=top+(height-used)/2;
    best.rows.forEach((ids,j)=>{
      const h=best.heights[j],widths=ids.map(i=>h*images[i].width/images[i].height);
      const usedW=widths.reduce((a,b)=>a+b+2*pad,0)+(ids.length-1)*gutter;
      let x=left+(width-usedW)/2;
      ids.forEach((i,col)=>{
        const w=widths[col],cx=x+pad+w/2,cy=y+pad+h/2;
        // Limit rotation by the available gutter, including at the row ends.
        const tilt=(i%2?1:-1)*Math.min(mode===0?.028:mode===1?.045:.05,9/(Math.max(w,h)+2*pad));
        c.save();c.translate(cx,cy);c.rotate(tilt);
        if(mode===0){
          c.save();c.shadowColor='#33344055';c.shadowBlur=5;c.shadowOffsetY=3;
          fill(c,paper,-w/2-pad,-h/2-pad,w+2*pad,h+pad+foot);c.restore();
          print(c,images[i],-w/2,-h/2,w,h);
          word(c,'2026',-w/2,h/2+15,'10px '+mono,'#824b52');
          heart(c,w/2-3,h/2+12,.36,'#a75060');
        }else mount(c,images[i],i,h,mode);
        c.restore();x+=w+2*pad+gutter;
      });
      y+=h+pad+foot+rowGap;
    });
  }
  function compose(cards,mode){
    const out=PrintArt.canvas(1080,1440),c=out.getContext('2d'),n=cards.length;
    c.scale(2,2);backdrop(c,mode,n);
    const images=cards.map((card,i)=>getPrint(card,i,n));
    if(mode===1 && n===4){
      c.save();c.translate(256,438);c.rotate(-.12);
      torn(c,-112,-23,209,52,'#9e9cb5',3);
      for(let j=0;j<7;j++)rule(c,-111,-19+j*6,93,-19+j*6,'#d2d0e1',1);
      c.restore();
    }
    if(mode>=3)Sleeves.arrange(c,images,mode,print);
    else if(images.some(im=>im.width>im.height))mixed(c,images,mode);
    else if(mode===0)booth(c,images);
    else {
      const slots=(mode===1?clippings:onFelt)[n]||placements[n];
      slots.forEach(([X,Y,h],i)=>{
        let angle=angles[n-1][i],x=X,y=Y;
        if(mode===2){angle=n===4?[-11,10,-5,8][i]:angle*1.32+(n===1?-5:0);y+=(i%2?5:-5);}
        if(mode===1 && n===1){angle=-3;}
        c.save();c.translate(x,y);c.rotate(angle*Math.PI/180);mount(c,images[i],i,h,mode);c.restore();
      });
      if(mode===1){
        posterStar(c,38,640,22,'#5057a9',-.3);
        posterStar(c,65,650,8,'#262727',.35);
      }else{heart(c,270,646,.68,'#cf8179');}
    }
    return out;
  }
  return {compose,names,outside};
})();
