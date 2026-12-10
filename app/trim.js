/* Marginal details stay attached to the print and have their own foil mask. */
window.CardTrim = (() => {
  const {oval,grad,path,star,sparkle,flower}=CollectorEditions;
  const tau=Math.PI*2;
  function line(c,points,ink,weight=1){
    c.beginPath(); points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.lineWidth=weight;c.strokeStyle=ink;c.stroke();
  }
  function bead(c,x,y,r,mask){
    oval(c,x,y,r,r,mask?'#777':grad(c,x-r,y-r,x+r,y+r,['#fffefa','#e9e2eb','#ae9eae','#f4e9eb']));
    oval(c,x-r*.29,y-r*.38,r*.25,r*.18,mask?'#aaa':'white');
  }
  function shell(c,x,y,size,mask){
    c.save();c.translate(x,y);c.scale(size,size);
    const edge=mask?'#999':'#b3a4b1',hinge=[0,10];
    const contour=[];
    for(let i=0;i<=84;i++){
      const a=(i/84-.5)*2.48,r=39+2.8*Math.cos(a*25);
      contour.push([r*Math.sin(a),10-r*Math.cos(a)]);
    }
    path(c,[hinge,...contour],mask?'#777':grad(c,-36,-34,30,18,['#fdfaf4','#d1c9d8','#fffdf1','#c7bbc6']),edge);
    for(let i=0;i<contour.length;i+=6)line(c,[hinge,contour[i]],edge,1);
    bead(c,0,10,4,mask);c.restore();
  }
  function nacre(c,f,mask){
    const silver=mask?'#888':'#b4a5b3';
    // Four lace corners: pierced loops with pearl tips.
    for(const sx of [1,-1])for(const sy of [1,-1]){
      c.save();c.translate(sx===1?0:550,sy===1?0:850);c.scale(sx,sy);
      for(let i=0;i<6;i++){
        const v=13+i*8;
        oval(c,v,10,4.3,6,null,silver,-.36);
        oval(c,10,v,5.4,3.7,null,silver,.2);
      }
      bead(c,18,18,5,mask);c.restore();
    }
    if(f){
      for(const side of [-1,1]){
        c.beginPath();c.moveTo(275+side*32,765);c.bezierCurveTo(275+side*80,735,275+side*119,786,275+side*207,750);
        c.strokeStyle=silver;c.lineWidth=1.6;c.stroke();
        for(let i=0;i<18;i++){const t=i/17;bead(c,275+side*(39+t*162),761+Math.sin(t*Math.PI)*9-t*8,1.8+Math.sin(t*Math.PI)*.8,mask);}
      }
      shell(c,275,766,1,mask);
    }else shell(c,52,811,.65,mask);
  }
  function gold(c,f,mask){
    const metal=mask?'#aaa':'#c5a167',dark=mask?'#444':'#78583c',bright=mask?'#ddd':'#ffe9af';
    for(const side of [1,-1]){
      c.save();c.translate(side===1?0:550,0);c.scale(side,1);
      path(c,[[6,6],[103,6],[64,23],[45,26],[26,45],[19,73],[6,101]],mask?'#555':'#253043',metal);
      for(let i=0;i<4;i++)line(c,[[10+i*5,72-i*8],[19+i*4,29+i],[34+i,15+i*3],[84-i*9,10+i*4]],i%2?bright:dark,1.5);
      c.restore();
    }
    if(f){
      for(let i=-12;i<=12;i++){
        const a=i*Math.PI/27,rad=52+4*Math.cos(i*Math.PI/3);
        path(c,[[275,780],[275+Math.sin(a-.038)*rad,780-Math.cos(a-.038)*rad],[275+Math.sin(a+.038)*rad,780-Math.cos(a+.038)*rad]],i%2?dark:metal);
      }
      for(const side of [-1,1])for(let i=0;i<3;i++)line(c,[[275+side*58,768-i*5],[275+side*103,768-i*5],[275+side*120,754-i*5],[275+side*(195+i*7),754-i*5]],metal,1.4);
      sparkle(c,275,780,11,bright);
    }
  }
  function thermal(c,f,mask){
    const ink=mask?'#666':'#395452',white=mask?'#888':'#d8f3d6';
    for(let i=0;i<21;i++){
      const y=49+i*33;
      line(c,[[9,y],[i%5===0?26:18,y]],ink,i%5===0?2:1);
    }
    const y=f?759:802;
    for(let i=0;i<15;i++){c.fillStyle=mask?'#777':['#718e93','#bac9a7','#d7bacc','#628d8a','#b3a6bc'][Math.floor(i/3)];c.fillRect(27+i*5,y,4,15);}
    for(let i=0;i<36;i++){c.fillStyle=i%3?ink:white;c.fillRect(408+i*3,y,i%3===0?1:2,17);}
    if(f){
      line(c,[[27,y-23],[523,y-23]],ink,1);
      for(let i=0;i<45;i++)line(c,[[25+i*11,719],[30+i*11,719]],ink,1.2);
      for(const x of [29,521]){line(c,[[x-7,779],[x+7,779]],ink);line(c,[[x,772],[x,786]],ink);}
    }
  }
  function bow(c,x,y,size,mask){
    c.save();c.translate(x,y);c.rotate(-.14);c.scale(size,size);
    const pink=mask?'#777':grad(c,-30,-21,22,43,['#85456d','#ffaacf','#fff0f4','#b36690','#ffd4e7']);
    const rim=mask?'#aaa':'#fff4ff',seam=mask?'#888':'#a26188';
    for(const side of [1,-1]){
      c.save();c.scale(side,1);
      path(c,[[1,4],[22,52],[27,42],[38,43],[20,7]],pink,rim);
      c.beginPath();c.moveTo(0,3);c.bezierCurveTo(26,-33,52,-28,48,-4);c.bezierCurveTo(44,22,21,18,0,3);
      c.fillStyle=pink;c.fill();c.lineWidth=2.4;c.strokeStyle=rim;c.stroke();
      c.beginPath();c.moveTo(4,2);c.quadraticCurveTo(28,-11,44,-9);c.strokeStyle=seam;c.lineWidth=1.25;c.stroke();
      c.restore();
    }
    oval(c,0,3,7,8,pink,rim,-.22);c.restore();
  }
  function sugar(c,f,mask){
    const pink=mask?'#666':'#eba5c8',blue=mask?'#888':'#7ab8d5';
    bow(c,f?82:64,f?89:53,.83,mask);
    const y=f?744:810;
    for(let j=0;j<3;j++){
      c.beginPath();c.moveTo(0,y+j*5);c.bezierCurveTo(70,y+32+j*5,123,y-49+j*5,197,y-19+j*5);
      c.strokeStyle=j===1?blue:pink;c.lineWidth=j===1?2:3;c.stroke();
    }
    if(f){
      c.save();c.translate(278,751);c.rotate(-.08);
      oval(c,0,0,61,26,null,blue,-.23);star(c,0,0,29,.12,mask);star(c,49,-17,10,.13,mask,true);c.restore();
    }
  }
  function pass(c,f,mask){
    const metal=mask?'#888':'#a8abc6',lime=mask?'#aaa':'#d3ee91';
    for(const x of [34,516]){
      oval(c,x,23,8,8,metal);oval(c,x,23,4.6,4.6,mask?'#303030':'#202333');oval(c,x-2.2,20,2,1,mask?'#bbb':'#e6e9fa');
    }
    const y=f?725:802;
    for(let i=0;i<6;i++)path(c,[[441+i*9,y],[445+i*9,y],[437+i*9,y+13],[433+i*9,y+13]],i%2?metal:lime);
    if(f){line(c,[[39,755],[511,755]],metal);for(let i=0;i<31;i++){c.fillStyle=lime;c.fillRect(245+i*3,700,1.5,4+11*Math.pow(Math.sin(i*.57),2));}}
  }
  function journal(c,f,mask){
    const ink=mask?'#555':'#9c7267';
    const x=f?105:78,y=f?752:801;
    c.save();c.translate(x,y);c.rotate(-.19);c.lineWidth=1.4;
    oval(c,0,0,29,29,null,ink);oval(c,0,0,24,24,null,ink);
    for(let j=0;j<3;j++){
      c.beginPath();c.moveTo(18,-5+j*7);c.bezierCurveTo(42,-18+j*7,53,3+j*7,76,-11+j*7);c.strokeStyle=ink;c.stroke();
    }
    flower(c,-3,-2,12,mask);c.restore();
    if(f){
      for(let i=0;i<16;i++){oval(c,36+i*32,30,3,3,mask?'#888':'#c2b397');}
      c.save();c.setLineDash([5,4]);line(c,[[31,46],[519,46]],ink,1);c.restore();
    }
  }
  const prints=[nacre,gold,thermal,sugar,pass,journal];
  function finish(art,mask,k,frame,seq,date){
    [art,mask].forEach((ctx,i)=>{
      ctx.save();ctx.scale(ctx.canvas.width/550,ctx.canvas.height/850);
      prints[k](ctx,frame,!!i);
      ctx.restore();
    });
    if(!frame)return;
    const ctx=art;ctx.save();ctx.scale(ctx.canvas.width/550,ctx.canvas.height/850);
    const num=String((Number(seq)||0)+1).padStart(2,'0');
    ctx.fillStyle=['#675b69','#dfc185','#34504a','#6a547b','#dcd9ed','#716555'][k];
    ctx.font='18px Georgia, "Microsoft YaHei",serif';ctx.textAlign='center';
    if(k===4){
      ctx.textAlign='left';ctx.fillText('NO. '+num,40,802);
      ctx.textAlign='right';ctx.fillText(date||'',510,802,310);
    }else{
      ctx.fillText(date ? date+'   /   '+num : num,275,k===5?778:809,320);
    }
    ctx.restore();
  }
  return {finish,bow};
})();
