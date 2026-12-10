/* Four companion album sleeves. All card bounds are supplied by the album layout. */
window.Sleeves=(()=>{
  const {box,oval,grad}=CollectorEditions;
  const tones=[
    ['#eee7d6','#303a31','#9a8058'],['#c2ceda','#24355a','#78899e'],
    ['#ffcf3b','#153ca5','#fa6546'],['#542337','#ffead5','#c09aa4']
  ];
  function fill(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function text(c,s,x,y,font,ink,align='left'){
    c.fillStyle=ink;c.textAlign=align;c.font=font;c.fillText(s,x,y);
  }
  function line(c,x,y,X,Y,col,width=1){
    c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
  }
  function dotline(c,y,color){
    c.save();c.setLineDash([3,5]);line(c,10,y,530,y,color);c.restore();
  }
  function backdrop(c,mode,n){
    const k=mode-3,[paper,ink,accent]=tones[k],count=n+' 枚';
    fill(c,0,0,540,720,paper);
    if(k===0){
      fill(c,11,13,518,694,'#faf7ee');fill(c,17,19,507,680,'#f6f1e6');
      line(c,27,29,513,29,ink);line(c,27,105,513,105,ink);
      text(c,'Folio',26,88,'italic 64px Georgia',ink);
      text(c,'Annual Edition',510,66,'italic 17px Georgia',ink,'right');
      text(c,'2026',509,88,'15px Georgia',ink,'right');
      line(c,27,646,513,646,ink);
    }else if(k===1){
      fill(c,0,0,540,720,grad(c,0,0,510,720,['#e7efed','#bbc8d9','#a3b4c6','#dce5e3']));
      for(let i=0;i<39;i++){
        c.lineWidth=i%4?.65:1.6;oval(c,407,408,235-i*4.1,235-i*4.1,null,'#778da552',-.34);
      }
      fill(c,0,0,540,91,'#21324c');fill(c,16,9,4,72,'#afd9f1');
      text(c,'MD',30,69,'italic bold 60px Arial','#e5eeed');
      text(c,'LINER NOTES',510,44,'13px monospace','#e5eeed','right');
      text(c,'2026',510,68,'16px monospace','#baccdd','right');
      for(const X of [13,527])for(const Y of [103,646]){oval(c,X,Y,3.3,3.3,accent);line(c,X-2,Y+1,X+2,Y-1,'#d2dcdf');}
    }else if(k===2){
      // The border is printed with two spot colours in slightly different register.
      fill(c,0,0,540,85,'#ff764f');fill(c,0,648,540,72,ink);
      for(let i=0;i<14;i++){fill(c,i*42,82,21,8,ink);fill(c,i*42+21,90,21,8,ink);}
      for(let i=0;i<26;i++){const y=118+i*21;oval(c,11,y,3,3,ink);oval(c,528,y+9,2.2,2.2,ink);}
      text(c,'Soda',25,67,'italic bold 64px Georgia',ink);
      text(c,'SPOT COLOUR',509,53,'bold 16px Arial',ink,'right');
      Imprints.emblem(c,2,317,39,25,ink);
    }else{
      for(let i=0;i<540;i+=4)fill(c,i,0,1,720,'rgba(255,213,211,.027)');
      for(const inset of [10,15]){
        box(c,inset,inset,540-2*inset,720-2*inset,13);c.strokeStyle=accent;c.lineWidth=.9;c.stroke();
      }
      text(c,'Encore',29,76,'italic 65px Georgia',ink);
      text(c,'SET LIST',508,50,'14px monospace',ink,'right');text(c,'2026',507,76,'15px monospace',accent,'right');
      dotline(c,97,accent);dotline(c,649,accent);
    }
    const footer=k===2?'#fff0c2':ink;
    text(c,'今年入藏',30,688,'17px SimSun,serif',footer);
    text(c,count,509,688,'16px SimSun,serif',footer,'right');
    if(k===0)text(c,'2026',270,687,'italic 17px Georgia',ink,'center');
    if(k===1)Imprints.emblem(c,k,270,680,22,ink);
    if(k===3)Imprints.emblem(c,k,270,682,17,accent);
  }
  function mount(c,im,w,h,mode,draw){
    const k=mode-3,x=-w/2,y=-h/2,[paper,ink,accent]=tones[k],pad=k===0?4:k===1?5:4;
    c.save();c.shadowColor=k===3?'#210e19aa':'#1e213a4d';
    c.shadowBlur=k===0?4:7;c.shadowOffsetX=k===2?3:1;c.shadowOffsetY=k===2?3:4;
    box(c,x-pad,y-pad,w+pad*2,h+pad*2,k===1?6:2);
    c.fillStyle=['#fffef7','#eaf0ef','#2245af','#f2d9c9'][k];c.fill();c.restore();
    draw(c,im,x,y,w,h);
    if(k===0){
      for(const sx of [-1,1])for(const sy of [-1,1]){
        c.save();c.scale(sx,sy);c.beginPath();c.moveTo(x-2,y-2);c.lineTo(x+8,y-2);c.lineTo(x-2,y+8);
        c.fillStyle='#d8ccad';c.fill();c.restore();
      }
    }else if(k===1){
      for(const Y of [y-2,-y+2])line(c,x+7,Y,-x-7,Y,'#8494b5',.8);
    }else if(k===2){
      for(let i=0;i<3;i++)fill(c,x+6+i*6,-y+.7,3,1.6,'#ffe44f');
    }else{
      line(c,x+4,-y+1.8,-x-4,-y+1.8,'#a16c7c',1);
    }
  }
  // A horizontal strip wastes most of a portrait sheet when a wide card sits
  // between two portraits. Try ordered row and column splits, fitting each
  // complete print inside its cell, and score the result at thumbnail size.
  function arrange(c,images,mode,draw){
    const count=images.length,cache={};
    const hero=[1.34,1.0,1.12,1.43][mode-3];
    function trees(start,end){
      const key=start+':'+end;
      if(cache[key])return cache[key];
      if(end-start===1)return [{index:start,weight:start===0?hero:1,ratio:images[start].width/images[start].height}];
      const choices=[];
      for(let cut=start+1;cut<end;cut++)for(const a of trees(start,cut))for(const b of trees(cut,end)){
        for(const across of [true,false])choices.push({a,b,across,weight:a.weight+b.weight,
          ratio:across?a.ratio+b.ratio:1/(1/a.ratio+1/b.ratio)});
      }
      cache[key]=choices;return choices;
    }
    function place(tree,x,y,w,h,result){
      if(tree.index!==undefined){
        const fitW=Math.min(w,h*tree.ratio),fitH=fitW/tree.ratio;
        result.push({i:tree.index,x:x+w/2,y:y+h/2,w:fitW,h:fitH});return;
      }
      const gap=mode===4?14:18,span=(tree.across?w:h)-gap;
      const ratioFraction=tree.across?tree.a.ratio/(tree.a.ratio+tree.b.ratio):tree.b.ratio/(tree.a.ratio+tree.b.ratio);
      const fraction=.48*ratioFraction+.52*tree.a.weight/tree.weight,first=span*fraction;
      if(tree.across){
        place(tree.a,x,y,first,h,result);place(tree.b,x+first+gap,y,span-first,h,result);
      }else{
        place(tree.a,x,y,w,first,result);place(tree.b,x,y+first+gap,w,span-first,result);
      }
    }
    let layout=[],best=-Infinity;
    for(const tree of trees(0,count)){
      const cells=[];place(tree,34,115,472,511,cells);
      const areas=cells.map(cell=>cell.w*cell.h);
      const total=areas.reduce((a,b)=>a+b,0),smallest=Math.min(...areas);
      const score=total*.59+smallest*count*.41+areas[0]*(hero-1);
      if(score>best){best=score;layout=cells;}
    }
    for(const cell of layout){
      const tilt=[-.014,0,.035,-.028][mode-3]*(cell.i%2?-1:1);
      c.save();c.translate(cell.x,cell.y);c.rotate(tilt);
      mount(c,images[cell.i],cell.w,cell.h,mode,draw);c.restore();
    }
  }
  return {backdrop,mount,arrange};
})();
