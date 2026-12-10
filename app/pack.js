/* The sleeve, its torn strip, and the printed card are separate drawing layers. */
window.FoilPack = (function () {
  'use strict';
  const left = 53, right = 547, top = 46, bottom = 751, seam = 117;
  const width = right - left;
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => {const t = clamp(value); return t*t*(3-2*t);};
  const tornY = x => seam + Math.sin(x*.23)*2.8 + Math.sin(x*.67)*1.5 + Math.sin(x*1.3)*.8;
  const palettes = [
    ['#625e72','#d6d3da','#f1efef','#aaadc0','#c4d7d7','#ac98b0','#393641'],
    ['#101c30','#7d796e','#e1cc99','#38445c','#283952','#887d68','#f6e1b0'],
    ['#475464','#b2d9cd','#dfc6eb','#87c4c7','#deecbb','#b499cb','#22363e'],
    ['#aca0ba','#d5dff0','#fff2fb','#dbb9d7','#bce4ec','#d9a1c0','#604963'],
    ['#171b2d','#61607b','#bcb3e2','#37364d','#51617a','#857a9b','#e0f6af'],
    ['#9a937c','#eddfbe','#fff7de','#c9bba5','#d9dfc4','#b9bd9f','#4f5645']
  ].concat(Imprints.packColors);
  function surface(k,back) {
    const canvas=PrintArt.canvas(600,800),g=canvas.getContext('2d'),p=palettes[k];
    PackPrints.draw(g,k,back);
    if(back){
      // A folded fin seal casts a narrow shadow on the reverse.
      const fold=g.createLinearGradient(287,0,312,0);
      [[0,'rgba(20,17,31,0)'],[.16,'rgba(20,17,31,.12)'],[.23,p[1]],[.32,p[2]],[.85,p[1]],[.92,p[3]],[1,'rgba(20,17,31,0)']].forEach(stop=>fold.addColorStop(stop[0],stop[1]));
      g.fillStyle=fold;g.fillRect(287,top+29,25,bottom-top-59);
    }
    for(const start of [top+3,bottom-32]){
      const lip=g.createLinearGradient(0,start,0,start+30);
      lip.addColorStop(0,p[0]);lip.addColorStop(.18,p[1]);lip.addColorStop(.58,p[2]);lip.addColorStop(.89,p[1]);lip.addColorStop(1,p[0]);
      g.fillStyle=lip;g.fillRect(left,start,width,30);
      for(let x=left;x<right;x+=5){g.fillStyle='rgba(17,20,30,.14)';g.fillRect(x,start+1,1.5,26);g.fillStyle='rgba(255,255,255,.30)';g.fillRect(x+2,start+1,1,26);}
      g.fillStyle='rgba(25,22,36,.20)';g.fillRect(left,start+30,width,1);
    }
    // Die-cut the teeth and opening notch into both plates, including the heat seals.
    g.globalCompositeOperation='destination-in';g.fillStyle='#fff';g.beginPath();g.moveTo(left,top);
    for(let x=left;x<right;x+=3)g.lineTo(x,top+(Math.round((x-left)/3)%2)*2);
    g.lineTo(right,top);
    if(back){g.lineTo(right,seam-8);g.lineTo(right-11,seam-2);g.lineTo(right,seam+2);}
    g.lineTo(right,bottom);
    for(let x=right;x>left;x-=6)g.lineTo(x,bottom-(Math.round((right-x)/6)%2)*3);
    g.lineTo(left,bottom);
    if(!back){g.lineTo(left,seam+2);g.lineTo(left+11,seam-2);g.lineTo(left,seam-8);}
    g.closePath();g.fill();g.globalCompositeOperation='source-over';
    return canvas;
  }
  function create(canvas,hint,complete){
    const ctx=canvas.getContext('2d');let card,skin,reverse,bounds,view,ratio=1,k=0,reduced=false,active=false;
    let landscape=false,progress=0,exit=0,drag=null,anim=0,autoPlaying=false;
    const turn=Math.PI*2,friction=3.5,model=PackMesh.create();
    let pose=PackMesh.identity(),speed=[0,0],bend=[0,0],bendSpeed=[0,0],displayScale=1,tug=0;
    // The very narrow projected edge still needs a finger-sized hit area.
    const instructions='上下左右拖动看卡包 · 从缺口向右撕开';
    function relax(dt,target){
      const spring=13,decay=Math.exp(-spring*dt);
      for(let i=0;i<2;i++){
        const delta=bend[i]-target[i],v=bendSpeed[i]+spring*delta;
        bend[i]=target[i]+(delta+v*dt)*decay;
        bendSpeed[i]=(bendSpeed[i]-spring*v*dt)*decay;
      }
    }
    function loadPose(){return PackMesh.matrix(pose);}
    function start(art,edition,shortMotion,wide){
      landscape=!!wide;
      cancelAnimationFrame(anim);card=art;k=edition;skin=surface(k,false);reverse=surface(k,true);reduced=shortMotion;
      pose=PackMesh.identity();speed=[0,0];bend=[0,0];bendSpeed=[0,0];displayScale=1;tug=0;model.set(skin,reverse,k);
      active=true;autoPlaying=false;progress=0;exit=0;drag=null;hint.textContent=instructions;
    }
    function resize(box,viewport){
      if(!active)return;bounds=box;view=viewport;
      ratio=Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(1600000/Math.max(1,view.width*view.height)));
      const w=Math.max(1,Math.round(view.width*ratio)),h=Math.max(1,Math.round(view.height*ratio));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}render();
    }
    function frontEdge(x){
      const local=clamp((left+width*progress-x)/40);
      const swell=Math.sin(Math.PI*(x-left)/width);
      return seam+local*(tornY(x)-seam+3+swell*(20*progress+19*Math.sin(Math.PI*exit)));
    }
    function pathEdge(from,to,fn){
      const count=Math.max(1,Math.ceil(Math.abs(to-from)/3));for(let i=1;i<=count;i++){const x=from+(to-from)*i/count;ctx.lineTo(x,fn(x));}
    }
    function pouch(bodyDrop){
      ctx.save();ctx.translate(0,bodyDrop);
      ctx.beginPath();ctx.moveTo(left,seam);ctx.quadraticCurveTo(300,seam-18*progress,right,seam);ctx.lineTo(right,bottom);ctx.lineTo(left,bottom);ctx.closePath();
      const lining=ctx.createLinearGradient(0,85,0,176);lining.addColorStop(0,'#d5cfd4');lining.addColorStop(.54,'#53515e');lining.addColorStop(1,'#211e2d');
      ctx.fillStyle=lining;ctx.shadowColor='rgba(26,22,37,.33)';ctx.shadowBlur=12;ctx.shadowOffsetY=8;ctx.fill();ctx.restore();
    }
    function front(bodyDrop){
      ctx.save();ctx.translate(0,bodyDrop);ctx.beginPath();ctx.moveTo(left,frontEdge(left));pathEdge(left,right,frontEdge);
      ctx.lineTo(right,bottom-3);for(let x=right;x>left;x-=6)ctx.lineTo(x,bottom-(Math.round((right-x)/6)%2)*3);
      ctx.lineTo(left,seam+8);ctx.closePath();ctx.save();ctx.clip();ctx.drawImage(skin,0,0);
      const fold=ctx.createLinearGradient(0,seam,0,seam+65);fold.addColorStop(0,'rgba(32,27,46,.43)');fold.addColorStop(.38,'rgba(255,255,255,.29)');fold.addColorStop(1,'rgba(255,255,255,0)');
      ctx.globalAlpha=progress;ctx.fillStyle=fold;ctx.fillRect(left,seam,width,65);
      const tip=left+progress*width,tension=Math.sin(Math.PI*progress);
      const contact=ctx.createRadialGradient(tip,frontEdge(tip),0,tip,frontEdge(tip),32);
      contact.addColorStop(0,'rgba(255,253,245,.36)');contact.addColorStop(1,'rgba(255,253,245,0)');
      ctx.globalAlpha=tension;ctx.fillStyle=contact;ctx.fillRect(tip-32,seam-12,64,64);
      ctx.restore();
      ctx.strokeStyle='rgba(255,251,249,.82)';ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(left,frontEdge(left));pathEdge(left,left+width*progress,frontEdge);ctx.stroke();ctx.restore();
    }
    function strip(){
      const tip=left+progress*width;
      const fly=ease(exit/.63),lift=progress*(64+tug),roll=Math.sin(progress*Math.PI/2);
      ctx.save();ctx.translate(right+133*fly,seam-123*fly+66*fly*fly);ctx.rotate(fly*.72);ctx.translate(-right,-seam);ctx.globalAlpha=1-fly;
      // Each band of foil bends about the moving tear front; the unbroken end stays fixed.
      for(let x=left;x<right;x+=3){
        const distance=clamp((tip-x)/width);const bend=Math.sqrt(distance);
        const xx=x+distance*(.27*width*roll),yy=-lift*bend-18*roll*Math.sin(Math.PI*distance);
        const nextDist=clamp((tip-Math.min(right,x+3))/width);
        const ww=3+(nextDist-distance)*(.27*width*roll);
        const yTop=top+(Math.floor((x-left)/3)%2)*2;
        const cut=seam+(tornY(x)-seam)*clamp((tip-x)/22);
        const curl=2.48*roll*Math.sin(Math.PI*Math.min(1,distance*1.18))+.64*fly;
        const h=(cut-yTop+1)*Math.cos(curl),edge=cut+yy;
        if(h>=0)ctx.drawImage(skin,x,yTop,3,cut-yTop+1,xx,edge-h,ww+.65,Math.max(.5,h));
        else{
          const light=Math.round(182+56*Math.cos(curl*3));ctx.fillStyle='rgb('+light+','+(light+2)+','+(light+6)+')';
          ctx.fillRect(xx,edge,ww+.65,-h);ctx.fillStyle='rgba(66,63,74,.35)';ctx.fillRect(xx,edge-h-2,ww+.65,1.7);
        }
        if(distance>0){ctx.fillStyle='rgba(255,255,255,'+(.45*bend)+')';ctx.fillRect(xx,edge-1.5,ww+.55,1.8);}
      }
      if(progress<.98){ctx.fillStyle='#413b4d';ctx.beginPath();ctx.moveTo(tip,seam+1);ctx.lineTo(tip+10,seam-3);ctx.lineTo(tip,seam-8);ctx.fill();}
      ctx.restore();
    }
    function render(){
      if(!bounds||!active)return;
      canvas.parentNode.classList.toggle('ejecting',exit>0);
      ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.setTransform(bounds.width*ratio/600,0,0,bounds.height*ratio/800,bounds.left*ratio,bounds.top*ratio);
      const matrix=loadPose();
      const face=Math.abs(matrix[8])<.12?'edge':matrix[8]>0?'front':'back';
      canvas.dataset.face=face;
      canvas.dataset.state=exit>0?'emerging':progress>0?'tearing':'sealed';
      if(!progress&&!exit){
        const bx=bend[0]+matrix[1]*.06,by=bend[1]+matrix[7]*.08;
        // Fit the diagonal and the edge-on packet inside the usable stage.
        let halfW=0,halfH=0;
        for(const u of [0,1])for(const v of [0,1]){
          const corner=PackMesh.point(u,v,1,matrix,bx,by);
          halfW=Math.max(halfW,Math.abs(corner[0]-300));halfH=Math.max(halfH,Math.abs(corner[1]-400));
        }
        displayScale=Math.min(1,291/(halfW+6),389/(halfH+6));
        ctx.save();ctx.translate(300,400);ctx.scale(displayScale,displayScale);ctx.translate(-300,-400);
        model.draw(ctx,matrix,bx,by);ctx.restore();return;
      }
      ctx.save();
      ctx.translate(300,400);ctx.transform(matrix[0],matrix[1],matrix[3],matrix[4],0,0);ctx.translate(-300,-400);
      const bodyDrop=ease((exit-.08)/.92)*Math.max(985,(view.height-bounds.top)/bounds.height*800+75);
      pouch(bodyDrop);
      ctx.save();const inside=landscape?.86:.84;
      const scale=inside+(1-inside)*ease(exit),lift=(landscape?-72:38)*(1-ease(exit))-73*Math.sin(Math.PI*ease(exit/.77));
      const release=Math.sin(Math.PI*exit);
      ctx.translate(300+release*(landscape?6:11),400+lift);ctx.rotate(release*(landscape?-.037:.046));ctx.scale(scale,scale);ctx.drawImage(card,-300,-400,600,800);ctx.restore();
      front(bodyDrop);strip();
      if(exit>0&&exit<.64){
        const a=Math.sin(Math.PI*exit/.64)*.75;ctx.save();ctx.globalAlpha=a;
        const X=right-25-17*exit,Y=frontEdge(X)+bodyDrop-4;
        CollectorEditions.sparkle(ctx,X,Y,6*a,'#fff8e8');ctx.restore();
      }
      ctx.restore();
    }
    function stopMotion(){cancelAnimationFrame(anim);anim=0;speed=[0,0];bendSpeed=[0,0];}
    function finish(){stopMotion();active=false;autoPlaying=false;drag=null;skin=null;reverse=null;card=null;model.release();complete();}
    function auto(){
      if(!active||autoPlaying)return;
      stopMotion();drag=null;autoPlaying=true;
      if(reduced){finish();return;}
      const origin=pose.slice(),deflection=bend.slice();
      const alignMs=Math.min(395,Math.acos(Math.min(1,Math.abs(origin[3])))*290+Math.hypot(...bend)*90);
      const initial=progress,tearMs=Math.max(0,660*(1-initial)),startTime=performance.now();
      function step(now){
        const elapsed=now-startTime;
        const remaining=alignMs?1-ease(elapsed/alignMs):0;
        pose=PackMesh.align(origin,1-remaining);bend=deflection.map(x=>x*remaining);
        if(elapsed<alignMs){render();anim=requestAnimationFrame(step);return;}
        const time=elapsed-alignMs;
        progress=tearMs?initial+(1-initial)*ease(time/tearMs):1;
        exit=ease((time-tearMs-95)/970);
        if(exit>0)hint.textContent='';else if(progress>.05)hint.textContent='封条正在分离';
        if(exit>=1){finish();return;}render();anim=requestAnimationFrame(step);
      }anim=requestAnimationFrame(step);
    }
    function down(x,y){
      if(!active||autoPlaying||drag||!bounds)return;
      const localX=300+((x-bounds.left)*600/bounds.width-300)/displayScale,localY=400+((y-bounds.top)*800/bounds.height-400)/displayScale;
      const m=loadPose(),tip=PackMesh.point(progress,(seam-top)/(bottom-top),1,m,bend[0],bend[1]);
      if(m[8]>.32&&m[0]>.52&&Math.abs(localY-tip[1])<41&&localX>tip[0]-26&&localX<tip[0]+51){
        stopMotion();drag={mode:'tear',x,y,progress,origin:pose.slice()};return;
      }
      if(progress)return;
      // Project the convex outline of a thin sleeve. Use its two main axes as separating axes.
      const corners=[];
      for(const u of [0,.5,1])for(const v of [0,.5,1])for(const side of [-1,1])corners.push(PackMesh.point(u,v,side,m,bend[0],bend[1]));
      for(const [X,Y] of [[1,0],[0,1],[-m[1],m[0]],[-m[4],m[3]]]){
        const n=Math.hypot(X,Y);if(n<.02)continue;
        const offsets=corners.map(pt=>(pt[0]*X+pt[1]*Y)/n),d=(localX*X+localY*Y)/n;
        if(d<Math.min(...offsets)-23||d>Math.max(...offsets)+23)return;
      }
      stopMotion();
      drag={mode:'spin',lastX:x,lastY:y,lastTime:performance.now()};
    }
    function move(x,y){
      if(!drag||autoPlaying)return;
      if(drag.mode==='spin'){
        const now=performance.now(),dt=Math.max(.008,(now-drag.lastTime)/1000),range=bounds.width*1.1;
        const dx=(x-drag.lastX)*turn/range,dy=(y-drag.lastY)*turn/range;
        if(!dx&&!dy)return;
        pose=PackMesh.rotate(pose,dx,dy);
        const mix=1-Math.exp(-dt*29);
        [dx,dy].forEach((d,i)=>speed[i]+=(Math.max(-12,Math.min(12,d/dt))-speed[i])*mix);
        if(!reduced)relax(Math.min(dt,.09),speed.map(v=>-v/28));
        drag.lastTime=now;drag.lastX=x;drag.lastY=y;render();return;
      }
      const distance=clamp((x-drag.x)/(bounds.width*width/600));
      if(!distance)return;
      tug=Math.max(-18,Math.min(45,(drag.y-y)*800/bounds.height));
      progress=Math.max(progress,clamp(drag.progress+distance));
      pose=PackMesh.align(drag.origin,ease((progress-drag.progress)/.12));bend=[0,0];
      if(progress>.02)hint.textContent='向右拉动封条';
      render();if(progress>=.97)auto();
    }
    function up(event){
      if(!drag||(event&&event.isPrimary===false))return;
      if(drag.mode==='tear'){drag=null;if(progress>.02)hint.textContent='从裂口继续向右撕';return;}
      const now=performance.now();
      speed=speed.map(v=>v*Math.exp(-Math.max(0,now-drag.lastTime-30)/55));
      drag=null;
      if(reduced||(event&&/cancel/.test(event.type))){stopMotion();bend=[0,0];render();return;}
      let previous=now;
      function coast(time){
        const dt=Math.min(.05,Math.max(0,(time-previous)/1000));previous=time;
        const decay=Math.exp(-friction*dt);
        pose=PackMesh.rotate(pose,speed[0]*(1-decay)/friction,speed[1]*(1-decay)/friction);
        speed=speed.map(v=>v*decay);relax(dt,speed.map(v=>-v/28));
        if(Math.hypot(...speed)<.012&&Math.hypot(...bend)<.003){stopMotion();bend=[0,0];render();return;}
        render();anim=requestAnimationFrame(coast);
      }
      anim=requestAnimationFrame(coast);
    }
    function nudge(direction,vertical=0){
      if(!active||autoPlaying||drag||progress)return;
      stopMotion();bend=[0,0];pose=PackMesh.rotate(pose,direction*Math.PI/6,vertical*Math.PI/6);render();
    }
    return {start,resize,auto,down,move,up,nudge};
  }
  return {create:create};
}());
