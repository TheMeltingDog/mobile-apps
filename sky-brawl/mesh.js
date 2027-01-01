// Loads the sculpted, rigged meshes and hand-painted textures, and gives them the game's lighting.
const V3=THREE.Vector3,SCULPT={},TEX={};
let PACK=null,LODF=0;const vr=f=>f+'?v='+((window.VER||{})[f]||AV);
// every mesh arrives in one compressed file; each also carries a lighter version used in battle
async function loadPack(prog){const r=await fetch(vr('m/pack.bin'));if(!r.ok)throw 0;let b;const tot=+r.headers.get('content-length')||3e6;if(r.body&&r.body.getReader){const rd=r.body.getReader(),L=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;L.push(value);n+=value.length;prog(Math.min(1,n/tot))}b=new Uint8Array(n);n=0;for(const c of L){b.set(c,n);n+=c.length}}else b=new Uint8Array(await r.arrayBuffer());
 if(window.DecompressionStream)b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());else{if(!window.fflate)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='fflate.js';s.onload=ok;s.onerror=no;document.head.append(s)});b=fflate.gunzipSync(b)}
 const hl=new DataView(b.buffer,b.byteOffset).getUint32(0,true);PACK={h:JSON.parse(new TextDecoder().decode(b.subarray(4,4+hl))),b:b.subarray(4+hl)};prog(1)}
function unzz(b,n,st,bits){const N=n*st,o=bits==16?new Uint16Array(N):new Uint8Array(N);for(let k=0;k<st;k++){let p=0;for(let i=0;i<n;i++){const q=k*n+i;let d=bits==16?b[q]|b[N+q]<<8:b[q];d=(d>>1)^-(d&1);p=(p+d)&(bits==16?65535:255);o[i*st+k]=p}}return o}
async function loadMesh(n){if(SCULPT[n])return;const h=PACK.h[n],V=h.v;let o=h.o;const tk=(c,st,bits)=>{const l=c*st*bits/8,r=unzz(PACK.b.subarray(o,o+l),c,st,bits);o+=l;return r},q=tk(V,3,16),n3=new Int8Array(tk(V,3,8).buffer),uv=tk(V,2,16),nn=new Int8Array(V*4);for(let i=0;i<V;i++)for(let k=0;k<3;k++)nn[i*4+k]=n3[i*3+k];
 const P=new Float32Array(V*3);for(let i=0;i<V;i++)for(let k=0;k<3;k++)P[i*3+k]=q[i*3+k]/65535*h.sc[k]+h.lo[k];
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,4,true));g.setAttribute('uv',new THREE.BufferAttribute(uv,2,true));
 const bn=Object.entries(h.bones);if(bn.length){g.setAttribute('skinIndex',new THREE.BufferAttribute(tk(V,4,8),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(tk(V,4,8),4,true))}
 g.setIndex(new THREE.BufferAttribute(tk(h.i,1,16),1));g.computeBoundingSphere();let gl=g;if(h.l){gl=new THREE.BufferGeometry();for(const k in g.attributes)gl.setAttribute(k,g.attributes[k]);gl.setIndex(new THREE.BufferAttribute(tk(h.l,1,16),1));gl.boundingSphere=g.boundingSphere}SCULPT[n]={g,gl,bn,par:h.par||{},eyes:h.eyes||[]}}
const geo=n=>LODF?SCULPT[n].gl:SCULPT[n].g;
const loadTex=n=>new Promise((ok,no)=>new THREE.TextureLoader().load(vr('m/'+n+'.webp'),t=>{t.encoding=THREE.sRGBEncoding;t.flipY=false;t.anisotropy=4;TEX[n]=t;ok()},undefined,no));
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
function prop(n,tm=0){const m=new THREE.Mesh(geo(n),bodyMat(n+'_'+tm));m.castShadow=m.receiveShadow=true;return m}
const lidG=new THREE.SphereGeometry(1,14,10);
let skinOf=()=>null;
function unitMesh(id,tm,sk_){let skn=sk_===undefined&&tm==0?skinOf(id):sk_||null;if(skn&&!TEX['s_'+skn+'_0'])skn=null;const s=SCULPT[id],root=new THREE.Group(),p={},abs=Object.fromEntries(s.bn),bs=s.bn.map(([n])=>{const b=new THREE.Bone();b.name=n;p[n]=b;return b});
 for(const[n,c]of s.bn){const pr=s.par[n],q=pr?abs[pr]:[0,0,0];p[n].position.set(c[0]-q[0],c[1]-q[1],c[2]-q[2]);p[n].userData.y=p[n].position.y;(pr?p[pr]:root).add(p[n])}
 const m=new THREE.SkinnedMesh(LODF?s.gl:s.g,bodyMat(skn?'s_'+skn+'_0':id+'_'+tm,1));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m);root.updateMatrixWorld(true);const sk=new THREE.Skeleton(bs);m.bind(sk);
 const lids=s.eyes.map(([b,x,y,z,r,ry,c])=>{const bn=b=='b'?'c':b,e=new THREE.Mesh(lidG,look(new THREE.MeshPhongMaterial({color:new THREE.Color(c).convertSRGBToLinear(),shininess:8,specular:0x111111})));e.scale.set(r*1.07,r*1.2,r*.74);e.position.set(x-abs[bn][0],y-abs[bn][1],z-abs[bn][2]);e.rotation.y=ry*Math.PI/180;e.visible=false;p[bn].add(e);return e});
 root.userData={p,m,mat:m.material,sk,lids,id,skn};if(skn)wear(root,id,skn);return root}
