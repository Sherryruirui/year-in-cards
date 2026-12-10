/* An optical plate encodes the local direction of reflection (RG) and its
   coverage (B). The web viewer and flat print proofs read the same plates. */
window.CardFinishes = (() => {
  const width = 336, height = 512, tau = 2 * Math.PI;
  const cache = [], proofs = [];
  const clamp = x => Math.min(1, Math.max(0,x));
  const noise = (x,y) => {const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
  const mix = (a,b,t) => a+(b-a)*t;

  function nacre(x,y) {
    const radius = Math.hypot((x-.20)*.88, (y-1.12)*1.42);
    const ripple = Math.sin(radius*111 + 1.6*Math.sin(13*x + 8*y));
    return [radius*6.8+.14*ripple-5.6, .31+.06*ripple];
  }
  const leaves=Array.from({length:45},(_,row)=>Array.from({length:33},(_,col)=>{
    const a=col-2,b=row-2;
    return [a+.18+.64*noise(a,b),b+.18+.64*noise(b+8,a+7),noise(a+31,b-5)];
  }));
  function gold(x,y) {
    // Voronoi facets change direction at the seams between leaves.
    const xx=x*29, yy=y*41, col=Math.floor(xx),row=Math.floor(yy);
    let nearest=8, second=9, seed=0;
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
      const leaf=leaves[row+j+2][col+i+2],dx=leaf[0]-xx,dy=leaf[1]-yy;
      const dist=dx*dx+dy*dy;
      if(dist<nearest){second=nearest;nearest=dist;seed=leaf[2];}
      else if(dist<second)second=dist;
    }
    const seam=1-clamp((second-nearest)*14);
    const fleck=Math.pow(seed,4)*(.7+.3*Math.sin(xx*2.4+yy*1.9));
    return [(x*.67-y*.76)*3.4+(seed-.5)*2.1, .035+.19*fleck+.21*seam];
  }
  function grating(x,y) {
    const channel=Math.floor(y*46);
    return [Math.floor(y*15)*.81+x*1.8+channel*.027, .19+.40*Math.pow(.5+.5*Math.cos(y*46*tau),3)];
  }
  function stickers(x,y) {
    const xx=x*6,yy=y*9,c=Math.floor(xx),r=Math.floor(yy);
    const seed=noise(c,r),dx=Math.abs(xx-c-.32-.36*noise(c+6,r)),dy=Math.abs(yy-r-.32-.36*noise(c,r+8));
    const size=.16+.22*seed;
    const star=clamp(1-Math.pow(Math.sqrt(dx/(size*.70))+Math.sqrt(dy/size),2));
    const halo=clamp(1-(dx*dx+dy*dy)*26);
    return [seed*tau+(dx-dy)*2, .025+.12*halo+.85*Math.sqrt(star)];
  }
  function grooves(x,y) {
    const dx=x-.12,dy=(y-.86)*1.54,r=Math.hypot(dx,dy);
    return [2*Math.atan2(dy,dx)+2.9, .28+.24*Math.pow(.5+.5*Math.cos(r*260),2)];
  }
  function mica(x,y) {
    const cell=noise(Math.floor(x*147),Math.floor(y*204));
    const pulp=Math.sin(37*y+2.4*Math.sin(13*x+16*y));
    const grain=cell>.925 ? .55+.30*cell : .045+.055*(pulp+1)/2;
    return [cell*5.4+.7*Math.sin(y*6-x*4),grain];
  }
  function varnish(x,y){
    const grain=noise(Math.floor(x*180),Math.floor(y*255));
    return [2.8*x-1.9*y+.12*grain,.12+.075*grain];
  }
  function aluminium(x,y){
    const dx=x-.67,dy=(y-.84)*1.55,r=Math.hypot(dx,dy);
    return [2*Math.atan2(dy,dx)+.09*Math.cos(220*r),.27+.20*Math.pow(.5+.5*Math.cos(220*r),3)];
  }
  function halftone(x,y){
    const u=(x+.45*y)*38,v=(y-.23*x)*46;
    const d=Math.hypot(u-Math.round(u),v-Math.round(v));
    return [x*4.3+y*2.1,d<.19?.60:.035];
  }
  function ribbon(x,y){
    const bend=x+.45*(y-.45)**2;
    return [8*bend+.18*Math.sin(y*9),.15+.20*(.5+.5*Math.sin(bend*76))];
  }
  const stock=[nacre,gold,grating,stickers,grooves,mica,varnish,aluminium,halftone,ribbon];
  const specs=[
    {color:[.98,.955,1],power:4}, {color:[1,.73,.32],power:9},
    {color:[1,1,1],power:7}, {color:[1,.89,.97],power:3},
    {color:[.67,.77,1],power:10}, {color:[1,.88,.64],power:4},
    {color:[1,.96,.84],power:4},{color:[.69,.86,1],power:14},
    {color:[1,.84,.36],power:7},{color:[1,.72,.79],power:12}
  ];
  function canvas(){const c=document.createElement('canvas');c.width=width;c.height=height;return c;}
  function plate(k) {
    if(cache[k])return cache[k];
    const c=canvas(),ctx=c.getContext('2d'),im=ctx.createImageData(width,height),d=im.data;
    for(let y=0,i=0;y<height;y++)for(let x=0;x<width;x++,i+=4){
      const [phase,coverage]=stock[k]((x+.5)/width,(y+.5)/height);
      d[i]=(Math.cos(phase)*.5+.5)*255;d[i+1]=(Math.sin(phase)*.5+.5)*255;d[i+2]=255*clamp(coverage);d[i+3]=255;
    }
    ctx.putImageData(im,0,0);cache[k]=c;return c;
  }
  // Flat layout and no-WebGL devices use one fixed exposure of the real plate.
  function fixedLight(k) {
    if(proofs[k])return proofs[k];
    const surface=plate(k).getContext('2d').getImageData(0,0,width,height).data;
    const c=canvas(),ctx=c.getContext('2d'),im=ctx.createImageData(width,height),d=im.data;
    const spec=specs[k],direction=-.67;
    for(let i=0;i<d.length;i+=4){
      const nx=surface[i]/127.5-1,ny=surface[i+1]/127.5-1;
      const light=Math.pow(clamp(.5+.5*(nx*Math.cos(direction)+ny*Math.sin(direction))),spec.power);
      for(let channel=0;channel<3;channel++){
        const tone=k===2 ? .51+.49*Math.cos(nx*3.1+ny*1.8+channel*2.094) : spec.color[channel];
        d[i+channel]=255*mix(tone,1,light*.14);
      }
      d[i+3]=surface[i+2]*(.035+.9*light);
    }
    ctx.putImageData(im,0,0);proofs[k]=c;return c;
  }
  return {plate,fixedLight,specs};
})();
