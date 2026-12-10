/* Wordless foil plates. Coordinates are millimetre-proportional on a 550 × 850 master. */
window.CardPatterns = (function () {
  'use strict';
  const tau = 2 * Math.PI;
  const papers = [
    ['#f7f4ea','#eee0e6','#c3d3d6','#eeeae4'],
    ['#101d31','#24354b','#0d1b2b','#1a283d'],
    ['#d3e3d7','#a3c4c7','#d7c9dd','#e5e5c8']
  ];
  const inks = [
    ['#a79bab','#6f7288','#fcfaf2'],
    ['#92794f','#d4b680','#ffe9bc'],
    ['#72928f','#3e646d','#f5ffec']
  ];
  function ellipse(c,x,y,rx,ry,color,width,angle=0){
    c.beginPath(); c.ellipse(x,y,rx,ry,angle,0,tau); c.strokeStyle=color; c.lineWidth=width; c.stroke();
  }
  function stroke(c,points,color,width,close=false){
    c.beginPath(); points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(close)c.closePath(); c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function spark(c,x,y,r,color){
    c.beginPath();c.moveTo(x,y-r);
    c.quadraticCurveTo(x+r*.1,y-r*.11,x+r*.63,y);
    c.quadraticCurveTo(x+r*.1,y+r*.11,x,y+r);
    c.quadraticCurveTo(x-r*.1,y+r*.11,x-r*.63,y);
    c.quadraticCurveTo(x-r*.1,y-r*.11,x,y-r);c.fillStyle=color;c.fill();
  }
  function shell(c,x,y,size,palette){
    const [soft,ink,light]=palette; c.save(); c.translate(x,y); c.scale(size,size);
    const base=53, apex=a=>{const r=107+6*Math.cos(a*24);return [Math.sin(a)*r,base-Math.cos(a)*r*1.07];};
    const outline=[];
    for(let step=0;step<=240;step++)outline.push(apex(-1.22+step*2.44/240));
    stroke(c,[[0,base],...outline,[0,base]],ink,2.8,true);
    for(let i=-9;i<=9;i++){
      const a=i*.127,[ex,ey]=apex(a);
      c.beginPath();c.moveTo(i*.27,base-3);c.quadraticCurveTo(ex*.7,ey*.49+22,ex,ey+3);
      c.strokeStyle=i%2?soft:ink;c.lineWidth=i%2?1.2:2.4;c.stroke();
    }
    for(let i=1;i<=3;i++){
      const s=.52+i*.105;stroke(c,outline.map(([px,py])=>[px*s,base+(py-base)*s]),soft,.95);
    }
    ellipse(c,0,base+1,9,7,light,4);ellipse(c,0,base+1,10,8,ink,1.7);c.restore();
  }
  function pearl(c,p){
    const [soft,ink,light]=p;
    // Opposing tide lines frame the oval, leaving clear paper around the shell.
    for(let i=0;i<21;i++){
      for(const base of [0,850]){
        c.save();c.translate(0,base);c.scale(1,base?-1:1);c.beginPath();
        c.moveTo(-12,66+i*8);c.bezierCurveTo(104,25+i*4,171,148+i*8,278,104+i*5);
        c.bezierCurveTo(385,61+i*3,442,20+i*7,562,57+i*9);
        c.strokeStyle=i%5?soft:light;c.lineWidth=i%5?1.15:2.8;c.stroke();c.restore();
      }
    }
    ellipse(c,275,425,185,223,soft,1.5);ellipse(c,275,425,177,214,light,3);
    ellipse(c,275,425,173,210,ink,1.5);
    for(let i=0;i<94;i++){
      const a=i*tau/94, x=275+181*Math.cos(a), y=425+219*Math.sin(a);
      c.fillStyle=i%2?soft:ink;c.beginPath();c.arc(x,y,1.5,0,tau);c.fill();
    }
    shell(c,275,422,1.24,p);
    [256,565].forEach(y=>spark(c,275,y,12,ink));
    [118,432].forEach(x=>spark(c,x,425,6,soft));
    ellipse(c,275,517,3,3,soft,1.6);
  }
  function gold(c,p){
    const [soft,ink,light]=p;
    for(const flip of [false,true]){
      c.save();if(flip){c.translate(550,850);c.rotate(Math.PI);}
      for(let i=0;i<5;i++){
        const x=31+i*8,y=44+i*8;
        stroke(c,[[x,330-i*24],[x,135+i*4],[130+i*4,y],[420-i*4,y],[550-x,135+i*4],[550-x,330-i*24]],i===2?ink:soft,i===2?3:1.25);
      }
      stroke(c,[[115,106],[275,190],[435,106]],soft,1.5);
      spark(c,275,135,15,ink); c.restore();
    }
    for(let i=0;i<68;i++){
      const a=tau*i/68,end=i%2?126:146+11*Math.cos(a*8);
      stroke(c,[[275+80*Math.cos(a),425+80*Math.sin(a)],[275+end*Math.cos(a),425+end*Math.sin(a)]],i%4?soft:ink,i%4?1.35:2.6);
    }
    for(let i=0;i<3;i++)ellipse(c,275,425,63+i*6,63+i*6,i===1?light:ink,i===1?1:2.5);
    for(let i=0;i<8;i++){
      const a=tau*i/8,long=i%2?33:54;
      const pt=(r,t)=>[275+r*Math.sin(t),425-r*Math.cos(t)];
      const v=[pt(0,a),pt(11,a-.38),pt(long,a),pt(11,a+.38)];
      c.fillStyle=i%2?soft:ink;c.beginPath();v.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.fill();
      stroke(c,[pt(0,a),pt(long,a)],light,1.1);
    }
    [199,651].forEach(y=>{spark(c,275,y,10,ink);});
    [43,507].forEach(x=>{spark(c,x,425,18,ink);});
  }
  function orbit(c,p){
    const [soft,ink,light]=p;
    for(let j=-11;j<=11;j++){
      c.beginPath();for(let x=-5;x<=555;x+=4){
        const y=425+j*31+43*Math.sin(x/101+j*.24)+23*Math.sin(x/58-j*.28);
        x===-5?c.moveTo(x,y):c.lineTo(x,y);
      }c.strokeStyle=soft;c.lineWidth=j%4?1:2.6;c.stroke();
    }
    for(let i=0;i<4;i++){
      const angle=-.68+i*.43;
      ellipse(c,275,425,194-i*8,57+i*4,light,6,angle);
      ellipse(c,275,425,194-i*8,57+i*4,ink,2.7,angle);
    }
    spark(c,275,425,64,ink);spark(c,275,425,49,light);
    [[103,523,9],[415,306,14],[362,641,12],[164,212,9]].forEach(([x,y,r])=>spark(c,x,y,r,ink));
  }
  function paper(c,k){
    const wash=c.createLinearGradient(0,0,550,730);
    papers[k].forEach((v,i)=>wash.addColorStop(i/3,v));c.fillStyle=wash;c.fillRect(0,0,550,850);
  }
  function back(art,plate,k){
    [art,plate].forEach((c,i)=>{
      c.save();c.scale(c.canvas.width/550,c.canvas.height/850);
      const p=i?['#595959','#dfdfdf','#979797']:inks[k];
      if(i){c.fillStyle='#1b1b1b';c.fillRect(0,0,550,850);}else paper(c,k);
      c.save();c.beginPath();c.rect(20,20,510,810);c.clip();
      [pearl,gold,orbit][k](c,p);c.restore();
      for(const edge of [12,18]){
        c.strokeStyle=edge===12?p[1]:p[0];c.lineWidth=edge===12?2:1;
        c.strokeRect(edge,edge,550-2*edge,850-2*edge);
      }c.restore();
    });
  }
  function stamp(c,k,x,y,mask){
    const p=inks[k];
    const colors=mask?['#777','#eee','#999']:p;
    c.save();c.translate(x,y);
    if(k===0)shell(c,0,0,.19,colors);
    if(k===1){ellipse(c,0,0,11,11,colors[1],1.8);spark(c,0,0,18,colors[2]);}
    if(k===2){ellipse(c,0,0,17,7,colors[1],1.8,-.58);spark(c,2,-2,12,colors[2]);}
    c.restore();
  }
  return {back,paper,stamp};
}());
