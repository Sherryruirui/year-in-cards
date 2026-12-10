window.CollectionSets=(function(){
  const {star,sparkle,flower,grad,checks,oval,box,path}=CollectorEditions;
  const palettes=[
    {wall:['#f9d8e4','#d3cdea','#b7ddeb'],floor:['#f0e3f1','#e2d6e9','#d5cadd'],top:['#fbf7ff','#f2d9ed','#b5d9f0'],rim:['#cfafd5','#faf1ff','#d5b5db','#a7c8e1'],light:'255,235,220',tint:'157,223,248'},
    {wall:['#302c4a','#28293d','#232638'],floor:['#38384c','#282936','#191e30'],top:['#6f7695','#555875','#36384e'],rim:['#54586c','#c5c6f2','#4c4967','#36374d'],light:'202,180,255',tint:'164,214,250'},
    {wall:['#e4e4d3','#e8dfcd','#d4c3ab'],floor:['#eee3cd','#d8c7b4','#cebdad'],top:['#f4eedc','#e2d8bb','#cdbfab'],rim:['#a8a68d','#fff4db','#c3b79e','#91947a'],light:'255,242,214',tint:'189,206,158'}
  ];
  function pearl(c,x,y,r,blue){
    const g=c.createRadialGradient(x-r*.35,y-r*.50,r*.035,x,y,r);
    ['#ffffff',blue?'#def2ff':'#ffeff2',blue?'#b9c5dd':'#d8c5d5','#968ba5','#e7dce8'].forEach((s,i)=>g.addColorStop([0,.17,.57,.89,1][i],s));
    oval(c,x,y,r,r,g);oval(c,x-r*.34,y-r*.40,r*.18,r*.11,'rgba(255,255,255,.86)',null,-.48);
  }
  function backdrop(c,k){
    c.save();
    if(k===3){
      // A bead chain hung at the edge of a translucent display window.
      c.strokeStyle='rgba(255,252,255,.76)';c.lineWidth=2;c.beginPath();c.moveTo(-38,23);c.bezierCurveTo(50,88,15,164,64,222);c.stroke();
      for(let i=0;i<13;i++){
        const t=i/12,u=1-t,x=-38*u*u*u+150*u*u*t+45*u*t*t+64*t*t*t,y=23*u*u*u+264*u*u*t+492*u*t*t+222*t*t*t;
        pearl(c,x,y,3.8,i%2);
      }
      star(c,65,238,19,-.25);c.globalAlpha=.7;
      [[559,134,15],[577,153,7],[51,450,7],[486,41,8]].forEach(([x,y,r])=>sparkle(c,x,y,r,'#fff7fb'));
      c.strokeStyle='rgba(255,255,255,.65)';c.lineWidth=3;
      c.beginPath();c.ellipse(485,118,138,54,-.47,3.1,6.5);c.stroke();
    }else if(k===4){
      // Aluminium truss at the edge of the wings. The beams and distant
      // LEDs are on the optical backdrop, keeping the silhouette in focus.
      for(const side of [-1,1]){
        c.save();c.translate(side===1?573:23,196);c.rotate(side*.12);
        c.strokeStyle='rgba(158,157,183,.30)';c.lineWidth=1.5;
        c.beginPath();c.moveTo(-11,-75);c.lineTo(-11,153);c.moveTo(10,-75);c.lineTo(10,153);
        for(let i=0;i<9;i++){c.moveTo(-11,-75+i*25);c.lineTo(10,-51+i*25);c.lineTo(-11,-51+i*25);}
        c.stroke();c.restore();
      }
    }else if(k===5){
      c.save();c.translate(47,282);c.rotate(-.16);
      c.shadowColor='rgba(92,73,42,.17)';c.shadowBlur=9;c.shadowOffsetY=6;
      c.fillStyle='#ebe9d7';c.fillRect(-123,-167,195,255);c.shadowColor='transparent';
      checks(c,-123,-167,195,255,14,'rgba(152,167,122,.12)');
      c.fillStyle='rgba(211,166,142,.48)';c.fillRect(-60,-178,69,23);c.restore();
      c.save();c.translate(578,264);c.rotate(.15);c.fillStyle='#f8efdd';c.fillRect(-56,-137,131,212);
      for(let i=0;i<11;i++){c.fillStyle='#dfd4bd';c.fillRect(-45,-113+i*16,108,1);}
      c.fillStyle='#adaba0';oval(c,5,-131,5,5,'#9a9b87');c.restore();
    }else if(k===1){
      // Fine brass inlay in front of the velvet folds.
      for(let i=0;i<3;i++){
        c.lineWidth=i===1?1.5:.7;c.strokeStyle='rgba(228,207,164,.48)';
        c.beginPath();c.ellipse(300,248,258+i*5,218+i*5,0,Math.PI,Math.PI*2);c.stroke();
      }
    }else if(k===2){
      for(const x of [43,555])for(const y of [82,412]){
        c.strokeStyle='rgba(70,91,88,.56)';c.lineWidth=1.6;c.beginPath();c.arc(x,y,8,0,2*Math.PI);
        c.moveTo(x-13,y);c.lineTo(x+13,y);c.moveTo(x,y-13);c.lineTo(x,y+13);c.stroke();}
    }else if(k===0){
      // A fine necklace lying on the satin, kept away from the photograph.
      for(let i=0;i<46;i++){
        const t=i/45,a=3.47+t*2.42;
        const x=306+(282+6*Math.sin(t*4))*Math.cos(a),y=372+337*Math.sin(a);
        pearl(c,x,y,1.85+1.1*Math.sin(t*Math.PI),i%3===0);
      }
    }
    c.restore();
  }
  function surface(c,k,glow){
    c.save();
    if(k===0){
      glow(c,129,673,128,17,'255,244,238',.44,-.16);
      for(let i=0;i<3;i++)glow(c,479+i*9,654-i*4,21,2.4,'250,247,255',.32,-.31);
    }else if(k===1){
      glow(c,70,706,57,29,'222,180,123',.25);
      glow(c,531,706,56,24,'226,185,126',.19);
    }else if(k===2){
      // Misregistered ink swatches on a trimmed offcut beside the printer.
      c.save();c.translate(498,626);c.transform(1,.08,-.32,.43,0,0);c.rotate(.12);
      c.shadowColor='rgba(51,68,56,.29)';c.shadowBlur=4;c.shadowOffsetY=4;
      c.fillStyle='#e7e9d7';c.fillRect(-5,-4,96,53);c.shadowColor='transparent';
      ['#83b0ad','#c6a3b4','#d2c694','#55625b'].forEach((col,i)=>{c.fillStyle=col;c.fillRect(4+i*20,6,17,22);});
      for(let i=0;i<17;i++){c.fillStyle='#80928a';c.fillRect(4+i*4.7,35,1,i%4?4:8);}
      c.restore();
    }else if(k===3){
      glow(c,115,690,125,9,'255,241,252',.55,-.11);
      glow(c,462,705,129,11,'181,230,255',.54,-.10);
    }else if(k===4){
      c.strokeStyle='#242737';c.lineWidth=3;c.beginPath();c.moveTo(583,681);
      c.bezierCurveTo(533,674,549,652,574,658);c.bezierCurveTo(618,668,584,686,559,690);c.stroke();
      c.strokeStyle='#7e7890';c.lineWidth=.65;c.stroke();
      glow(c,495,678,83,12,'134,150,217',.19,-.12);
    }else{
      glow(c,127,649,175,35,'255,242,208',.29,-.18);
      c.save();c.translate(508,632);c.rotate(-.21);
      c.lineWidth=1.7;c.strokeStyle='#8c9070';c.beginPath();c.moveTo(-15,29);c.quadraticCurveTo(5,10,53,-9);c.stroke();
      for(let i=0;i<5;i++)oval(c,1+i*9,18-i*4.7,6.9,2.7,'#a3a583',null,i%2?.37:-.52);
      flower(c,52,-9,9);c.restore();
    }
    c.restore();
  }
  function base(c,k,glow){CardStands.draw(c,k,glow,pearl);}
  return {palettes,backdrop,surface,base};
}());
