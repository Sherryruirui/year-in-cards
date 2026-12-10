(function(){
  'use strict';
  const by=id=>document.getElementById(id), A=PrintArt,stage=by('scene'),themes=A.themes;
  const samples=[
    {src:'./originals/01.png',x:.08},
    {src:'./originals/02.png',y:.65},
    {src:'./originals/03.png'},
    {src:'./originals/04.png',x:.32},
    {src:'./originals/05.png'},
    {src:'./originals/06.png',y:.45}
  ];
  const mini=()=>window.xhs&&window.xhs.miniTool;
  const reduce=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  const pose={yaw:-17,pitch:-5};let originals=[],sampleIndex=0,usingOriginals=false,cards=[],selected=0,style=0,defaultLayout='photo',group=false,albumLook=0,request=0,msgTimer,drag=null,flipFrame=0,append=false,busy=false;
  let lightFrame=0,albumChosen=false,originalsReady=false;
  let activeModal=null,lastFocus=null,pair=null,groupMaster=null,opening=false;
  const engine=CardStudio.engine(()=>{stopFlip();refresh();});
  const current=()=>cards.length?cards[selected]:originals[sampleIndex];
  function message(s){clearTimeout(msgTimer);by('msg').textContent=s;if(s)msgTimer=setTimeout(()=>by('msg').textContent='',4800);}
  function openModal(id,focus){lastFocus=document.activeElement;activeModal=by(id);activeModal.hidden=false;by(focus).focus();}
  function closeModal(){if(!activeModal)return;activeModal.hidden=true;activeModal=null;if(lastFocus&&lastFocus.isConnected)lastFocus.focus();lastFocus=null;}
  function stopFlip(){if(flipFrame)cancelAnimationFrame(flipFrame);flipFrame=0;}
  const backdrop=by('room'),exhibit=document.querySelector('.exhibit'),frame=stage.parentNode;
  const pack=FoilPack.create(by('wrapper'),by('packHint'),()=>{opening=false;by('sealed').hidden=true;document.body.classList.remove('packing');paint();stage.focus();});
  function layout(){
    const rect=exhibit.getBoundingClientRect();
    const width=Math.max(1,Math.floor(Math.min(rect.width,rect.height*.75)));
    frame.style.width=width+'px';frame.style.height=Math.round(width*4/3)+'px';
    const px=Math.min(1200,Math.round(width*engine.ratio()));
    if(stage.width!==px){stage.width=px;stage.height=Math.round(px*4/3);}
    const viewport=backdrop.getBoundingClientRect(),box=frame.getBoundingClientRect();
    const ratio=Math.min(engine.ratio(),Math.sqrt(1700000/Math.max(1,viewport.width*viewport.height)));
    const bw=Math.max(1,Math.round(viewport.width*ratio)),bh=Math.max(1,Math.round(viewport.height*ratio));
    if(backdrop.width!==bw||backdrop.height!==bh){backdrop.width=bw;backdrop.height=bh;}
    const area={x:box.left*ratio,y:box.top*ratio,w:box.width*ratio,h:box.height*ratio};
    return {area:area,box:box,viewport:viewport};
  }
  function draw(target){if(group&&groupMaster){target.getContext('2d').drawImage(groupMaster,0,0,target.width,target.height);}else engine.draw(target,pose);}
  function paint(){
    request=0;if(document.hidden||!current())return;
    const bounds=layout();
    if(group){
      const c=backdrop.getContext('2d');
      c.fillStyle=PhotoAlbum.outside[albumLook];c.fillRect(0,0,backdrop.width,backdrop.height);
    }else CardStudio.room(backdrop.getContext('2d'),backdrop.width,backdrop.height,current().style,engine.available()?pose:{yaw:Math.cos(pose.yaw*Math.PI/180)<0?180:0,pitch:0},bounds.area,CardStudio.metrics(pair[0].art));
    if(opening){pack.resize(bounds.box,bounds.viewport);return;}
    if(group)draw(stage);else engine.draw(stage,pose,true);
    by('poster').hidden=true;stage.setAttribute('data-view',group?'album':engine.available()?'3d':'static');
  }
  function schedule(){if(!request)request=requestAnimationFrame(paint);}
  function printNumber(){return cards.length?selected:sampleIndex;}
  function refresh(){
    const p=current();if(!p)return;
    pair=[A.make(p,false,printNumber(),cards.length||originals.length),A.make(p,true,printNumber(),cards.length||originals.length)];engine.set(pair,p.style);
    if(group&&!albumChosen)albumLook=cards[0].style>=6?cards[0].style-3:0;
    groupMaster=group?PhotoAlbum.compose(cards,albumLook):null;updateUi();schedule();
  }
  function updateUi(){
    const p=current(),mine=cards.length>0,t=themes[p.style];
    document.body.dataset.album=group?String(albumLook):'';
    by('albumLooks').hidden=!group;
    Array.from(by('albumLooks').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===albumLook)));
    by('albumDemo').hidden=mine;by('albumDemo').disabled=busy||originals.length<samples.length;
    document.body.dataset.edition=p.style;by('stockEn').textContent=group?PhotoAlbum.names[albumLook]:t.en;
    by('editionLabel').textContent=group?'整套合影 · '+cards.length+' 枚':mine?'第 '+(selected+1)+' 张 / 共 '+cards.length+' 张':'年度小卡 · 2026';
    const framed=p.layout==='frame',switcher=by('switchLayout');
    switcher.hidden=group;
    switcher.textContent=(framed?'典藏框':'照片小卡')+' ⇄';
    switcher.setAttribute('aria-label',framed?'切换为照片小卡':'切换为典藏框');
    const replay=by('tryPack');
    const replayRow=mine&&!usingOriginals?by('mine').querySelector('.actions'):by('start');
    if(replay.parentNode!==replayRow)replayRow.insertBefore(replay,replayRow===by('start')?by('albumDemo'):by('edit'));
    replay.textContent=mine?'再拆一次':'试拆卡包';
    replay.hidden=group;
    replay.disabled=busy||(!mine&&!originalsReady);
    Array.from(by('swatches').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(Number(b.dataset.style)===p.style)));
    by('originals').hidden=mine;
    Array.from(by('originals').children).forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===sampleIndex));
    });
    by('start').hidden=mine&&!usingOriginals;by('mine').hidden=!mine;
    by('flip').hidden=group;by('flip').disabled=false;
    by('hint').textContent=group?'整套合影 · '+cards.length+' 枚':engine.available()?'左右拖动赏卡 · 360°':'静态预览 · 可查看正反面';
    stage.setAttribute('aria-label',group?'整套合影':engine.available()?'三维小卡，左右键旋转，回车翻面':'静态小卡，回车翻面');
    by('thumbs').hidden=group;by('edit').hidden=group;
    by('group').textContent=group?'返回单卡':'整套合影';by('stockPicker').hidden=group;by('swatches').hidden=group;
    by('save').firstChild.nodeValue=group?'保存合影 ':'存这一帧 ';by('post').hidden=!(mine&&mini()&&typeof mini().postNote==='function');
    by('more').disabled=cards.length>=6;by('choose').disabled=busy;
    const thumbs=by('thumbs');thumbs.textContent='';
    cards.forEach((card,i)=>{const b=document.createElement('button'),im=document.createElement('img');b.setAttribute('aria-label','查看第 '+(i+1)+' 张');b.setAttribute('aria-pressed',String(i===selected));im.alt='';im.className=LandscapePrint.isWide(card)?'wide':'';im.src=card.thumb;b.appendChild(im);
      b.onclick=()=>{stopFlip();selected=i;group=false;refresh();};thumbs.appendChild(b);});
  }
  function decode(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('无法读取照片'));im.src=src;});}
  function card(im){
    const scale=Math.min(1,1280/Math.max(im.naturalWidth,im.naturalHeight)),source=A.canvas(Math.max(1,Math.round(im.naturalWidth*scale)),Math.max(1,Math.round(im.naturalHeight*scale)));
    source.getContext('2d').drawImage(im,0,0,source.width,source.height);
    const wide=source.width>source.height,thumb=A.canvas(wide?96:70,wide?62:86),s=Math.min(thumb.width/source.width,thumb.height/source.height);
    const tc=thumb.getContext('2d');tc.fillStyle='#dbd4ce';tc.fillRect(0,0,thumb.width,thumb.height);tc.drawImage(source,(thumb.width-source.width*s)/2,(thumb.height-source.height*s)/2,source.width*s,source.height*s);
    return {im:source,thumb:thumb.toDataURL('image/jpeg',.77),style:style,layout:defaultLayout,note:'',date:'2026',full:defaultLayout==='frame'&&wide,x:.5,y:.5,zoom:1};
  }
  function setLayout(p,layout){
    if(p.layout===layout)return p;
    if(p.layout==='frame')p.frameFull=p.full;
    else p.photoFull=p.full;
    p.layout=layout;
    p.full=layout==='frame'
      ? (p.frameFull===undefined ? p.im.width>p.im.height : p.frameFull)
      : p.photoFull===true;
    return p;
  }
  function relight(){
    cancelAnimationFrame(lightFrame);pose.lightShift=0;
    if(reduce()||!engine.available()||group||opening)return;
    const from=performance.now();
    function step(now){
      const t=Math.min(1,(now-from)/520);
      pose.lightShift=Math.sin(t*Math.PI)*(1-t)*1.5;
      schedule();if(t<1)lightFrame=requestAnimationFrame(step);else pose.lightShift=0;
    }
    lightFrame=requestAnimationFrame(step);
  }
  function resetAngle(){pose.yaw=-17;pose.pitch=-5;}
  function startPack(){
    stopFlip();cancelAnimationFrame(lightFrame);pose.lightShift=0;
    opening=true;resetAngle();refresh();document.body.classList.add('packing');by('sealed').hidden=false;
    const art=A.canvas(600,800);engine.draw(art,pose,true);
    pack.start(art,current().style,reduce(),LandscapePrint.isWide(current()));paint();by('wrapper').focus();
  }
  by('albumLooks').addEventListener('click',event=>{
    const target=event.target.closest('[data-album]');
    if(!target||!group||busy)return;
    albumChosen=true;albumLook=Number(target.dataset.album);
    groupMaster=PhotoAlbum.compose(cards,albumLook);updateUi();schedule();
  });
  by('albumDemo').onclick=()=>{
    if(busy||opening||originals.length!==samples.length)return;
    albumChosen=false;stopFlip();cards=originals.map(photo=>setLayout(Object.assign({},photo,{style}),defaultLayout));
    selected=sampleIndex;usingOriginals=true;group=true;refresh();
  };
  by('tryPack').onclick=()=>{
    if(busy||opening||group||!current())return;
    if(!cards.length){
      cards=originals.map(photo=>setLayout(Object.assign({},photo,{style}),defaultLayout));
      selected=sampleIndex;
      usingOriginals=true;
    }
    startPack();
  };
  async function load(files){
    if(busy||!files.length)return;busy=true;stopFlip();by('choose').disabled=by('more').disabled=true;
    const limit=append?6-cards.length:6,accepted=[];let bad=0;
    try{for(const file of files.slice(0,limit)){
      message('正在冲印第 '+(accepted.length+bad+1)+' 张…');let url;
      try{if(file.size>48*1024*1024||(file.type&&file.type.indexOf('image/')!==0))throw Error();
        url=URL.createObjectURL(file);accepted.push(card(await decode(url)));}catch(e){bad++;}finally{if(url)URL.revokeObjectURL(url);}}
      if(!accepted.length){message('照片未读入，请换一张 JPG 或 PNG。');return;}
      if(append&&cards.length){selected=cards.length;cards=cards.concat(accepted);group=false;resetAngle();refresh();}
      else{cards=accepted;albumChosen=false;usingOriginals=false;selected=0;group=false;startPack();}
      message([bad?'有 '+bad+' 张未读入':'',files.length>limit?'本套最多可装 6 张':''].filter(Boolean).join('，'));
    }finally{busy=false;by('files').value='';by('choose').disabled=false;by('more').disabled=cards.length>=6;by('tryPack').disabled=!cards.length&&!originalsReady;append=false;}
  }
  function pick(extra){if(busy)return;append=extra;style=current().style;defaultLayout=current().layout;by('files').value='';by('files').click();}
  by('choose').onclick=()=>pick(false);by('more').onclick=()=>pick(true);by('files').onchange=()=>load(Array.from(by('files').files||[]));
  const rail=by('swatches');
  function selectStock(b){
    if(!b||!current()||opening||group)return;
    current().style=style=Number(b.dataset.style);refresh();relight();
    rail.scrollLeft=b.offsetLeft-rail.clientWidth/2+b.offsetWidth/2;
  }
  rail.onclick=e=>selectStock(e.target.closest('[data-style]'));
  function shiftStock(step){
    const buttons=Array.from(rail.children),at=buttons.findIndex(b=>Number(b.dataset.style)===current().style);
    selectStock(buttons[(at+step+buttons.length)%buttons.length]);
  }
  by('stockPrev').onclick=()=>shiftStock(-1);by('stockNext').onclick=()=>shiftStock(1);
  by('switchLayout').onclick=()=>{
    const p=current();if(!p||group)return;
    defaultLayout=p.layout==='frame'?'photo':'frame';setLayout(p,defaultLayout);refresh();
  };
  by('tear').onclick=()=>pack.auto();
  function gestures(el,down,move,end){if(window.PointerEvent){
      el.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;if(el.setPointerCapture)el.setPointerCapture(e.pointerId);down(e.clientX,e.clientY);});
      el.addEventListener('pointermove',e=>{if(e.isPrimary)move(e.clientX,e.clientY);});['pointerup','pointercancel','lostpointercapture'].forEach(k=>el.addEventListener(k,end));
    }else{
      el.addEventListener('touchstart',e=>{if(e.touches.length===1)down(e.touches[0].clientX,e.touches[0].clientY);},{passive:true});
      el.addEventListener('touchmove',e=>{if(e.touches.length===1){e.preventDefault();move(e.touches[0].clientX,e.touches[0].clientY);}},{passive:false});
      ['touchend','touchcancel'].forEach(k=>el.addEventListener(k,end));
    }}
  gestures(by('wrapper'),pack.down,pack.move,pack.up);
  by('wrapper').onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();pack.auto();}
    const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(step){e.preventDefault();pack.nudge(step[0],step[1]);}
  };
  let lastTime=0;gestures(stage,(x,y)=>{if(group||!engine.available())return;stopFlip();drag={x:x,y:y,yaw:pose.yaw,pitch:pose.pitch};lastTime=0;},(x,y)=>{if(!drag)return;const now=performance.now();if(lastTime)engine.frameTime(now-lastTime);lastTime=now;
    pose.yaw=drag.yaw+(x-drag.x)*270/Math.max(stage.clientWidth,1);pose.pitch=clamp(drag.pitch+(y-drag.y)*.16,-27,27);schedule();},()=>{drag=null;});
  function flip(){if(group||!current())return;stopFlip();const start=pose.yaw,target=(Math.round(start/180)+1)*180,startPitch=pose.pitch;
    if(reduce()||!engine.available()){pose.yaw=target;pose.pitch=0;schedule();return;}
    const t=performance.now();function step(now){const p=Math.min(1,(now-t)/370),m=p*p*(3-2*p);pose.yaw=start+(target-start)*m;pose.pitch=startPitch*(1-m);schedule();if(p<1)flipFrame=requestAnimationFrame(step);else flipFrame=0;}flipFrame=requestAnimationFrame(step);}
  by('flip').onclick=flip;stage.onkeydown=e=>{if(group||!current())return;if(e.key==='Enter'||e.key===' '){e.preventDefault();flip();return;}
    if(!engine.available())return;const d={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];if(d){e.preventDefault();stopFlip();pose.yaw+=d[0];pose.pitch=clamp(pose.pitch+d[1],-27,27);schedule();}};
  by('group').onclick=()=>{stopFlip();group=!group;refresh();};
  let editFrame=0;
  function editPreview(){editFrame=0;const p=Object.assign({},current(),{orientation:by('orientation').value,date:by('date').value,note:by('note').value,full:by('full').checked,x:by('cx').value/100,y:by('cy').value/100,zoom:by('zoom').value/100});
    const cv=by('editProof'),art=A.proof(A.make(p,false,selected,cards.length),p.style);
    cv.classList.toggle('wide',art.width>art.height);cv.height=Math.round(cv.width*art.height/art.width);
    cv.getContext('2d').drawImage(art,0,0,cv.width,cv.height);}
  by('editor').addEventListener('input',()=>{if(!editFrame)editFrame=requestAnimationFrame(editPreview);});
  function editor(){const p=current();by('orientation').value=p.orientation||'auto';by('imprint').hidden=p.layout!=='frame';by('note').value=p.note;by('date').value=p.date;by('full').checked=p.full;by('crop').hidden=p.full;by('cx').value=p.x*100;by('cy').value=p.y*100;by('zoom').value=p.zoom*100;by('first').disabled=by('prev').disabled=selected===0;by('next').disabled=selected===cards.length-1;by('remove').disabled=cards.length===1;editPreview();}
  function commit(){const p=current();p.orientation=by('orientation').value;p.note=by('note').value.trim();p.date=by('date').value.trim();p.full=by('full').checked;p.x=by('cx').value/100;p.y=by('cy').value/100;p.zoom=by('zoom').value/100;}
  by('edit').onclick=()=>{stopFlip();editor();openModal('editor','done');};by('full').onchange=()=>by('crop').hidden=by('full').checked;
  by('done').onclick=()=>{commit();closeModal();refresh();};function reorder(to){commit();const c=cards.splice(selected,1)[0];cards.splice(to,0,c);selected=to;editor();refresh();}
  by('first').onclick=()=>reorder(0);by('prev').onclick=()=>reorder(selected-1);by('next').onclick=()=>reorder(selected+1);
  by('restart').onclick=()=>{commit();closeModal();pick(false);};
  by('remove').onclick=()=>{if(cards.length<=1)return;cards.splice(selected,1);selected=Math.min(selected,cards.length-1);closeModal();refresh();};
  function preview(data){by('rendered').src=data;const link=by('download');if(link)link.href=data;openModal('photo','dismiss');}
  by('dismiss').onclick=()=>{closeModal();by('rendered').removeAttribute('src');};
  function output(){stopFlip();const out=A.canvas(1080,1440);draw(out);const data=out.toDataURL('image/jpeg',.95);out.width=out.height=1;schedule();return data;}
  async function save(post){
    if(busy)return;busy=true;by('save').disabled=by('post').disabled=true;let data;
    try{if(!group)await RoomPlates.ready(current().style);data=output();const m=mini();if(!m){preview(data);return;}
      let file=data;if(typeof m.writeTempFile==='function'){const r=await m.writeTempFile({data:data});file=r.filePath||data;}
      if(post&&typeof m.postNote==='function'){await m.postNote({pageType:'photo_publish',title:'今年入藏 · 我的年度照片小卡',content:'把今年舍不得删的照片印成了小卡。',mediaInfo:{image_resources:[{url:file}]}});return;}
      let opt=window.xhs.launchOptions;if((!opt||!opt.miniToolEnv||!opt.miniToolEnv.buildVersion)&&typeof m.getLaunchOptions==='function'){try{opt=await m.getLaunchOptions();}catch(e){opt=null;}}
      const env=opt&&opt.miniToolEnv,ver=env?Math.floor(Number(env.buildVersion)/1000):0;
      if(ver>=9560&&typeof m.saveMediaToPhotosAlbum==='function'){
        const r=await m.saveMediaToPhotosAlbum({items:[{type:'image',filePath:file}]});if(!r||!r.results||!r.results[0]||r.results[0].errCode!==0)throw Error();
      }else if(ver>=9420&&typeof m.saveImageToPhotosAlbum==='function'){await m.saveImageToPhotosAlbum({filePath:file});}
      else {preview(data);return;}message('已存入相册');
    }catch(e){if(data){preview(data);message(post?'未打开发笔记页，已保留成图':'未能存入相册，已保留成图');}else message('成图未完成，请重试');}
    finally{busy=false;by('save').disabled=by('post').disabled=false;}
  }
  by('save').onclick=()=>save(false);by('post').onclick=()=>save(true);
  document.addEventListener('keydown',e=>{if(!activeModal)return;if(e.key==='Escape'){if(activeModal===by('editor'))by('done').click();else by('dismiss').click();return;}
    if(e.key==='Tab'){const list=Array.from(activeModal.querySelectorAll('button:not(:disabled),input,select,textarea,a[href]')).filter(v=>v.offsetParent!==null),a=list[0],b=list[list.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus();}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus();}}});
  function fitHost(info){
    if(!info||!info.safeArea)return;
    const buttons=info.menuButtons||{},safe=info.safeArea;
    const rects=[buttons.capsule,buttons.back,buttons.me,buttons.share];
    const top=rects.reduce((v,r)=>r&&r.width>0&&r.height>0?Math.max(v,r.bottom||0):v,safe.top||0);
    document.body.style.setProperty('--hostTop',Math.max(0,top)+'px');
    if(info.windowHeight&&safe.bottom>0)document.body.style.setProperty('--hostBottom',Math.max(0,info.windowHeight-safe.bottom)+'px');
    schedule();
  }
  const startup=window.xhs&&window.xhs.launchOptions&&window.xhs.launchOptions.miniToolEnv;
  if(startup)fitHost(startup.windowInfo);
  function readHost(){const m=mini();if(startup&&Number(startup.buildVersion)>=9490000&&m&&typeof m.getWindowInfo==='function'){Promise.resolve(m.getWindowInfo()).then(fitHost).catch(()=>{});}}
  readHost();window.addEventListener('orientationchange',readHost);window.addEventListener('roomplate',schedule);
  window.addEventListener('resize',schedule);document.addEventListener('visibilitychange',()=>{if(document.hidden){stopFlip();drag=null;}else schedule();});
  async function loadOriginals(){
    for(const sample of samples){
      try{
        const photo=card(await decode(sample.src));
        Object.assign(photo,{date:'2026',x:typeof sample.x==='number'?sample.x:.5,y:typeof sample.y==='number'?sample.y:.5});
        const i=originals.push(photo)-1;
        const button=document.createElement('button'),img=document.createElement('img');
        button.type='button';button.setAttribute('aria-label','原片 '+(i+1));
        img.className=LandscapePrint.isWide(photo)?'wide':'';img.src=photo.thumb;img.alt='';button.appendChild(img);
        button.onclick=()=>{
          if(opening||busy||cards.length)return;
          stopFlip();sampleIndex=i;
          photo.style=style;setLayout(photo,defaultLayout);resetAngle();refresh();
        };
        by('originals').appendChild(button);
        if(!cards.length)refresh();
      }catch(e){message('有原片未载入，可选择自己的照片。');}
    }
    if(!cards.length)by('choose').disabled=false;
    if(!originals.length)by('choose').onclick=()=>{append=false;by('files').click();};
    originalsReady=originals.length>0;
    by('tryPack').disabled=busy||(!cards.length&&!originalsReady);
  }
  loadOriginals();
}());
