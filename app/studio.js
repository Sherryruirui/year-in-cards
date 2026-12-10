window.CardStudio=(function(){
  'use strict';
  const A=PrintArt,rad=Math.PI/180;
  const vertex=[
    'attribute vec3 p,n;attribute vec2 uv;uniform vec2 angle;uniform vec2 cardScale;uniform float centerY;varying vec2 v;varying vec3 norm,pos;',
    'vec3 turn(vec3 a){float cy=cos(angle.x),sy=sin(angle.x),cx=cos(angle.y),sx=sin(angle.y);vec3 b=vec3(cy*a.x+sy*a.z,a.y,-sy*a.x+cy*a.z);return vec3(b.x,cx*b.y-sx*b.z,sx*b.y+cx*b.z);}',
    'void main(){v=uv;norm=turn(n);pos=turn(p*vec3(cardScale,1.));pos.y+=centerY;float w=1.-pos.z/3.6;gl_Position=vec4(pos.x*1.49,pos.y*1.1175+.018,-pos.z,w);}'
  ].join('\n');
  const fragment=[
    'precision mediump float;uniform sampler2D art,plate;uniform float part,edition,series;varying vec2 v;varying vec3 norm,pos;',
    'uniform sampler2D optical;uniform vec3 finishColor;uniform float focusPower,lightShift;',
    'vec3 finishSample(vec3 normal,vec3 view){',
    '  vec3 field=texture2D(optical,v).rgb;',
    '  vec2 tilt=reflect(-view,normal).xy;',
    '  float angle=tilt.x*3.8+tilt.y*2.6+.85+lightShift;',
    '  vec2 facet=field.rg*2.-1.;',
    '  float exposure=pow(clamp(.5+.5*dot(facet,vec2(cos(angle),sin(angle))),0.,1.),focusPower);',
    '  vec3 tint=finishColor;',
    '  if(series>1.5 && series<2.5)tint=.51+.49*cos(facet.x*3.1+facet.y*1.8+vec3(0.,2.094,4.188));',
    '  if(series<.5)tint=mix(vec3(.94,.74,.84),vec3(.68,.92,.93),.5+.5*cos(angle+facet.y*2.2));',
    '  float travel=v.x*.91+v.y*.36-.56+tilt.x*.78-tilt.y*.31+lightShift*.12;',
    '  float soft=1.-smoothstep(.025,.32,abs(travel));',
    '  float strip=1.-smoothstep(.009,.078,abs(travel+.105));',
    '  float key=soft*.10+strip*.11;',
    '  if(series>.5 && series<1.5)key=(soft+strip)*field.b*.63;',
    '  if(series>1.5 && series<2.5)key=strip*field.b*.70;',
    '  if(series>2.5 && series<3.5)key=soft*.045+strip*field.b;',
    '  if((series>3.5 && series<4.5)||(series>6.5 && series<7.5)){float radius=length((v-vec2(.20,.72))*vec2(1.,1.35));key=.36*(1.-smoothstep(.006,.072,abs(radius-.56+tilt.x*.56)))*(.34+field.b);}',
    '  if(series>4.5 && series<5.5)key=strip*field.b*.6;',
    '  if(series>5.5 && series<6.5)key=soft*.13;',
    '  if(series>7.5 && series<8.5)key=(soft+strip)*field.b*.56;',
    '  if(series>8.5)key=.25*(1.-smoothstep(.014,.15,abs(travel+.17*sin(v.y*5.2))))*(.42+field.b);',
    '  return mix(tint,vec3(1.),.14*exposure)*(field.b*(.03+.86*exposure)+key);}',
    'void main(){vec3 N=normalize(norm),V=normalize(vec3(0.,0.,3.6)-pos),L=normalize(vec3(-.58,.69,.9));',
    'float diffuse=clamp(dot(N,L),0.,1.);float rim=pow(1.-clamp(dot(N,V),0.,1.),2.);',
    'if(part>0.5){float line=cos(v.y*25.);vec3 paper=edition<.5?vec3(.84,.81,.83):(edition<1.5?vec3(.67,.52,.31):vec3(.56,.60,.58));gl_FragColor=vec4(paper*(.65+.32*diffuse+.09*line)+.20*rim,1.);return;}',
    'vec3 base=texture2D(art,v).rgb;vec3 plates=texture2D(plate,v).rgb;float m=plates.r;float laminate=max(0.,plates.g-m);float dx=texture2D(plate,v+vec2(.002,0.)).r-texture2D(plate,v-vec2(.002,0.)).r;float dy=texture2D(plate,v+vec2(0.,.0016)).r-texture2D(plate,v-vec2(0.,.0016)).r;',
    'float edge=min(min(v.x,1.-v.x),min(v.y,1.-v.y));float burnish=(1.-smoothstep(.002,.009,edge))*m;',
    'vec3 H=normalize(L+V);float gloss=pow(max(0.,dot(normalize(N+vec3(dx*.22,dy*.22,0.)),H)),20.);',
    'vec3 ink=base*(.93+.07*diffuse);vec3 light=finishSample(N,V);',
    'float bright=smoothstep(.12,.88,dot(ink,vec3(.299,.587,.114)));',
    'vec2 center=(v-vec2(.5,.46))*vec2(1.6,1.18);float clearZone=.58+.42*smoothstep(.14,.50,length(center));',
    'vec3 color=ink+(1.-ink)*light*(laminate*(1.-bright*.72)*clearZone+m*.96);',
    'color+=burnish*.19*pow(max(0.,dot(N,H)),4.);color+=m*(vec3(.24*gloss+.12*rim)+.1*(dx-dy));gl_FragColor=vec4(color,1.);}'
  ].join('\n');
  function mesh(){
    const data=[],spans=[];
    function ring(inset,z){
      const x=.5-inset,y=.7-inset,r=.027;
      const points=[];
      for(let c=0;c<4;c++)for(let i=0;i<=6;i++){const a=(c*90+i*15)*rad,dx=Math.cos(a),dy=Math.sin(a);
        points.push({p:[(c===0||c===3?1:-1)*(x-r)+r*dx,(c<2?1:-1)*(y-r)+r*dy,z],side:[dx,dy]});}return points;
    }
    function put(p,n,uv){data.push.apply(data,p.concat(n,uv));}
    function face(r,back){const start=data.length/8,n=[0,0,back?-1:1];
      function add(p){put(p,n,[.5+(back?-1:1)*p[0],.5-p[1]/1.4]);}
      for(let i=0;i<r.length;i++){add([0,0,r[0].p[2]]);add(r[i].p);add(r[(i+1)%r.length].p);}spans.push([start,data.length/8-start]);}
    const layers=[ring(.003,.008),ring(0,.005),ring(0,-.005),ring(.003,-.008)];
    face(layers[0],false);face(layers[3],true);
    const start=data.length/8;
    for(let l=0;l<3;l++)for(let i=0;i<layers[l].length;i++){const j=(i+1)%layers[l].length;
      for(const pair of [[l,i],[l+1,i],[l,j],[l,j],[l+1,i],[l+1,j]]){const pt=layers[pair[0]][pair[1]];
        put(pt.p,[pt.side[0],pt.side[1],1-l],[0,pair[0]/3]);}}
    spans.push([start,data.length/8-start]);return {data:new Float32Array(data),spans:spans};
  }
  function rounded(c,x,y,w,h,r){
    c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
    c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
  }
  const room=DisplaySet.room;
  function metrics(art){
    const aspect=art.width/art.height, width=Math.min(1.4*aspect,1.18);
    const height=width/aspect/1.4;
    return {width,height,centerY:-.7*(1-height)*.36};
  }
  function engine(change){
    const buffer=A.canvas(1,1);let gl=null,pr,tex=[],shapes=mesh(),uniforms={},plates=null,staticFront=null,opticalEdition=-1,edition=0,low=false,stalls=0;
    function init(){
      try{
        gl=buffer.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'low-power'});if(!gl)return;
        function compile(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
        pr=gl.createProgram();const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
        gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.deleteShader(vs);gl.deleteShader(fs);gl.useProgram(pr);
        const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,shapes.data,gl.STATIC_DRAW);
        [['p',3,0],['n',3,12],['uv',2,24]].forEach(a=>{const i=gl.getAttribLocation(pr,a[0]);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,a[1],gl.FLOAT,false,32,a[2]);});
        ['angle','cardScale','centerY','art','plate','part','edition','series','optical','finishColor','focusPower','lightShift'].forEach(i=>uniforms[i]=gl.getUniformLocation(pr,i));gl.uniform1i(uniforms.art,0);gl.uniform1i(uniforms.plate,1);gl.uniform1i(uniforms.optical,2);opticalEdition=-1;
        for(let i=0;i<5;i++){const t=gl.createTexture();tex[i]=t;gl.bindTexture(gl.TEXTURE_2D,t);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(n=>gl.texParameteri(gl.TEXTURE_2D,n,gl.CLAMP_TO_EDGE));[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(n=>gl.texParameteri(gl.TEXTURE_2D,n,gl.LINEAR));}
        gl.enable(gl.DEPTH_TEST);if(plates)upload();
      }catch(err){console.warn('3D material unavailable',err.message);gl=null;}
    }
    function upload(){if(!gl)return;
      if(opticalEdition!==edition){
        gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tex[4]);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,CardFinishes.plate(edition));
        const spec=CardFinishes.specs[edition];
        gl.uniform3fv(uniforms.finishColor,spec.color);gl.uniform1f(uniforms.focusPower,spec.power);
        opticalEdition=edition;
      }
      gl.activeTexture(gl.TEXTURE0);[plates[0].art,plates[0].mask,plates[1].art,plates[1].mask].forEach((p,i)=>{gl.bindTexture(gl.TEXTURE_2D,tex[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,p);});}
    buffer.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;change();});buffer.addEventListener('webglcontextrestored',()=>{init();change();});init();
    function draw(target,pose,transparent){
      const c=target.getContext('2d'),w=target.width,h=target.height;
      if(!plates)return;
      const art=plates[0].art,model=metrics(art);
      if(transparent)c.clearRect(0,0,w,h);
      else room(c,w,h,edition,gl?pose:{yaw:Math.cos(pose.yaw*rad)<0?180:0,pitch:0},null,model);
      if(!gl){const back=Math.cos(pose.yaw*rad)<0;const width=w*.745*model.width,height=h*.78225*model.height;
        const top=h*(.5-(1.1175*model.centerY+.018)/2)-height/2;
        c.save();rounded(c,(w-width)/2,top,width,height,Math.min(width,height)*.027);c.clip();if(!back&&!staticFront)staticFront=A.proof(plates[0],edition);c.drawImage(back?plates[1].art:staticFront,(w-width)/2,top,width,height);c.restore();return;}
      if(buffer.width!==w||buffer.height!==h){buffer.width=w;buffer.height=h;}
      gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(uniforms.angle,(pose.yaw%360)*rad,pose.pitch*rad);gl.uniform1f(uniforms.edition,A.themes[edition].finish===undefined?edition:A.themes[edition].finish);gl.uniform1f(uniforms.series,edition);gl.uniform1f(uniforms.lightShift,pose.lightShift||0);gl.uniform2f(uniforms.cardScale,model.width,model.height);gl.uniform1f(uniforms.centerY,model.centerY);
      for(let i=0;i<3;i++){if(i<2){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex[i*2]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex[i*2+1]);}
        gl.uniform1f(uniforms.part,i===2?1:0);gl.drawArrays(gl.TRIANGLES,shapes.spans[i][0],shapes.spans[i][1]);}
      c.drawImage(buffer,0,0);
    }
    return {set:function(pair,k){plates=pair;staticFront=null;edition=k;upload();},draw:draw,available:()=>!!gl,ratio:()=>low?1:Math.min(1.5,window.devicePixelRatio||1),
      frameTime:function(ms){if(ms>43&&ms<130){if(++stalls>5)low=true;}else if(ms<35)stalls=Math.max(0,stalls-1);}};
  }
  return {metrics:metrics,engine:engine,room:room,rounded:rounded};
}());
