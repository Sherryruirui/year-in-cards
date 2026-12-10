/* Original screen-print and foil plates. Coordinates refer to the unsealed artwork. */
window.PackPrints = (() => {
  const {oval,grad,path,box,star,flower,sparkle}=CollectorEditions;
  const tau=Math.PI*2;
  function ink(c,color,weight){c.strokeStyle=color;c.lineWidth=weight;c.stroke();}
  function line(c,x,y,X,Y,color,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);ink(c,color,w);}
  function panel(c,x,y,w,h,r,fill,edge,weight){
    box(c,x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(edge)ink(c,edge,weight||1);
  }
  function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function bead(c,x,y,r){
    const g=c.createRadialGradient(x-r*.33,y-r*.41,.1,x,y,r);
    ['#fffdf6','#f2e9e9','#a99aab','#e1e3e5','#a694a1'].forEach((v,i)=>g.addColorStop([0,.33,.71,.89,1][i],v));
    oval(c,x,y,r,r,g);
  }
  function dots(c,x,y,w,h,spacing,color){
    c.fillStyle=color;c.beginPath();
    for(let j=0;j<h/spacing;j++)for(let i=0;i<w/spacing;i++){
      const X=x+(i+j%2*.5)*spacing,Y=y+j*spacing,r=1+1.5*(1-j*spacing/h);
      c.moveTo(X+r,Y);c.arc(X,Y,r,0,tau);
    }c.fill();
  }
  function shell(c,x,y,r){
    c.save();c.translate(x,y);c.rotate(-.17);
    const points=[[0,0]],edge=[];
    for(let i=0;i<=168;i++){
      const a=-1.19+2.38*i/168;
      const l=r*(1-.13*a*a+.029*Math.cos(37*a));
      edge.push([Math.sin(a)*l,-Math.cos(a)*l]);
    }
    path(c,points.concat(edge),grad(c,-r,-r*.6,r,0,['#94899e','#eee1e2','#fffaec','#b7bbcb','#fcf1df']),'#9e8c9a');
    for(let i=0;i<edge.length-6;i+=6){
      const a=edge[i],b=edge[i+6];path(c,[[0,0],a,b],i%12?'rgba(82,60,86,.18)':'rgba(255,255,250,.66)');
      line(c,0,0,a[0],a[1],'#897d907a',1.1);
    }
    for(const f of [.84,.87,.965]){
      c.beginPath();edge.forEach(([X,Y],i)=>i?c.lineTo(X*f,Y*f):c.moveTo(X*f,Y*f));ink(c,'#fff8e2ab',1.6);
    }
    c.restore();
  }
  function nacre(c,b){
    rect(c,50,46,500,710,grad(c,48,70,550,702,['#b7b6c3','#f4e9e0','#e1d8de','#b9cbd0']));
    for(let i=0;i<23;i++){
      c.beginPath();c.moveTo(21,160+i*12);c.bezierCurveTo(187,68+i*9,310,316+i*11,600,150+i*9);ink(c,i%3?'#fff9ed89':'#90859577',i%3?1.4:2.2);
    }
    if(b){shell(c,145,667,138);shell(c,480,306,99);}else{
      c.save();c.translate(310,410);c.rotate(-.18);
      for(let i=0;i<4;i++){c.lineWidth=i===1?6:1.4;oval(c,0,0,171-i*5,224-i*5,null,i%2?'#fffaed':'#ab9fad');}c.restore();
      shell(c,317,486,208);
    }
    for(let i=0;i<43;i++){const x=53+i*12,y=555+65*Math.sin(i*.093-.9)+(b?-199:0);bead(c,x,y,4.7+2.4*Math.sin(i/42*Math.PI));}
    [[119,196],[479,486],[148,615]].forEach(([x,y])=>sparkle(c,x,y,11,'#fffdf5'));
  }
  function nocturne(c,b){
    rect(c,50,46,500,710,grad(c,60,80,540,730,['#142735','#142338','#092431','#253440']));
    const gold=grad(c,65,190,530,531,['#a77d48','#efcd8b','#fff0bd','#9b743f','#ead3a4']);
    for(let i=0;i<34;i++){const a=(i+.5)*Math.PI/34;c.beginPath();c.moveTo(303,483);c.lineTo(303+600*Math.cos(a),483-600*Math.sin(a));ink(c,'#b893602f',1.5);}
    for(let i=0;i<8;i++){const r=175-i*9;
      c.beginPath();c.moveTo(300-r,692);c.lineTo(300-r,363);c.arc(300,363,r,Math.PI,tau);c.lineTo(300+r,692);ink(c,i===1||i===6?gold:'#92764e',i===1?5:1.5);}
    const x=b?185:300,y=b?420:351,r=b?49:75;
    oval(c,x,y,r,r,gold);oval(c,x+22,y-16,r*.89,r*.89,'#142638');
    for(let i=0;i<27;i++){const X=92+(i*157)%416,Y=139+(i*87)%433;sparkle(c,X,Y,i%5?2.3:8,gold);}
    for(let i=0;i<6;i++){let y=563+i*15;path(c,[[71,y],[189,y-57],[275,y+8],[396,y-91],[529,y-17]],null,gold);}
    for(const x of [89,511]){line(c,x,137,x,672,gold,2);path(c,[[x,156],[x+7,169],[x,182],[x-7,169]],gold);}
  }
  function thermal(c,b){
    rect(c,50,46,500,710,'#d9e3d8');
    for(let y=92;y<713;y+=14)line(c,64,y,537,y,'#4a6a663e',1);
    for(let x=75;x<540;x+=32)line(c,x,86,x,709,'#4a6a6633',1);
    c.save();c.translate(b?225:302,b?411:370);c.rotate(-.2);
    for(let row=0;row<56;row++){
      const t=row/55;const points=[];
      for(let col=0;col<=90;col++){const x=(col/90-.5)*410;
        const a=(x+52-25*Math.sin(t*5))/71,d=(x-80+t*25)/48;
        const y=t*237-168*Math.exp(-a*a)*Math.pow(Math.sin(Math.PI*t),.7)-116*Math.exp(-d*d)*Math.sin(Math.PI*t)-74;points.push([x,y]);}
      c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineTo(205,t*237-68);c.lineTo(-205,t*237-68);c.closePath();c.fillStyle='#cfdbcf';c.fill();
      c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));ink(c,row%7===0?'#168b82':'#172d31',2.4);
    }c.restore();
    for(let i=0;i<11;i++){const x=96+i*12;rect(c,x,615,5,24+(i%3)*9,i%3?'#3b5353':'#de827f');}
    dots(c,401,150,99,74,7,'#375551');
  }
  function sugar(c,b){
    rect(c,50,46,500,710,grad(c,50,120,550,650,['#b9e8ef','#e6d4eb','#fbcad9']));
    c.save();c.rotate(-.18);
    for(let i=-2;i<17;i++){rect(c,i*53,40,19,800,'#ffffff49');rect(c,0,i*53,745,19,'#ffffff56');}c.restore();
    c.save();c.translate(305,411);c.rotate(-.57);c.lineWidth=8;oval(c,0,0,235,91,null,'#806392');c.lineWidth=4;oval(c,0,-3,235,91,null,'#fff6ed');c.restore();
    if(!b){star(c,305,370,131,-.13);star(c,417,495,58,.27,false,true);star(c,142,488,38,.10);}
    else{star(c,157,311,70,-.23);star(c,431,553,74,.17,false,true);}
    for(let i=0;i<28;i++){let x=68+i*17.2,y=508+104*Math.sin(i*.118+.35);bead(c,x,y,5.4);}
    [[127,176,16],[473,218,24],[242,641,12],[91,377,9],[447,615,13]].forEach(([x,y,r])=>sparkle(c,x,y,r,'#fffdf2'));
  }
  function ticket(c,b){
    rect(c,50,46,500,710,'#202034');
    for(let i=0;i<31;i++)line(c,60,116+i*19,541,116+i*19,'#524f6840',1);
    c.save();c.translate(300,401);c.rotate(-.167);
    panel(c,-182,-188,364,371,9,'#b8accf','#eee3dc',3);
    panel(c,-170,-175,340,343,5,'#333046','#4d455c',2);
    oval(c,-39,-26,102,102,'#d9a9d0');oval(c,13,-44,84,84,'#333046');
    for(let i=0;i<35;i++){const x=-148+i*8.7;const h=13+58*Math.pow(Math.abs(Math.sin(i*.23)*(1+.39*Math.sin(i*.81))),2);
      line(c,x,103-h,x,108,'#d7eca6',3.8);}
    for(let i=0;i<30;i++)rect(c,-161+i*11,131,5,2,'#ecdee5');
    for(const x of [-182,182])oval(c,x,115,10,10,'#202034');c.restore();
    if(b){dots(c,66,133,150,69,8,'#bdc49d79');}else{for(let i=0;i<11;i++)line(c,101+i*9,635,104+i*9,664,'#b9afcc',i%3+1);}
  }
  function leaf(c,x,y,length,angle,color){
    c.save();c.translate(x,y);c.rotate(angle);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-length*.39,-length*.48,-length*.12,-length*.78,0,-length);
    c.bezierCurveTo(length*.28,-length*.68,length*.33,-length*.29,0,0);c.fillStyle=color;c.fill();
    line(c,0,-2,0,-length*.93,'#edf0ce91',1.5);c.restore();
  }
  function field(c,b){
    rect(c,50,46,500,710,'#d8ddbb');
    for(let i=0;i<42;i++)line(c,58,100+i*15,544,100+i*15,'#73795545',.9);
    c.save();c.translate(305,399);c.rotate(-.07);panel(c,-169,-222,338,447,1,'#fbedd4','#abb192',2);
    for(let j=0;j<22;j++)line(c,-151,-192+j*18,151,-192+j*18,'#a6988840',1);
    for(let s=0;s<3;s++){const x=-13+s*15,endX=[-96,25,107][s],endY=[-106,-155,-67][s];
      c.beginPath();c.moveTo(x,184);c.quadraticCurveTo(x-8,22,endX,endY);ink(c,'#61724c',3.6);
      for(let j=0;j<5;j++){const t=j/7+.10;leaf(c,x+(endX-x)*t*t,184+(endY-184)*t,44+s*6,(j%2?1:-1)*(.49+s*.12),'#90985e');}
      flower(c,endX,endY,b?27:38+s*5);}
    rect(c,-63,106,122,26,'#b99e6677');c.restore();
    for(const [x,y] of [[108,153],[478,637]]){c.save();c.translate(x,y);c.rotate(-.52);rect(c,-43,-11,86,22,'#ddc6a7df');c.restore();}
  }
  function folio(c,b){
    rect(c,50,46,500,710,'#f1e7d0');
    c.save();c.translate(b?345:299,400);c.rotate(-.085);
    rect(c,-172,-205,345,410,'#d4c3a1');rect(c,-181,-213,345,410,'#f9edd0');
    c.save();c.beginPath();c.rect(-168,-200,320,382);c.clip();
    oval(c,74,-83,99,99,'#cf6a42');rect(c,-180,93,348,95,'#acaa7f');
    for(let i=0;i<33;i++){const x=-210+i*12;line(c,x,200,x+260,-205,'#715c445e',1.2);}
    c.beginPath();c.moveTo(-85,95);c.bezierCurveTo(-143,10,-70,-48,-68,-112);c.lineTo(-7,-112);c.bezierCurveTo(-44,-32,68,-8,23,95);c.closePath();c.fillStyle='#394837';c.fill();
    for(let i=0;i<8;i++){const y=-101-i*11;leaf(c,-34+i*3,y,43,.52+i*.13,'#6d7856');}
    c.restore();c.restore();
    for(let i=0;i<7;i++)rect(c,82+i*20,650,14,8,['#46513c','#9eab88','#bd8c63','#c9643e','#ddd0ac','#a79a83','#e2d9bd'][i]);
  }
  function minidisc(c,b){
    rect(c,50,46,500,710,grad(c,50,130,543,695,['#466688','#b0cedb','#849dbb']));
    panel(c,76,168,449,464,23,'#b1c6d2','#415878',4);panel(c,87,180,426,437,17,'#576f8a','#e2f0ee',2);
    const x=b?317:295,y=405,r=174;
    oval(c,x,y,r,r,'#abbdcf');
    for(let i=0;i<150;i++){let a=i*tau/150;const col=['#566e8f','#8abdd4','#e6f2ed','#b7b3cf','#cceaf0','#8b9fb9'][Math.floor((1+Math.sin(3*a+.5*Math.cos(a)))*2.49)];
      c.beginPath();c.moveTo(x,y);c.arc(x,y,r,a,a+tau/150+.004);c.closePath();c.fillStyle=col;c.fill();}
    for(let i=39;i<r;i+=3.7){c.lineWidth=.75;oval(c,x,y,i,i,null,'#344b6f78');}
    oval(c,x,y,36,36,'#dfebe6','#49607d');oval(c,x,y,15,15,'#415674');
    path(c,[[81,176],[245,176],[237,230],[176,244],[162,487],[82,524]],grad(c,84,0,240,0,['#c7d1d6','#7c93a7','#d5e3e6']),'#506780');
    for(let i=0;i<14;i++)line(c,101+i*3,247,98+i*3,460,'#6a829b',1.2);
    for(let X of [101,501])for(let Y of [194,605]){oval(c,X,Y,5.4,5.4,'#738797','#d9ebed');line(c,X-3,Y+2,X+3,Y-2,'#34485e',1.4);}
  }
  function orange(c,x,y,r,angle){
    c.save();c.translate(x,y);c.rotate(angle);oval(c,0,0,r,r,'#ee552d','#ab4327');oval(c,0,0,r*.935,r*.935,'#fff0be');
    for(let i=0;i<10;i++){const a=i*tau/10+.028,b=(i+1)*tau/10-.028;c.beginPath();c.moveTo(8*Math.cos((a+b)/2),8*Math.sin((a+b)/2));c.arc(0,0,r*.86,a,b);c.closePath();c.fillStyle=i%3?'#f69a2e':'#f9af3b';c.fill();
      for(let t=1;t<=4;t++){const theta=a+(b-a)*t/5;line(c,Math.cos(theta)*r*.28,Math.sin(theta)*r*.28,Math.cos(theta)*r*.77,Math.sin(theta)*r*.77,'#ffe4a58a',2);}}
    c.restore();
  }
  function soda(c,b){
    rect(c,50,46,500,710,'#ffcf50');dots(c,55,130,492,205,12,'#df7e29');
    c.beginPath();c.moveTo(44,482);c.bezierCurveTo(221,532,335,166,555,249);c.lineTo(555,479);c.bezierCurveTo(328,425,263,707,44,632);c.closePath();c.fillStyle='#284a93';c.fill();
    orange(c,b?185:273,b?510:414,b?110:133,-.27);orange(c,476,195,68,.37);leaf(c,315,293,90,.81,'#32794f');
    for(let i=0;i<18;i++){let x=78+(i*91)%447,y=160+(i*81)%502,r=3+(i*7)%15;c.lineWidth=2;oval(c,x,y,r,r,null,'#ffedd5');}
    for(let i=0;i<19;i++){rect(c,54+i*26,646+(i%2)*12,26,12,'#e96635');}
  }
  function encore(c,b){
    const burgundy=grad(c,65,70,530,704,['#331e37','#793548','#351e31']);
    rect(c,50,46,500,710,burgundy);
    for(let side of [-1,1]){c.save();c.translate(300,0);c.scale(side,1);
      for(let i=0;i<12;i++){const x=8+i*19;c.beginPath();c.moveTo(x,80);c.bezierCurveTo(x+32,240,187,370,228,425);
        c.quadraticCurveTo(191,547,137+i*8,704);ink(c,i%3?'#a25865':'#592a40',i%3?6:13);}
      c.beginPath();c.moveTo(2,95);c.bezierCurveTo(41,274,113,360,231,421);ink(c,'#d5ae83',3);
      for(let i=0;i<13;i++)bead(c,115+i*9,343+i*6,3.1);c.restore();}
    if(!b){
      for(let i=0;i<3;i++){c.lineWidth=i===1?4:1.1;oval(c,300,404,106+i*6,132+i*6,null,'#d6ac84');}
      c.save();c.translate(297,400);c.rotate(-.12);Imprints.emblem(c,3,0,0,83,'#e5b5b3');c.restore();
      for(let j=0;j<11;j++){bead(c,300,494+j*8,3.6);}path(c,[[300,579],[311,597],[300,613],[289,597]],'#dfc6a6','#eeddba');
    }else{Imprints.emblem(c,3,150,385,51,'#dca6a5');Imprints.emblem(c,3,442,498,48,'#dca6a5');}
  }
  const plates=[nacre,nocturne,thermal,sugar,ticket,field,folio,minidisc,soda,encore];
  function draw(c,k,back){
    c.save();c.beginPath();c.rect(52,46,496,706);c.clip();
    if(back){c.translate(600,0);c.scale(-1,1);}
    plates[k](c,back);
    c.restore();
  }
  return {draw};
})();
