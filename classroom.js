// A fixed student-eye camera keeps the lecturer and the front row in view.
function buildClassroom(canvas, state) {
  const T = window.THREE;
  const renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:false});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(2.5,Math.max(1.5,devicePixelRatio)));
  const scene = new T.Scene();
  scene.background = new T.Color(0xf0e3c9);
  const camera = new T.PerspectiveCamera(38,1,.1,60);
  camera.position.set(0,3.98,10.85); camera.lookAt(0,1.65,-1);
  scene.add(new T.HemisphereLight(0xfff9ef,0xc5c3bb,2.35));
  const sun=new T.DirectionalLight(0xfff5e6,2.02);sun.position.set(-4,8,5);scene.add(sun);
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0007;
  Object.assign(sun.shadow.camera,{left:-7,right:7,top:6,bottom:-6});sun.shadow.camera.updateProjectionMatrix();
  const cube=new T.BoxGeometry(), sphere=new T.SphereGeometry(.5,24,16);
  const materials=new Map();
  function part(parent,geometry,color,x,y,z,w,h,d){
    if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.82}));
    const m=new T.Mesh(geometry,materials.get(color));m.receiveShadow=true;m.castShadow=true;m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m;
  }
  const box=(...a)=>part(a.shift(),cube,...a), oval=(...a)=>part(a.shift(),sphere,...a);
  function group(parent,x,y,z){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;}
  function grain(color,wood){
    const sheet=document.createElement('canvas');sheet.width=512;sheet.height=256;
    const c=sheet.getContext('2d');c.fillStyle=color;c.fillRect(0,0,512,256);
    for(let i=0;i<(wood?400:2300);i++){
      const x=Math.random()*512,y=Math.random()*256;
      c.fillStyle=i%3?'rgba(65,40,23,.065)':'rgba(255,249,220,.21)';
      c.fillRect(x,y,wood?Math.random()*96+8:2,wood?1:2);
    }
    const t=new T.CanvasTexture(sheet);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
    return new T.MeshStandardMaterial({map:t,roughness:1});
  }
  const deskWood=grain('#ae805c',true),floorWood=grain('#a6a39b',false);
  const oak=(window.POLYHAVEN_TEXTURES||{}).oak_veneer_01;
  if(oak)new T.TextureLoader().load(oak, texture=>{
    texture.colorSpace=T.SRGBColorSpace;
    texture.wrapS=texture.wrapT=T.RepeatWrapping;
    texture.repeat.set(1,.5);
    texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    deskWood.map=texture;
    deskWood.roughness=.78;
    deskWood.needsUpdate=true;
  },undefined,()=>console.warn("Poly Haven texture unavailable; using generated wood."));
  floorWood.map.repeat.set(5,12);
  const floor=box(scene,0xba926c,0,-.16,0,15,.3,14);floor.material=floorWood;
  box(scene,0xf3efe6,0,2.8,-4.3,15,6,.15);

  box(scene,0x996e49,0,2.65,-4.12,8.2,2.45,.17);
  box(scene,0x29493e,0,2.65,-4,8,2.26,.13);
  const label=document.createElement('canvas');label.width=2048;label.height=512;
  const ctx=label.getContext('2d');ctx.scale(2,2);ctx.fillStyle='#304e40';ctx.fillRect(0,0,1024,256);
  for(let i=0;i<2400;i++){ctx.fillStyle='rgba(239,227,190,.04)';ctx.fillRect(Math.random()*1024,Math.random()*256,Math.random()*16+1,1);}
  ctx.fillStyle='#fff0ce';ctx.textAlign='center';ctx.font='italic 60px Georgia, serif';
  ctx.fillText('AI, Algorithms, and',512,90);
  ctx.fillText('Online Markets',512,163);
  const tex=new T.CanvasTexture(label);tex.colorSpace=T.SRGBColorSpace;
  tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
  tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  const board=new T.Mesh(new T.PlaneGeometry(7.9,2.15),new T.MeshBasicMaterial({map:tex}));board.position.set(0,2.65,-3.92);scene.add(board);
  // Warm classroom details on either side of the board.
  for(const side of [-1,1]){
    for(let i=0;i<5;i++)box(scene,0xf9e4b9,side*5.25,3.46-i*.083,-3.76,1.52,.052,.07).rotation.x=.35;
    box(scene,0xaf8c65,side*5.25,1.5,-3.76,1.78,.09,.36);
    box(scene,0xb58c64,side*3.4,.16,-4.12,6.8,.30,.1);
  }
  // Window bays and chalk rail give the students a stable depth reference.
  for(const x of [-5.25,5.25]){
    box(scene,0xb79e7a,x,2.55,-4.04,1.6,2.15,.18);
    box(scene,0xbddedc,x,2.55,-3.92,1.46,1.99,.08);
    box(scene,0xf7edcf,x,2.55,-3.85,.07,2.02,.07);
    box(scene,0xf7edcf,x,2.42,-3.85,1.49,.07,.07);
  }
  box(scene,0x90613e,0,1.43,-3.91,8.25,.08,.26);
  box(scene,0xfff2d7,-2.6,1.50,-3.86,.25,.04,.045);
  box(scene,0xffc870,-2.18,1.50,-3.86,.31,.045,.044);
  box(scene,0xf7ddd4,-1.84,1.50,-3.86,.22,.043,.044);
  box(scene,0x342d23,2.53,1.515,-3.85,.54,.066,.13);
  box(scene,0xb5905f,2.53,1.59,-3.85,.54,.09,.13);
  // Lecture hall furniture. The front platform and student row are on separate levels.
  const metal=0x252e36, white=0xf2f4f1, deck=.20;
  box(scene,0x535a5b,0,.08,-2.67,10,.18,3.18);
  box(scene,0x9e8368,0,.18,-2.67,10,.04,3.18).material=deskWood;
  box(scene,0xc6bd9e,0,.15,-1.076,10,.032,.03);
  const perforations=document.createElement("canvas");
  perforations.width=perforations.height=64;
  const holes=perforations.getContext('2d');
  holes.fillStyle='#fff';holes.fillRect(0,0,64,64);
  holes.fillStyle='#000';holes.beginPath();holes.arc(32,32,15,0,Math.PI*2);holes.fill();
  const holeMap=new T.CanvasTexture(perforations);
  holeMap.wrapS=holeMap.wrapT=T.RepeatWrapping;
  function screen(parent,x,z,w,h,y){
    const map=holeMap.clone();map.repeat.set(Math.round(w/.083),Math.round(h/.083));map.needsUpdate=true;
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({
      color:metal,roughness:.75,side:T.DoubleSide,alphaMap:map,alphaTest:.52
    }));
    mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  function table(parent,width,segments){
    box(parent,white,0,.846,0,width,.074,.94);
    box(parent,0xc1c7c6,0,.804,0,width-.02,.012,.93);
    const bay=(width-.14)/segments;
    for(let i=0;i<=segments;i++){
      const x=(i-segments/2)*bay;
      box(parent,metal,x,.05,0,.105,.07,.84);
      for(const z of [-.32,.32])box(parent,metal,x,.427,z,.056,.765,.055);
      screen(parent,x,0,.62,.64,.45).rotation.y=Math.PI/2;
      if(i===segments)break;
      screen(parent,x+bay/2,-.318,bay,.47,.55);
      box(parent,metal,x+bay/2,.324,-.318,bay,.028,.034);
    }
  }
  function chair(x,y,z,angle){
    const g=group(scene,x,y,z);g.rotation.y=angle;
    box(g,0x3b5156,0,.457,0,.78,.083,.61);
    for(const d of [-1,1]){
      for(const end of [-1,1])box(g,metal,d*.32,.214,end*.245,.04,.43,.04);
      box(g,metal,d*.313,.65,.275,.034,.51,.048);
    }
    box(g,0x425960,0,.898,.29,.762,.258,.057).rotation.x=.09;
    box(g,0x28373b,0,.79,.31,.75,.03,.035);
    return g;
  }
  const row=group(scene,0,0,1.05);
  table(row,5.25,3);
  const students=[-1.695,0,1.695];
  for(const [i,x] of students.entries()){
    chair(x,0,1.79,0);
    box(row,0xfffaf1,x,.896,.07,.51,.016,.37);
    box(row,0x364f5b,x+.18,.914,.07,.024,.021,.32);
    box(row,0x38454a,x,.886,-.34,.26,.01,.073);
    if(i===0||i===2){
      box(row,0x8e4e36,x+.51,.932,-.045,.375,.085,.35);
      box(row,0xffefca,x+.51,.932,-.036,.363,.059,.35);
      box(row,0x314963,x+.51,1.003,-.045,.377,.056,.35);
    }
  }
  const station=group(scene,-1.95,deck,-1.66);
  table(station,1.83,1);
  box(station,0x939da3,-.28,.907,0,.64,.043,.40);
  const hinge=group(station,-.28,.935,.165);
  box(hinge,0x4c5861,0,.195,0,.64,.39,.036);
  box(station,0xf8f5df,.33,.896,0,.35,.022,.41);
  const frontChair=chair(-1.95,deck,-2.46,Math.PI);
  // A student turns the upper body over the shoulder. Their pelvis stays on the seat.
  function classmate(x,shirt,hair,style){
    const mate=style==="bow";
    const seat=group(scene,x,0,1.79);
    const pupil=group(seat,0,0,0);
    for(const d of [-1,1]){
      oval(seat,0x374352,d*.157,.558,-.16,.272,.213,.625);
      box(seat,0x374352,d*.157,.293,-.414,.194,.47,.185);
      box(seat,0x343534,d*.157,.078,-.49,.206,.132,.32);
    }
    const cut=[[.50,.29],[.56,.334],[.73,.308],[.99,.34],[1.09,.351],[1.155,.287],[1.21,.15],[1.218,0]];
    part(pupil,new T.LatheGeometry(cut.map(([height,radius])=>new T.Vector2(radius,height)),32),shirt,0,0,0,1,1,.68);
    oval(pupil,0xf1b38b,0,1.226,0,.212,.283,.205);
    oval(pupil,mate?0xffead7:shirt,0,1.183,0,.387,.08,.312);
    for(const y of [.86,.96,1.062])oval(pupil,0xf3dab0,0,y,-.23,.033,.033,.026);
    const head=group(pupil,0,1.506,-.014);
    oval(head,hair,0,.054,.035,.62,.617,.563);
    if(!mate){
      if(style==='bun')oval(head,hair,-.04,.321,.1,.283,.268,.28);
      if(style==='short'){
        oval(head,0xd29a77,0,-.116,.013,.52,.341,.49);
        oval(head,hair,.069,.25,.024,.451,.262,.421).rotation.z=-.23;
        oval(head,hair,-.136,.212,.015,.327,.24,.428).rotation.z=.31;
      }
      for(const d of [-1,1])oval(head,0xd29a77,d*.291,0,-.028,.061,.112,.094);
    }else{
      const skin=0xffc299;
      oval(head,skin,0,-.028,-.121,.546,.552,.475);
      oval(head,hair,0,-.133,.137,.592,.71,.339);
      const tail=group(head,0,.235,.28);
      oval(tail,0x52322e,0,-.188,.046,.293,.535,.196).rotation.x=-.19;
      for(const d of [-1,1]){
        oval(head,hair,d*.263,-.087,-.08,.112,.62,.256).rotation.z=d*.08;
        oval(head,hair,d*.119,.202,-.197,.345,.158,.198).rotation.z=-d*.40;
        oval(tail,0xd63843,d*.076,.034,.092,.164,.129,.08).rotation.z=d*.35;
        oval(head,0x341d20,d*.106,-.024,-.341,.052,.078,.028);
        oval(head,0xfff8ec,d*.106+.006,-.011,-.355,.016,.022,.012);
        oval(head,0xe98e75,d*.148,-.088,-.317,.076,.03,.015);
        oval(head,0xffcc73,d*.258,-.119,-.163,.04,.05,.047);
      }
      oval(tail,0xffc654,0,.034,.133,.065,.065,.046);
      oval(head,0x9b4038,0,-.145,-.334,.093,.049,.018);
    }
    const arms=[-1,1].map(d=>{
      const arm=group(pupil,d*.322,1.066,-.01);
      oval(arm,shirt,0,-.137,0,.187,.445,.19);
      const elbow=group(arm,0,-.299,0);
      oval(elbow,shirt,0,-.133,0,.154,.394,.168);
      oval(elbow,0xf4b993,0,-.338,0,.132,.171,.119);
      arm.rotation.x=.75;elbow.rotation.x=1.16;
      return {arm,elbow};
    });
    return {pupil,head,arms};
  }
  classmate(students[0],0x476278,0x332620,'bun');
  classmate(students[1],0x658986,0x392b25,'short');
  const coco=classmate(students[2],0xd16b72,0x382424,'bow');
  function figure(isKevin,x,z){
    const root=group(scene,x,0,z),body=group(root,0,0,0);
    const suit=isKevin?0x314969:0x303538,hair=isKevin?0x62351f:0x17181d;
    // Cross sections define a jaw, shoulders, waist and tapered sleeves.
    function shaped(parent,color,x,y,z,rings){
      const geometry=new T.LatheGeometry(rings.map(([height,radius])=>new T.Vector2(radius,height)),28);
      return part(parent,geometry,color,x,y,z,1,1,.72);
    }
    const knees=[];
    const legs=[-.17,.17].map(dx=>{
      const hip=group(body,dx,.88,0);
      shaped(hip,0x323a40,0,0,0,[[-.40,.115],[-.06,.15],[0,.14]]);
      const knee=group(hip,0,-.39,0);
      knees.push(knee);
      oval(knee,0x323a40,0,0,0,.23,.22,.17);
      shaped(knee,0x323a40,0,0,0,[[-.42,.10],[-.06,.125],[0,.115]]);
      box(knee,0x382c28,0,-.43,.055,.21,.12,.32);
      return hip;
    });
    // Sew the shirt and lapels onto the same curved cross sections as the jacket.
    const torso=isKevin?[[.74,.30],[.86,.30],[1.08,.303],[1.37,.325],[1.425,.335],[1.48,.296],[1.54,.155]]:[[.74,.31],[.86,.36],[1.08,.325],[1.37,.405],[1.425,.417],[1.48,.37],[1.54,.155]];
    const depth=isKevin ? .50 : .72;
    const jacket=shaped(body,suit,0,0,0,torso);
    jacket.scale.z=depth;
    // Flat front and back, with rounded side seams.
    if(isKevin){
      const pos=jacket.geometry.attributes.position;
      for(let i=0;i<pos.count;i++)pos.setZ(i,Math.max(-.278,Math.min(.278,pos.getZ(i))));
      jacket.geometry.computeVertexNormals();
    }
    function panel(left,right,color,offset){
      const v=[],idx=[];
      torso.forEach(([y,r],i)=>{
        for(let n=0;n<=6;n++){
          const a=left[i]+(right[i]-left[i])*n/6;
          v.push((r+offset)*Math.sin(a),y,isKevin?Math.min(.278,r*Math.cos(a))*depth+offset:(r+offset)*depth*Math.cos(a));
          const k=i*7+n;
          if(n&&i)idx.push(k-8,k-7,k,k-8,k,k-1);
        }
      });
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();
      part(body,geo,color,0,0,0,1,1,1);
    }
    const opening=isKevin?[.245,.245,.245,.26,.27,.31,.53]:[0,0,0,.19,.25,.35,.59];
    panel(opening.map(a=>-a),opening,0xfff0d8,.012);
    for(const side of [-1,1]){
      const inside=opening.map(a=>side*a), outside=inside.map((a,i)=>a+side*(isKevin ? .064 : i>2 ? .16 : 0));
      panel(side<0?outside:inside,side<0?inside:outside,isKevin?0x526984:0x454b51,.014);
    }
    if(!isKevin)panel([0,0,0,-.087,-.067,-.093,0],[0,0,0,.087,.067,.093,0],0x34405b,.022);
    const shoulder=isKevin ? .31 : .36;
    const elbows=[];
    const arms=[-shoulder,shoulder].map(dx=>{
      const arm=group(body,dx,1.42,0);
      if(isKevin){
        shaped(arm,suit,0,0,0,[[-.32,.076],[-.12,.087],[0,.08],[.034,.025]]);
        const elbow=group(arm,0,-.30,0);
        elbows.push(elbow);
        shaped(elbow,suit,0,0,0,[[-.275,.061],[-.14,.081],[0,.076],[.04,.046]]);
        oval(elbow,0xf1bd91,0,-.305,.018,.123,.15,.12);
        return arm;
      }
      shaped(arm,suit,0,0,0,[[-.53,.078],[-.28,.092],[-.13,.126],[0,.108]]);

      oval(arm,0xe6b48c,0,-.55,.02,.13,.16,.12);return arm;
    });
    shaped(body,0xdcae8a,0,1.49,0,[[0,.11],[.22,.13]]);
    const head=group(body,0,1.87,0);
    shaped(head,0xeac29e,0,0,0,isKevin?
      [[-.30,.08],[-.25,.18],[-.12,.265],[.10,.298],[.24,.26],[.30,.17],[.32,0]]:
      [[-.31,.10],[-.275,.18],[-.185,.245],[-.06,.276],[.12,.286],[.23,.252],[.30,.16],[.32,0]]);
    if(isKevin){
      // One connected, close-cut nape with a subtle kick at the collar.
      const nape=shaped(head,hair,0,0,-.135,[[-.32,.015],[-.30,.16],[-.24,.204],[-.16,.22],[-.07,.26],[.06,.295],[.16,.244],[.22,.12],[.235,0]]);
      nape.scale.z=.52;
      nape.rotation.x=.22;
      shaped(head,hair,0,0,-.019,[[.128,.297],[.205,.31],[.30,.225],[.35,.107],[.36,0]]);
      oval(head,hair,-.056,.182,.135,.48,.18,.18).rotation.z=.23;
      oval(head,hair,.187,.182,.112,.18,.15,.148).rotation.z=-.34;
      for(const side of [-1,1])oval(head,hair,side*.267,.092,-.022,.071,.18,.21);
    }else{
      // Short cropped crown, squared temples and a tapered back.
      shaped(head,hair,0,0,-.01,[[.145,.29],[.204,.302],[.28,.276],[.345,.183],[.363,.098],[.37,0]]);
      oval(head,hair,0,.073,-.117,.596,.461,.279);
      for(const side of [-1,1]){
        oval(head,hair,side*.266,.124,-.009,.062,.217,.212);
        box(head,hair,side*.123,.087,.204,.144,.023,.023).rotation.z=side*.09;
      }
      for(let n=-1;n<=1;n++){
        const stripe=box(body,0xd1d4d6,0,1.286+n*.063,.297+n*.011,.054,.012,.009);
        stripe.rotation.z=-.36;
      }
    }
    for(const side of [-1,1])oval(head,0xe2ac86,side*.288,-.04,0,.085,.137,.096);
    oval(head,0x904b38,0,-.143,.187,.111,.024,.032);
    for(const dx of [-.128,.128]){
      oval(head,0x332821,dx,.011,.201,.052,isKevin ? .072 : .048,.035);
      box(head,hair,Math.sign(dx)*.255,.029,.112,.019,.022,.238).rotation.y=-Math.sign(dx)*.16;
      const rim=isKevin?new T.TorusGeometry(.11,.014,8,24):new T.TubeGeometry(
        new T.CatmullRomCurve3([[-.105,.04],[-.081,.074],[.081,.074],[.105,.04],[.098,-.045],[.069,-.073],[-.069,-.073],[-.098,-.045]].map(([x,y])=>new T.Vector3(x,y,0)),true),36,.0105,6,true);
      const ring=new T.Mesh(rim,materials.get(hair));
      ring.position.set(dx,.008,.225);if(isKevin)ring.scale.y=.8;head.add(ring);
    }
    box(head,hair,0,.028,.224,.09,.026,.025);
    oval(head,0xd89f7e,0,-.065,.208,.09,.12,.08);

    const shade=oval(scene,0x977a60,x,.017,z,.92,.025,.51);
    const rage=group(head,0,0,0);
    for(const side of [-1,1]){
      const brow=box(rage,0x341d19,side*.127,.117,.249,.19,.042,.032);
      brow.rotation.z=side*.59;
      const flare=box(rage,0xf94825,side*.31,.34,.08,.05,.17,.05);
      flare.rotation.z=-side*.45;
      const gleam=box(rage,0xfff9dc,side*.12,.036,.259,.084,.021,.014);
      gleam.rotation.z=side*.39;
      oval(rage,0xef6449,side*.175,-.09,.174,.124,.069,.055);
    }
    oval(rage,0x581c19,0,-.169,.169,.19,.146,.07);
    oval(rage,0xfa7971,0,-.196,.202,.112,.047,.017);
    box(rage,0xffefd5,0,-.127,.201,.126,.033,.018);
    rage.visible=false;
    return {root,body,legs,knees,arms,elbows,head,shade,rage};
  }
  const prof=figure(false,1,-2.36), kevin=figure(true,-1.95,-2.46);
  for(const actor of [prof,kevin]){actor.root.position.y=deck;actor.shade.position.y+=deck;}
  const tagPoint=new T.Vector3();
  const labels=[document.querySelector('.nameplate'),document.getElementById('kevinTag')];
  function pin(actor,el,side,w,h){
    actor.head.getWorldPosition(tagPoint);tagPoint.x+=side*.395;tagPoint.project(camera);
    el.style.left=Math.max(2,Math.min(w-el.offsetWidth-2,(tagPoint.x+1)*w/2+(side<0?-el.offsetWidth:0)))+'px';
    const nearEdge=side>0 ? (tagPoint.x+1)*w/2+el.offsetWidth>w-2 : (tagPoint.x+1)*w/2<el.offsetWidth+2;
    const y=(1-tagPoint.y)*h/2-(nearEdge && side>0 ? h*.06+el.offsetHeight : 0);
    el.style.top=Math.max(2,Math.min(h-el.offsetHeight-2,y))+'px';
  }
  let phase=0, previous=0, prepared=false;
  let lost=false;
  function fallback(){lost=true;canvas.mateTarget=null;canvas.parentElement.classList.remove('live3d');}
  canvas.addEventListener('webglcontextlost',fallback);
  function draw(ms){
    if(lost)return;
    try{frame(ms);}catch(e){fallback();console.warn(e);return;}
    requestAnimationFrame(draw);
  }
  function frame(ms){
    const dt=Math.min((ms-previous)/1000,.05);previous=ms;
    if(prepared && !state.running && !state.angry && !state.intro)return;
    if(performance.now()<state.freezeUntil)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w<1||h<1)return;
    if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.fov=Math.min(43,Math.max(28,29.5/camera.aspect));camera.updateProjectionMatrix();
    const blend=prepared?1-Math.exp(-dt*21):1;
    const dismissed=state.foodIdx===5;
    for(const actor of [prof,kevin]){
      actor.root.visible=!dismissed;actor.shade.visible=!dismissed;
    }
    const active=['kevin','both'].includes(state.actor);
    const distracted=state.cover;
    const halted=distracted||(['prof','both'].includes(state.actor)&&(state.warn||state.teacherLooking));
    const asking=state.offer||state.pout;
    const lean=asking||distracted;
    const follow=(object,key,target,speed=15)=>{
      object[key]+=(target-object[key])*(prepared?1-Math.exp(-dt*speed):1);
    };
    follow(hinge.rotation,"x",state.stage===1 ? .17:-Math.PI/2,8);
    follow(coco.pupil.position,'z',asking ? -.106 : 0,15);
    follow(coco.pupil.rotation,'y',asking ? 1.12 : lean ? .24 : 0,12);
    follow(coco.head.rotation,'y',asking?1.48:lean?.38:0,19);
    follow(coco.head.rotation,'z',asking?.085:0);
    follow(coco.pupil.rotation,'z',lean?.12:0);
    coco.arms.forEach(({arm,elbow},i)=>{
      const up=distracted&&i===1;
      follow(arm.rotation,'x',up ? .15 : asking ? .48 : .75);
      follow(arm.rotation,'z',up?2.62:asking?(i?.19:-.24):0);
      follow(elbow.rotation,'x',up?.23:asking?.92:1.16);
    });
    if(!halted)phase+=dt;
    prof.root.position.x=1.10+Math.sin(phase*1.3)*.84;
    prof.shade.position.x=prof.root.position.x;
    prof.body.rotation.y+=((halted?(distracted?.25:state.teacherLooking?0:Math.PI-1.22):Math.PI+.58*Math.cos(phase*1.3))-prof.body.rotation.y)*blend;
    prof.legs.forEach((leg,i)=>{leg.rotation.x=halted?0:.43*Math.sin(phase*6+i*Math.PI);prof.arms[i].rotation.x=halted?-.18:-leg.rotation.x;});
    prof.body.position.y=halted?0:.035*Math.abs(Math.sin(phase*6));
    const standing=active&&(state.warn||state.teacherLooking);
    // Stand before turning. The chair slides back, never through the desk.
    follow(kevin.body.position,'y',standing ? (state.warn ? -.105 : 0) : -.36,19);
    const rise=1+kevin.body.position.y/.36;
    frontChair.position.z=-2.46-.40*rise;
    kevin.body.position.z=-.045*rise;
    follow(kevin.body.rotation,'y',standing ? (state.teacherLooking ? .16 : 1.02) : .85,16);
    follow(kevin.head.rotation,'y',standing ? (state.teacherLooking ? 0 : -.98) : distracted ? .43 : 1.19,24);
    follow(kevin.head.rotation,'x',standing ? -.09 : .22+.033*Math.sin(ms*.003));
    kevin.legs.forEach((leg,i)=>{
      leg.rotation.x=-1.34*(1-rise);
      kevin.knees[i].rotation.x=-leg.rotation.x;
    });
    kevin.arms.forEach((arm,i)=>{
      const adjust=i===1&&standing&&!state.angry;
      follow(arm.rotation,"x",adjust ? -1.22 : -.1-.36*(1-rise),18);
      follow(kevin.elbows[i].rotation,"x",adjust ? -1.91 : -.16-1.25*(1-rise),21);
      follow(kevin.elbows[i].rotation,"z",adjust ? -.35 : 0,18);
    });
    // Exaggerate only the watcher who caught the player.
    for(const actor of [prof,kevin]){
      const ta=actor===kevin;
      const mad=state.angry && (ta?active:halted);
      actor.rage.visible=mad;
      actor.head.scale.setScalar(1.04*(mad?1.35+.08*Math.sin(ms*.032):1));
      actor.head.rotation.z=mad?Math.sin(ms*.034)*.13:0;
      actor.arms.forEach((arm,i)=>{
        const side=i?1:-1;
        arm.rotation.z=mad?side*(ta?2.28+.25*Math.sin(ms*.025):.48):0;
        if(mad)arm.rotation.x=ta?-.4:i?-1.48+.32*Math.sin(ms*.026):-.65;
      });
    }
    if(state.warn&&state.actor!=="kevin")prof.head.rotation.y=-.42;else prof.head.rotation.y=0;
    if(distracted){

      prof.arms[1].rotation.x=-1.15;
    }
    renderer.render(scene,camera);
    if(asking){
      coco.head.getWorldPosition(tagPoint).project(camera);
      canvas.mateTarget={x:(1+tagPoint.x)*w/2,y:(1-tagPoint.y)*h/2,r:Math.max(30,w*.098)};
    }else canvas.mateTarget=null;
    prepared=true;
    pin(prof,labels[0],1,w,h);pin(kevin,labels[1],-1,w,h);
  }
  canvas.parentElement.classList.add('live3d');
  draw(performance.now());
}
