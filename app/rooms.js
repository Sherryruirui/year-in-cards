/* The floor, fabric and window light are baked in the card camera's space.
   Extrude edge pixels outside that area on very wide or tall devices. */
window.RoomPlates = (() => {
  const urls=['./rooms/0.jpg','./rooms/1.jpg','./rooms/2.jpg','./rooms/3.jpg','./rooms/4.jpg','./rooms/5.jpg','./rooms/6.jpg','./rooms/7.jpg','./rooms/8.jpg','./rooms/9.jpg'];
  const plates=[], pending=[];
  function ready(k){
    if(!pending[k]){
      pending[k]=new Promise(resolve=>{
        const image=new Image();
        image.onload=()=>{plates[k]=image;window.dispatchEvent(new Event('roomplate'));resolve(true);};
        image.onerror=()=>resolve(false);image.src=urls[k];
      });
    }
    return pending[k];
  }
  function paint(c,k,left,top,w,h){
    if(!plates[k]){ready(k);return false;}
    const im=plates[k],xs=[-325,925],ys=[-80,820];
    function spans(start,end,low,high,pixels){
      const bands=[];
      if(start<low)bands.push([0,1,start,Math.min(end,low)-start]);
      const a=Math.max(start,low),b=Math.min(end,high);
      if(b>a)bands.push([(a-low)/(high-low)*pixels,(b-a)/(high-low)*pixels,a,b-a]);
      if(end>high)bands.push([pixels-1,1,Math.max(start,high),end-Math.max(start,high)]);
      return bands;
    }
    for(const [sx,sw,X,W] of spans(left,left+w,...xs,im.naturalWidth))
      for(const [sy,sh,Y,H] of spans(top,top+h,...ys,im.naturalHeight))
        if(W>0&&H>0)c.drawImage(im,sx,sy,sw,sh,X,Y,W,H);
    return true;
  }
  return {paint,ready,loaded:k=>!!plates[k]};
})();
