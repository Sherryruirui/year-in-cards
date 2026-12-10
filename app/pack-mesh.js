/* Two laminated sheets meet at the crimp. Rest heights and tangents are sampled
   once; the same bending law drives the lit mesh, touch projection and 2D fallback. */
window.PackMesh=(()=>{
  const L=53,R=547,T=46,B=751,W=R-L,H=B-T;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
  const unit=q=>{const n=Math.hypot(...q)||1;return q.map(x=>x/n);};
  const identity=()=>[0,0,0,1];
  function rotate(q,dx,dy){
    const a=Math.hypot(dx,dy);if(a<.000001)return q;
    const f=Math.sin(a/2)/a,A=-dy*f,C=dx*f,D=Math.cos(a/2),[x,y,z,w]=q;
    return unit([D*x+A*w+C*z,D*y+C*w-A*z,D*z+A*y-C*x,D*w-A*x-C*y]);
  }
  function align(q,t){
    const s=q[3]<0?-1:1,a=Math.acos(Math.min(1,Math.abs(q[3]))),f=a<.00001?0:Math.sin(a*(1-t))/Math.sin(a);
    return [q[0]*s*f,q[1]*s*f,q[2]*s*f,Math.cos(a*(1-t))];
  }
  function matrix([x,y,z,w]){
    return [1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)];
  }
  function height(u,v,side){
    const edge=Math.min(u,1-u),end=Math.min(v,1-v);
    // A taut laminate rounds gently over the card and flattens into each seal.
    const shoulder=smooth(edge/.13)*smooth((end-.042)/.12);
    const crown=4*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
    return side*(1.05+shoulder*(8.7+crown));
  }
  function base(u,v,s){
    const notch=u<.05?10*(1-u/.05)*Math.max(0,1-Math.abs((T+v*H)-115)/8):0;
    return [(u-.5)*W+notch,(v-.5)*H-1.5,height(u,v,s)];
  }
  function bent(p,bx,by){
    const x=p[0]/247,y=p[1]/352;
    return [p[0]+bx*7*y*y,p[1]+by*6*x*x,p[2]+bx*(21*x*y+11*y*y)+by*(17*x*x-15*x*y)];
  }
  function project(p,m){
    const x=m[0]*p[0]+m[3]*p[1]+m[6]*p[2],y=m[1]*p[0]+m[4]*p[1]+m[7]*p[2],z=m[2]*p[0]+m[5]*p[1]+m[8]*p[2];
    const f=1530/(1530-z);return [300+x*f,400+y*f,z];
  }
  function point(u,v,s,m,bx,by){return project(bent(base(u,v,s),bx,by),m);}
  function mesh(nx,ny){
    const vertices=[],indices=[],parts=[];
    for(const side of [1,-1]){
      const first=indices.length,offset=vertices.length/12;
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
        const u=i/nx,v=j/ny,p=base(u,v,side);
        const ax=(height(u+.001,v,side)-height(u-.001,v,side))/(.002*W);
        const ay=(height(u,v+.001,side)-height(u,v-.001,side))/(.002*H);
        vertices.push(...p,ax,ay,side,(L+(side>0?u:1-u)*W)/600,(T+v*H)/800,u,v,0,0);
        if(i<nx&&j<ny){const a=offset+j*(nx+1)+i,b=a+nx+1;indices.push(a,a+1,b,a+1,b+1,b);}
      }
      parts.push([first,indices.length-first]);
    }
    const frontCount=(nx+1)*(ny+1),first=indices.length;
    function stitch(a,b){indices.push(a,b,a+frontCount,b,b+frontCount,a+frontCount);}
    for(let i=0;i<nx;i++){stitch(i,i+1);stitch(ny*(nx+1)+i,ny*(nx+1)+i+1);}
    for(let j=0;j<ny;j++){stitch(j*(nx+1),(j+1)*(nx+1));stitch(j*(nx+1)+nx,(j+1)*(nx+1)+nx);}
    parts.push([first,indices.length-first]);
    return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices),parts};
  }
  const vertex=`attribute vec3 pos,slopes;attribute vec2 tex;uniform mat3 rot;uniform vec2 bend;
    varying vec2 uv;varying vec3 norm,world;
    void main(){float x=pos.x/247.,y=pos.y/352.;float a=bend.x,b=bend.y;
      vec3 moved=pos+vec3(a*7.*y*y,b*6.*x*x,a*(21.*x*y+11.*y*y)+b*(17.*x*x-15.*x*y));
      world=rot*moved;uv=tex;
      float sx=slopes.x+(a*21.*y+b*(34.*x-15.*y))/247.;
      float sy=slopes.y+(a*(21.*x+22.*y)-b*15.*x)/352.;
      norm=rot*normalize(vec3(-sx,-sy,1.))*slopes.z;
      float w=1.-world.z/1530.;gl_Position=vec4(world.x/456.,-world.y/462.,-world.z/690.,w);}`;
  const fragment=`precision mediump float;varying vec2 uv;varying vec3 norm,world;
    uniform sampler2D art;uniform vec3 finish;uniform float rough,part,edition;
    void main(){vec4 sampleColor=texture2D(art,uv);if(part<1.5&&sampleColor.a<.36)discard;
      vec3 base=part>1.5?mix(finish,vec3(.21),.45):sampleColor.rgb;
      vec3 n=normalize(norm),v=normalize(vec3(-world.xy/1530.,1.-world.z/1530.));
      vec3 r=reflect(-v,n);
      float key=clamp(dot(n,normalize(vec3(-.43,-.51,.91))),0.,1.);
      float box=(1.-smoothstep(.04,.55,abs(r.x+.34+r.y*.27)))*smoothstep(-.95,-.38,r.y)*(1.-smoothstep(.3,.95,r.y));
      float strip=1.-smoothstep(.01,.18,abs(r.x-.55+r.y*.22));
      float rim=pow(1.-abs(dot(n,v)),3.);
      float metal=rough;
      if(edition>.5&&edition<1.5)metal*=smoothstep(.16,.69,base.r)+.16;
      if(edition>6.5&&edition<7.5)strip+=.40*pow(abs(cos(atan(uv.y-.51,uv.x-.50)+r.x*2.4)),5.);
      vec3 col=base*(.80+.21*key)+finish*(.13*box+.12*strip+.09*rim)*metal;
      gl_FragColor=vec4(col,1.);}`;
  const specs=[[.96,.90,.98,.91],[1.,.83,.54,1.1],[.66,.94,.93,.94],[1.,.88,.95,.76],[.86,.89,1.,.55],[1.,.94,.78,.25],[1.,.92,.73,.23],[.78,.91,1.,1.08],[1.,.90,.68,.59],[1.,.77,.83,.65]];
  function gpu(){
    const out=PrintArt.canvas(912,924);
    let gl;try{gl=out.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:false,powerPreference:'low-power'});}catch(e){}
    if(!gl)return null;
    const pr=gl.createProgram();
    for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh);gl.attachShader(pr,sh);gl.deleteShader(sh);
    }
    gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;
    gl.useProgram(pr);
    const grid=mesh(62,76);
    for(const [target,data] of [[gl.ARRAY_BUFFER,grid.vertices],[gl.ELEMENT_ARRAY_BUFFER,grid.indices]]){
      gl.bindBuffer(target,gl.createBuffer());gl.bufferData(target,data,gl.STATIC_DRAW);}
    for(const [name,size,off] of [['pos',3,0],['slopes',3,3],['tex',2,6]]){
      const a=gl.getAttribLocation(pr,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,48,off*4);}
    const u={};for(const name of ['rot','bend','part','edition','rough','finish'])u[name]=gl.getUniformLocation(pr,name);
    const textures=[gl.createTexture(),gl.createTexture()];let edition=0;
    gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
    function set(front,back,k){
      edition=k;[front,back].forEach((im,i)=>{gl.bindTexture(gl.TEXTURE_2D,textures[i]);for(const e of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,e,gl.CLAMP_TO_EDGE);
        for(const e of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,e,gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);});
    }
    function draw(c,m,bx,by){
      if(gl.isContextLost())return false;
      gl.viewport(0,0,out.width,out.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(u.rot,false,m);gl.uniform2f(u.bend,bx,by);gl.uniform1f(u.edition,edition);
      const s=specs[edition];gl.uniform3f(u.finish,s[0],s[1],s[2]);gl.uniform1f(u.rough,s[3]);
      grid.parts.forEach(([first,count],i)=>{gl.bindTexture(gl.TEXTURE_2D,textures[i===1?1:0]);gl.uniform1f(u.part,i);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,first*2);});
      c.drawImage(out,-156,-62);return true;
    }
    return {set,draw};
  }
  // Back-to-front textured triangles preserve pitch, roll and curvature without WebGL.
  function software(c,skins,m,bx,by){
    const tris=[],nx=8,ny=12;
    for(let side of [1,-1]){
      const rows=[];for(let j=0;j<=ny;j++){const row=[];for(let i=0;i<=nx;i++){
        const u=i/nx,v=j/ny;row.push([point(u,v,side,m,bx,by),(L+(side>0?u:1-u)*W),T+v*H]);
      }rows.push(row);}
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
        const a=rows[j][i],b=rows[j][i+1],d=rows[j+1][i],e=rows[j+1][i+1];
        for(let t of [[a,b,d],[b,e,d]])tris.push([t.reduce((z,v)=>z+v[0][2],0),skins[side>0?0:1],t]);}
    }
    tris.sort((a,b)=>a[0]-b[0]);for(const [,im,[a,b,d]] of tris){
      const [p,U,V]=a,[q,X,Y]=b,[r,S,Tv]=d;
      const det=(X-U)*(Tv-V)-(S-U)*(Y-V),dx=q[0]-p[0],ex=r[0]-p[0],dy=q[1]-p[1],ey=r[1]-p[1];
      const A=(dx*(Tv-V)-ex*(Y-V))/det,Bt=(dy*(Tv-V)-ey*(Y-V))/det,C=(ex*(X-U)-dx*(S-U))/det,D=(ey*(X-U)-dy*(S-U))/det;
      c.save();c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.lineTo(r[0],r[1]);c.closePath();c.clip();
      c.transform(A,Bt,C,D,p[0]-A*U-C*V,p[1]-Bt*U-D*V);c.drawImage(im,0,0);c.restore();
    }
  }
  function create(){
    let renderer,initialized=false,skins;
    return {set(a,b,k){if(!initialized){renderer=gpu();initialized=true;}skins=[a,b];if(renderer)renderer.set(a,b,k);},
      draw(c,m,x,y){if(!renderer||!renderer.draw(c,m,x,y))software(c,skins,m,x,y);},
      release(){skins=null;}};
  }
  return {create,point,identity,rotate,align,matrix};
})();
