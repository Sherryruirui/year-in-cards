window.CardStands=(()=>{
  const {grad,oval,path,box,star,flower}=CollectorEditions;
  const TAU=Math.PI*2;
  function stroke(c,pts,col,width=1){
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.strokeStyle=col;c.lineWidth=width;c.stroke();
  }
  function block(c,x,y,w,h,r,fill,line){
    box(c,x,y,w,h,r);c.fillStyle=fill;c.fill();if(line){c.strokeStyle=line;c.lineWidth=1.2;c.stroke();}
  }
  function screw(c,x,y,r,light,dark){
    oval(c,x,y,r,r,grad(c,x-r,y-r,x+r,y+r,[light,dark,light]));
    stroke(c,[[x-r*.48,y+r*.38],[x+r*.48,y-r*.38]],dark,1.2);
  }
  function facet(c,points,thickness,top,side,rim){
    const bottom=points.map(([x,y])=>[x,y+thickness]);
    path(c,bottom,side);
    for(let i=0;i<points.length;i++){
      const j=(i+1)%points.length;
      path(c,[points[i],points[j],bottom[j],bottom[i]],side);
    }
    c.lineWidth=1.4;path(c,points,top,rim);
  }
  function shellTray(c,glow,pearl){
    glow(c,312,756,252,29,'74,53,80',.36);
    const tip=[300,752],edge=[];
    for(let i=0;i<=180;i++){
      const a=-1.48+i*2.96/180, r=1+.038*Math.cos(31*a);
      edge.push([300+239*r*Math.sin(a),739-95*r*Math.cos(a)-22*Math.sin(a)**2]);
    }
    const shape=[[290,760],[255,751],...edge,[344,751],[310,760]];
    const shellFill=grad(c,100,670,464,752,['#f6ebe7','#d2c7d8','#fff5eb','#c7ccda','#e9d9e3']);
    facet(c,shape,9,shellFill,grad(c,35,0,556,0,['#a69eaf','#f8e7e4','#b6a8b8','#e7e8ef']),'#fff9f2');
    c.save();path(c,shape);c.clip();
    for(let i=0;i<16;i++){
      const a=edge[Math.round(i*180/16)],m=edge[Math.round((i+.52)*180/16)],b=edge[Math.round((i+1)*180/16)];
      const fill=grad(c,a[0],a[1],b[0]+2,b[1]+1,['rgba(105,91,122,.26)','rgba(255,255,255,.45)','rgba(178,143,157,.13)']);
      path(c,[tip,a,m,b],fill);
      stroke(c,[tip,a],'rgba(255,255,252,.75)',1.2);
    }
    c.restore();pearl(c,300,754,6,false);pearl(c,92,723,11,false);pearl(c,78,727,6,true);
  }
  function theatre(c,glow){
    glow(c,314,760,283,31,'14,18,31',.65);
    for(let step=0;step<3;step++){
      const x=22+step*22,y=739-step*13,w=600-2*x;
      const top=[[x,y],[x+27,y-27],[x+w-27,y-27],[x+w,y],[x+w-15,y+13],[x+15,y+13]];
      facet(c,top,10,grad(c,x,y-22,x+w,y+15,['#9b896d','#625b56','#353847','#68635d']),grad(c,x,0,x+w,0,['#3a3940','#887354','#343441','#8c7859']),'#c9b58b');
      stroke(c,[[x+15,y+19],[x+w-15,y+19]],'#c6ab78',1.7);
    }
    for(const x of [69,531]){
      block(c,x-13,668,26,34,2,'#464550','#b5a37e');
      for(let i=0;i<5;i++)stroke(c,[[x-8+i*4,672],[x-8+i*4,696]],'#bbae8b',1);
      oval(c,x,666,14,7,'#98876b');
      glow(c,x,651,28,42,'248,213,155',.42);
      oval(c,x,654,9,15,grad(c,x,635,x,668,['#fff4cf','#e5c899','#a59984']));
    }
  }
  function printer(c,glow){
    glow(c,302,751,273,27,'42,66,65',.39);
    const top=[[41,715],[78,662],[502,662],[559,714],[541,734],[67,734]];
    facet(c,top,26,grad(c,78,653,495,744,['#f6f3da','#e0e3ca','#b8cabe']),grad(c,0,716,0,764,['#b7c4b6','#9fada2','#92a49d']),'#eff5da');
    block(c,102,694,393,17,8,'#51605a','#eef1db');
    block(c,111,698,377,6,3,'#2c3935');
    // A short receipt curls over the front edge of the printer.
    c.beginPath();c.moveTo(128,704);c.lineTo(232,704);c.bezierCurveTo(232,716,203,721,201,744);
    for(let i=0;i<=20;i++)c.lineTo(201-i*4.7,744+(i%2)*3);
    c.bezierCurveTo(112,731,120,721,128,704);c.fillStyle=grad(c,0,704,0,748,['#c6cbbd','#f8f5dc','#e9e6cd']);c.fill();
    for(let j=0;j<4;j++)stroke(c,[[124-j*2,721+j*4],[182-j*2,721+j*4]],'#9ba698',1.1);
    for(let i=0;i<7;i++)block(c,421+i*7,733,3,12,1.4,'#849489');
    oval(c,492,688,8,3,'#81a98c');oval(c,509,688,5,2.6,'#bd927f');
    for(const x of [77,527])screw(c,x,744,3.4,'#d1d5c3','#758079');
  }
  function charm(c,glow,pearl){
    glow(c,301,744,255,28,'96,72,116',.34);
    // Project a five-point acrylic key charm onto the tabletop. Its eyelet
    // is anchored to the near left point rather than floating in screen space.
    const pts=[];
    for(let i=0;i<10;i++){const a=-1.46+i*Math.PI/5,scale=i%2?.58:1;
      pts.push([300+279*scale*Math.cos(a),710+71*scale*Math.sin(a)]);}
    const fill=grad(c,45,660,519,759,['#a4ddef','#dbd4ff','#ffe6f5','#d4c1ed','#9bd9e9']);
    facet(c,pts,15,fill,grad(c,35,0,558,0,['#a9b6d8','#e0aff0','#b7d9ec','#b2bfdc']),'#fff7ff');
    const inner=pts.map(([x,y])=>[300+(x-300)*.91,710+(y-710)*.88]);
    path(c,inner,null,'rgba(255,255,255,.78)');
    c.lineWidth=2.2;oval(c,69,707,10,4,'#ada0c2','#f9f3ff');
    c.lineWidth=3;oval(c,56,713,20,7,null,'#b8aebe',-.17);c.lineWidth=1;oval(c,56,712,20,7,null,'white',-.17);
    for(let i=0;i<7;i++){const t=i/6;pearl(c,42+28*t,718+22*Math.sin(t*2.3),3.1,i%2);}
    star(c,74,739,11,.24,false,true);
  }
  function roadCase(c,glow){
    glow(c,309,757,285,25,'10,12,23',.67);
    const shape=[[42,707],[62,671],[520,671],[557,707],[546,714],[55,714]];
    facet(c,shape,48,grad(c,42,666,535,718,['#78778a','#504e64','#404353']),grad(c,44,0,558,0,['#232434','#474559','#252434']),'#bebccb');
    for(const y of [716,746,759]){stroke(c,[[54,y],[546,y]],y===746?'#9395ae':'#c2bccc',2);}
    for(const x of [59,541,167,434]){
      block(c,x-5,714,10,46,2,grad(c,x-5,0,x+6,0,['#747784','#d2cfd7','#81838e']));
      for(const y of [722,753])screw(c,x,y,2.2,'#ebeaee','#64646a');
    }
    for(const x of [122,477]){
      block(c,x-10,728,20,23,3,'#b1acb9','#686979');
      block(c,x-7,733,14,9,2,'#51505c');stroke(c,[[x-4,736],[x+4,736]],'#d4d1d8',2);
    }
    block(c,255,729,90,19,5,'#353541','#9090a1');
    block(c,263,736,75,6,3,'#aeabb6');
    for(let i=0;i<14;i++){c.fillStyle=i%4?'#a9a8c8':'#cdeaa5';c.fillRect(351+i*4,727,2,3);}
  }
  function book(c,glow){
    glow(c,308,751,276,29,'93,77,57',.41);
    function leaf(side,dy,col,outline){
      c.save();c.translate(300,dy);c.scale(side,1);
      c.beginPath();c.moveTo(0,682);c.bezierCurveTo(75,653,141,662,213,663);
      c.lineTo(263,737);c.bezierCurveTo(162,730,82,724,0,755);c.closePath();
      c.fillStyle=col;c.fill();if(outline){c.lineWidth=1;c.strokeStyle=outline;c.stroke();}c.restore();
    }
    for(const side of [-1,1]){
      leaf(side,10,'#8a9676','#758368');
      for(let i=5;i>=0;i--)leaf(side,i*1.5,i%2?'#d1c2a6':'#f8efd7','#c3b69f');
      leaf(side,0,grad(c,122,685,469,713,['#f9f3df','#e2d5b9','#f9f1d9']));
      for(let i=0;i<5;i++){
        const y=688+i*9;
        c.beginPath();c.moveTo(300+side*16,y);c.bezierCurveTo(300+side*97,y-25,300+side*132,y-17,300+side*(203+i*5),y-16);
        c.strokeStyle='rgba(137,137,109,.30)';c.lineWidth=1;c.stroke();
      }
    }
    path(c,[[346,735],[362,732],[393,759],[384,755],[382,764]],'#b98c88');
    c.beginPath();c.moveTo(452,736);c.quadraticCurveTo(470,716,517,703);c.strokeStyle='#88906d';c.lineWidth=2;c.stroke();
    for(let i=0;i<4;i++)oval(c,467+i*10,724-i*5,7,2.8,'#a8aa84',null,i%2?.45:-.55);
    flower(c,517,704,11);flower(c,499,709,6);
  }
  function draw(c,k,glow,pearl){
    c.save();[shellTray,theatre,printer,charm,roadCase,book][k](c,glow,pearl);c.restore();
  }
  return {draw};
})();
