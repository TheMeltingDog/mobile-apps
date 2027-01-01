// Loads the sculpted, rigged meshes and hand-painted textures, and gives them the game's lighting.
const V3=THREE.Vector3,SCULPT={},TEX={};
async function loadMesh(n){const b=await(await fetch('m/'+n+'.bin?v='+AV)).arrayBuffer(),hl=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl)));let o=4+hl;const V=h.v,q=new Uint16Array(b,o,V*4);o+=V*8;const nn=new Int8Array(b,o,V*4);o+=V*4;const uv=new Uint16Array(b,o,V*2);o+=V*4;
 const P=new Float32Array(V*3);for(let i=0;i<V;i++)for(let k=0;k<3;k++)P[i*3+k]=q[i*4+k]/65535*h.sc[k]+h.lo[k];
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,4,true));g.setAttribute('uv',new THREE.BufferAttribute(uv,2,true));
 const bn=Object.entries(h.bones);if(bn.length){g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(b,o,V*4),4));o+=V*4;g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(b,o,V*4),4,true));o+=V*4}
 g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(o,o+h.i*2)),1));g.computeBoundingSphere();SCULPT[n]={g,bn,par:h.par||{},eyes:h.eyes||[]}}
const loadTex=n=>new Promise((ok,no)=>new THREE.TextureLoader().load('m/'+n+'.webp?v='+AV,t=>{t.encoding=THREE.sRGBEncoding;t.flipY=false;t.anisotropy=4;TEX[n]=t;ok()},undefined,no));
const LOOK={uA:{value:1},uRimD:{value:new V3(.5,.45,-.8).normalize()},uRimC:{value:new THREE.Color(.75,.9,1.25)},uShade:{value:new THREE.Color(.8,.78,1.14)}};
const look=(m,gl=.55)=>{const uG={value:gl},f={value:0},fc={value:new THREE.Color(1,1,1)};m.userData.flash=f;m.userData.flashC=fc;m.onBeforeCompile=s=>{Object.assign(s.uniforms,LOOK,{uFl:f,uFc:fc,uG});s.fragmentShader='uniform vec3 uRimD,uRimC,uShade,uFc;uniform float uFl,uA,uG;\n'+s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`
vec3 cc=outgoingLight;float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.2);
float rl=smoothstep(-.15,.75,dot(normal,normalize((viewMatrix*vec4(uRimD,0.)).xyz)));
float lm=dot(cc,vec3(.3,.59,.11));cc=mix(cc,cc*uShade,(1.-smoothstep(.0,.42,lm))*.6);cc=max(vec3(0.),mix(vec3(lm),cc,1.14));
cc+=fr*(rl*.95+.12)*uRimC*(.16+.9*diffuseColor.rgb);
// a painted little sky reflected in everything glossy; the texture's alpha marks real metal
vec3 vd=normalize(vViewPosition),rf=reflect(-vd,normalize(normal));rf=(vec4(rf,0.)*viewMatrix).xyz;float mt=clamp((1.-diffuseColor.a)*2.,0.,1.);
vec3 ev=mix(vec3(.42,.34,.62),vec3(.78,.92,1.15),smoothstep(-.35,.5,rf.y));ev+=vec3(1.,.96,.86)*(smoothstep(.34,.42,rf.y)-smoothstep(.62,.72,rf.y))*.55;ev*=mix(1.,.55,smoothstep(.06,.0,abs(rf.y-.02)));
float ky=pow(max(dot(rf,normalize(vec3(-.45,.72,.52))),0.),46.);
vec3 dm=diffuseColor.rgb;cc=mix(cc,cc*.42+dm*ev*.92+(dm*.5+.5)*ky*.9,mt*min(1.,uG*1.8));
cc+=uG*(1.-mt)*(ev*(.02+.2*fr)+vec3(1.,.98,.92)*(smoothstep(.35,.6,ky)*.3+ky*.1));
gl_FragColor=vec4(mix(cc,uFc,uFl),uA);`)};m.customProgramCacheKey=()=>'look6';return m};
const bodyMat=(tx,sk)=>look(new THREE.MeshPhongMaterial({map:TEX[tx],shininess:/coin|trophy|medal|gun|bolt|pack/.test(tx)?46:16,specular:/island|tree|rock|tuft/.test(tx)?0x020202:/coin|trophy|medal|gun|bolt|pack/.test(tx)?0x5a5448:0x17171c,skinning:!!sk}),/island|tree|rock|tuft|flower|wall|rubble|cloud|keep|tower/.test(tx)?.06:sk?.9:.6);
function prop(n,tm=0){const m=new THREE.Mesh(SCULPT[n].g,bodyMat(n+'_'+tm));m.castShadow=m.receiveShadow=true;return m}
const lidG=new THREE.SphereGeometry(1,14,10);
let skinOf=()=>null;
function unitMesh(id,tm,sk_){let skn=sk_===undefined&&tm==0?skinOf(id):sk_||null;if(skn&&!TEX['s_'+skn+'_0'])skn=null;const s=SCULPT[id],root=new THREE.Group(),p={},abs=Object.fromEntries(s.bn),bs=s.bn.map(([n])=>{const b=new THREE.Bone();b.name=n;p[n]=b;return b});
 for(const[n,c]of s.bn){const pr=s.par[n],q=pr?abs[pr]:[0,0,0];p[n].position.set(c[0]-q[0],c[1]-q[1],c[2]-q[2]);p[n].userData.y=p[n].position.y;(pr?p[pr]:root).add(p[n])}
 const m=new THREE.SkinnedMesh(s.g,bodyMat(skn?'s_'+skn+'_0':id+'_'+tm,1));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m);root.updateMatrixWorld(true);const sk=new THREE.Skeleton(bs);m.bind(sk);
 const lids=s.eyes.map(([b,x,y,z,r,ry,c])=>{const bn=b=='b'?'c':b,e=new THREE.Mesh(lidG,look(new THREE.MeshPhongMaterial({color:new THREE.Color(c).convertSRGBToLinear(),shininess:8,specular:0x111111})));e.scale.set(r*1.07,r*1.2,r*.74);e.position.set(x-abs[bn][0],y-abs[bn][1],z-abs[bn][2]);e.rotation.y=ry*Math.PI/180;e.visible=false;p[bn].add(e);return e});
 root.userData={p,m,mat:m.material,sk,lids,id,skn};if(skn)wear(root,id,skn);return root}
