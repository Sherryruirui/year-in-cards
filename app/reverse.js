/* Reverse dies use the finished dimensions; the motifs keep their proportions
   on both the portrait and landscape stock. The second pass is the foil die. */
window.ReverseDies=(()=>{
  const tau=Math.PI*2;
  const papers=[
    ['#efe4e0','#faf2df','#cad7d8','#8c7989','#fffcf2'],
    ['#101c30','#293447','#142032','#cba56b','#fff1bb'],
    ['#e0e8d6','#f1ecd9','#bdcfbf','#4c6b68','#f3ffce'],
    ['#cfdfef','#fae8f0','#c9c3e3','#9776aa','#fff8fc'],
    ['#141b2c','#343147','#181929','#a99dc7','#deefb7'],
    ['#d9ddc9','#f5ecda','#d4c8af','#707955','#fff1cd'],
    ['#e4d8be','#faf4e6','#e1d6c0','#706b52','#fffae9'],
    ['#8c9daf','#c9d8dc','#a4afc6','#515e7c','#eaf9fc'],
    ['#f6c344','#ffe071','#ffc247','#16469a','#fff2be'],
    ['#351c2c','#63354a','#371e30','#ca99a1','#ffe0c8']
  ];
  function line(c,points,col,width=1,closed=false){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(closed)c.closePath();c.strokeStyle=col;c.lineWidth=width;c.stroke();
  }
  function oval(c,x,y,rx,ry,fill,stroke,width=1,angle=0){
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function gradient(c,x,y,X,Y,stops){const g=c.createLinearGradient(x,y,X,Y);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;}
  function ring(c,rx,ry,wave,count,phase,ink,width){
    const pts=[];for(let i=0;i<=320;i++){const a=tau*i/320,r=1+wave*Math.cos(a*count+phase);
      pts.push([rx*r*Math.cos(a),ry*r*Math.sin(a)]);}
    line(c,pts,ink,width,true);
  }
  function ticks(c,rx,ry,n,tall,ink){
    for(let i=0;i<n;i++){
      const a=tau*i/n,dx=Math.cos(a),dy=Math.sin(a),len=i%5===0?tall:tall*.42;
      line(c,[[rx*dx,ry*dy],[(rx+len)*dx,(ry+len)*dy]],ink,i%5===0?1.8:1);
    }
  }
  function printField(c,w,h,k,p,die){
    const [dark,mid,low,ink,bright]=p;
    c.fillStyle=die?'#181818':gradient(c,0,0,w,h,[dark,mid,low]);c.fillRect(0,0,w,h);
    if(!die){
      let state=27113+k;
      const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
      c.fillStyle=ink;c.globalAlpha=.09;
      for(let i=0;i<3300;i++){const x=rand()*w,y=rand()*h;c.fillRect(x,y,rand()*2+.65,.9);}
      c.globalAlpha=1;
    }
    for(const pad of [13,19]){
      CollectorEditions.box(c,pad,pad,w-pad*2,h-pad*2,k===7?16:9);
      c.lineWidth=pad===13?2.1:1;c.strokeStyle=pad===13?ink:bright;c.stroke();
    }
  }
  function shell(c,p){
    const [dark,mid,low,ink,light]=p;
    for(let j=0;j<6;j++)ring(c,165+j*4,173+j*4,.023,26,j*.84,j%3?ink:light,j%3?1:2.3);
    const end=a=>{const r=154+4*Math.cos(a*24);return [Math.sin(a)*r,67-Math.cos(a)*r*1.31];};
    for(let i=0;i<18;i++){
      const a=(i/18-.5)*2.68,b=((i+1)/18-.5)*2.68,[x,y]=end(a),[X,Y]=end(b);
      c.beginPath();c.moveTo(0,72);c.quadraticCurveTo(x*.68,y*.21+21,x,y);
      c.quadraticCurveTo((x+X)/2,(y+Y)/2-10,X,Y);c.quadraticCurveTo(X*.62,Y*.22+19,0,72);
      c.fillStyle=gradient(c,x,y,X+1,Y+1,[ink,mid,light,low]);c.fill();
    }
    for(let j=0;j<6;j++){const s=.43+j*.076,pts=[];
      for(let i=0;i<=110;i++){const [x,y]=end((i/110-.5)*2.68);pts.push([s*x,72+s*(y-72)]);}
      line(c,pts,j%2?mid:light,1.35);}
    const g=c.createRadialGradient(-5,75,1,0,82,17);[light,mid,ink,low].forEach((s,i)=>g.addColorStop([0,.4,.86,1][i],s));
    oval(c,0,82,17,17,g,light);oval(c,-4,76,3,2,light);
  }
  function brass(c,p){
    const [dark,mid,,gold,light]=p;
    for(let j=0;j<3;j++)ring(c,164+j*6,164+j*6,.025,16,j*.8,gold,j===1?2:1);
    for(let i=0;i<32;i++){const a=i*tau/32,b=a+tau/32,len=i%4?132:158;
      const pt=(r,t)=>[r*Math.sin(t),-r*Math.cos(t)];
      CollectorEditions.path(c,[pt(47,a),pt(len,a),pt(112,(a+b)/2)],gradient(c,...pt(58,a),...pt(len,b),[dark,gold,light]));
      line(c,[pt(53,b-.028),pt(119,b-.028)],gold,.9);}
    oval(c,0,0,44,44,mid,gold,3);ticks(c,34,34,24,4,gold);
    for(let n=0;n<4;n++){c.rotate(tau/4);CollectorEditions.path(c,[[0,-32],[8,0],[0,11],[-7,0]],gold);line(c,[[0,-32],[0,10]],light,1.5);}
  }
  function lunar(c,p){
    const [base,,low,ink,light]=p;
    c.save();c.rotate(-.28);
    for(let j=0;j<41;j++){
      const y=-151+j*7.5,xx=Math.sqrt(Math.max(0,154*154-y*y));
      const pts=[];for(let i=0;i<=64;i++){const x=(i/32-1)*xx;
        pts.push([x,y-23*Math.exp(-((x+34)**2/2100+(y-16)**2/3200))+9*Math.sin(x/39+y/42)*(1-(x/Math.max(1,xx))**2)]);}
      line(c,pts,j%4===0?ink:low,j%4===0?2.5:1.6);
    }
    oval(c,0,0,199,56,null,base,10);oval(c,0,0,199,56,null,ink,2.6);
    oval(c,-159,34,7,7,light,ink,2);c.restore();
    for(const [x,y,r] of [[94,-138,13],[-157,-68,8],[120,111,6]])CollectorEditions.sparkle(c,x,y,r,ink);
  }
  function candy(c,p,die){
    const [,mid,,ink,light]=p;
    c.save();c.rotate(-.33);oval(c,0,0,196,67,null,ink,4);
    for(let i=0;i<37;i++){const a=i*tau/37,x=196*Math.cos(a),y=67*Math.sin(a),r=i%4?3.5:6;
      oval(c,x,y,r,r,i%2?mid:light,ink,1.2);oval(c,x-r*.28,y-r*.40,r*.24,r*.15,light);}
    c.restore();CollectorEditions.star(c,0,-4,125,-.14,die);
    CollectorEditions.star(c,-142,76,32,.24,die,true);CollectorEditions.star(c,142,-80,23,.28,die,true);
    for(const [x,y,r] of [[-106,-98,13],[108,96,12],[141,55,5]])CollectorEditions.sparkle(c,x,y,r,light);
  }
  function record(c,p,die,md){
    const [dark,mid,low,ink,light]=p;
    oval(c,0,0,166,166,gradient(c,-135,-150,120,155,[dark,ink,low,dark,mid]),light,2);
    for(let j=0;j<36;j++){
      const r=58+j*2.9;oval(c,0,0,r,r,null,j%5?ink:light,j%5?.7:1.3);
    }
    c.save();c.beginPath();c.arc(0,0,163,0,tau);c.clip();
    for(const a of [.31,Math.PI+.31]){
      c.beginPath();c.moveTo(0,0);c.arc(0,0,166,a-.18,a+.16);c.closePath();c.globalAlpha=.26;c.fillStyle=light;c.fill();
    }c.restore();
    oval(c,0,0,48,48,md?mid:light,ink,2);oval(c,0,0,29,29,null,ink,1);oval(c,0,0,8,8,dark,ink,2);
    if(md){
      c.save();c.translate(119,-166);
      c.fillStyle=gradient(c,0,0,55,0,[ink,mid,light,low]);c.fillRect(0,0,57,333);
      for(let j=0;j<6;j++)line(c,[[7+j*8,9],[7+j*8,321]],ink,.65);
      CollectorEditions.box(c,17,70,21,134,9);c.fillStyle=dark;c.fill();c.strokeStyle=light;c.stroke();
      c.restore();
    }else ticks(c,179,179,90,8,ink);
  }
  function botanical(c,p,die,folio){
    const [,mid,,ink,light]=p;
    c.save();c.rotate(folio?.19:-.18);
    if(folio){for(let i=0;i<3;i++)oval(c,0,0,123+i*4,180+i*4,null,i===1?light:ink,i===1?3:1.3);}
    const stem=(x,y,len,tilt)=>{
      c.save();c.translate(x,y);c.rotate(tilt);c.scale(len/165,len/165);
      c.beginPath();c.moveTo(0,54);c.quadraticCurveTo(-12,-32,9,-135);c.strokeStyle=ink;c.lineWidth=2.7;c.stroke();
      for(let j=0;j<13;j++)for(const side of [-1,1]){
        const y=30-j*12+(side===1?3:0),x=-4+j*j*.057,L=15+32*Math.sin((j+1)*Math.PI/15);
        c.save();c.translate(x,y);c.scale(side,1);
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(L*.40,-24,L,-27);c.quadraticCurveTo(L*.71,-3,0,0);
        c.fillStyle=gradient(c,0,-21,L,0,[ink,mid,ink]);c.fill();c.lineWidth=.8;c.stroke();
        line(c,[[1,-1],[L*.85,-24]],light,.95);c.restore();
      }c.restore();};
    stem(0,86,209,.12);
    if(!folio){stem(-27,48,135,-.82);stem(23,59,148,.71);CollectorEditions.flower(c,82,-62,36,die);}
    c.restore();
  }
  function orange(c,p,die){
    const [,mid,,ink,light]=p,peel=die?'#aaa':'#ff7338',flesh=die?'#666':'#ed5a30';
    c.save();c.rotate(-.22);
    oval(c,3,5,153,153,ink);oval(c,0,0,153,153,peel,light,5);oval(c,0,0,136,136,light);
    for(let j=0;j<9;j++){
      const a=j*tau/9+.028,b=(j+1)*tau/9-.028;
      c.beginPath();c.moveTo(12*Math.cos(a),12*Math.sin(a));c.arc(0,0,127,a,b);c.closePath();
      c.fillStyle=j%3?peel:flesh;c.fill();
      for(let i=0;i<17;i++){const rad=40+(i*41%78),angle=a+.07+(b-a-.14)*((i*13%17)/17);
        oval(c,rad*Math.cos(angle),rad*Math.sin(angle),3.9,1.6,mid,null,1,angle);}
    }
    for(let j=0;j<95;j++){const a=j*tau/95;oval(c,144*Math.cos(a),144*Math.sin(a),1.7,1.3,mid);}
    c.restore();
  }
  function satin(c,p){
    const [dark,mid,low,ink,light]=p;
    for(let j=0;j<5;j++)ring(c,180+j*4,140+j*3,.012,40,j*.7,j===2?light:ink,j===2?1.7:.9);
    c.save();c.rotate(-.12);
    for(const side of [-1,1]){c.save();c.scale(side,1);
      const tail=new Path2D('M 5 1 C 25 13 26 56 85 97 L 59 95 L 46 111 C 35 68 10 44 -4 15 Z');
      c.fillStyle=gradient(c,7,7,84,107,[low,ink,light,ink,dark]);c.fill(tail);
      const loop=new Path2D('M 1 -3 C 30 -49 112 -93 128 -57 C 148 -14 87 26 9 9 Z');
      c.fillStyle=gradient(c,72,-64,89,22,[dark,ink,light,ink,mid]);c.fill(loop);
      c.strokeStyle=ink;c.lineWidth=2;c.stroke(loop);
      c.beginPath();c.moveTo(9,3);c.bezierCurveTo(50,-28,104,-45,122,-54);c.strokeStyle=low;c.lineWidth=3;c.stroke();
      c.setLineDash([3,4]);c.strokeStyle=light;c.lineWidth=1;c.stroke(tail);c.restore();}
    oval(c,0,3,14,20,gradient(c,-12,-3,12,3,[dark,ink,light,ink]),ink,1,-.22);c.restore();
  }
  const motifs=[shell,brass,lunar,candy,(c,p,d)=>record(c,p,d,false),(c,p,d)=>botanical(c,p,d,false),
    (c,p,d)=>botanical(c,p,d,true),(c,p,d)=>record(c,p,d,true),orange,satin];
  const cache=new Map();
  function make(w,h,k){
    const key=k+'/'+w+'/'+h;if(cache.has(key))return cache.get(key);
    const art=PrintArt.canvas(w,h),mask=PrintArt.canvas(w,h);
    [art,mask].forEach((cv,i)=>{
      const c=cv.getContext('2d'),die=Boolean(i),p=die?['#242424','#525252','#303030','#959595','#e3e3e3']:papers[k];
      printField(c,w,h,k,p,die);
      const horizontal=w>h;
      c.translate(w/2,h/2);const scale=Math.min(w,h)/550;c.scale(scale,scale);
      // The ornaments sit along the long axis, leaving room around the central die.
      for(const side of [-1,1]){
        c.save();if(horizontal)c.rotate(-Math.PI/2);c.scale(1,side);
        const end=Math.max(w,h)/scale/2;
        if(k===3||k===9||k===0){
          for(let j=0;j<4;j++){c.beginPath();c.moveTo(-221,end-52-j*8);
            c.bezierCurveTo(-112,end-12-j*5,-68,end-119-j*6,0,end-88-j*5);
            c.bezierCurveTo(68,end-119-j*6,112,end-12-j*5,221,end-52-j*8);
            c.strokeStyle=j===2?p[4]:p[3];c.lineWidth=j===2?2:1;c.stroke();}
          CollectorEditions.sparkle(c,0,end-64,10,p[3]);
        }else if([1,2,4,7].includes(k)){
          for(let j=0;j<3;j++)line(c,[[-219,end-61-j*8],[-84,end-61-j*8],[-61,end-85-j*8],[61,end-85-j*8],[84,end-61-j*8],[219,end-61-j*8]],p[3],j===1?2:1);
          for(let j=-3;j<=3;j++)line(c,[[j*7,end-58],[j*7,end-(j%2?69:75)]],p[3],1.5);
        }else{
          for(const X of [-1,1]){c.save();c.scale(X,1);line(c,[[215,end-87],[215,end-49],[137,end-49]],p[3],1.5);
            for(let j=0;j<3;j++)oval(c,193-j*10,end-64,2.7,2.7,p[3]);c.restore();}
        }
        c.restore();
      }
      motifs[k](c,p,die);
    });
    const result={art,mask};if(cache.size>=4)cache.delete(cache.keys().next().value);
    cache.set(key,result);return result;
  }
  return {make};
})();
