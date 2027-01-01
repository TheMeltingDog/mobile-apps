// Loads the sculpted, skinned meshes and their painted textures. One clean silhouette outline per object, via the stencil buffer.
const INK='#20224f',TEAM=['#2f7bff','#ff4747'],V3=THREE.Vector3,SCULPT={},TEX={};
let PX=3;const OUTU={value:new THREE.Vector2(390,844)},OUTP={value:3};
async function loadMesh(n){const b=await(await fetch('m/'+n+'.bin?v='+AV)).arrayBuffer(),hl=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl)));let o=4+hl;const V=h.v,q=new Uint16Array(b,o,V*4);o+=V*8;const nn=new Int8Array(b,o,V*4);o+=V*4;const uv=new Uint16Array(b,o,V*2);o+=V*4;
 const P=new Float32Array(V*3);for(let i=0;i<V;i++)for(let k=0;k<3;k++)P[i*3+k]=q[i*4+k]/65535*h.sc[k]+h.lo[k];
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,4,true));g.setAttribute('uv',new THREE.BufferAttribute(uv,2,true));
 const bn=Object.entries(h.bones);if(bn.length){g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(b,o,V*4),4));o+=V*4;g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(b,o,V*4),4,true));o+=V*4}
 g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(o,o+h.i*2)),1));g.computeBoundingSphere();SCULPT[n]={g,bn}}
const loadTex=n=>new Promise((ok,no)=>new THREE.TextureLoader().load('m/'+n+'.webp?v='+AV,t=>{t.encoding=THREE.sRGBEncoding;t.flipY=false;t.anisotropy=4;TEX[n]=t;ok()},undefined,no));
const rim=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','float rm=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);gl_FragColor=vec4(outgoingLight+rm*vec3(.5,.56,.66)*(.25+.75*diffuseColor.rgb),diffuseColor.a);')};m.customProgramCacheKey=()=>'rim';return m};
const bodyMat=(tx,sk,ref)=>{const m=rim(new THREE.MeshPhongMaterial({map:TEX[tx],shininess:30,specular:/island|tree|rock/.test(tx)?0x060606:0x24242a,skinning:!!sk}));if(ref){m.stencilWrite=true;m.stencilFunc=THREE.AlwaysStencilFunc;m.stencilRef=ref;m.stencilZPass=THREE.ReplaceStencilOp}return m};
const hull=(sk,w=1)=>{const m=new THREE.MeshBasicMaterial({color:new THREE.Color(INK).convertSRGBToLinear(),side:THREE.DoubleSide,skinning:!!sk});m.onBeforeCompile=s=>{s.uniforms.uR=OUTU;s.uniforms.uP=OUTP;s.vertexShader='uniform vec2 uR;uniform float uP;\n'+s.vertexShader.replace('#include <project_vertex>',`vec3 on=normal;
#ifdef USE_SKINNING
mat4 sm=skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW;on=mat3(bindMatrixInverse*sm*bindMatrix)*on;
#endif
#include <project_vertex>
vec2 od=(projectionMatrix*vec4(normalMatrix*on,0.)).xy*uR;float ol=length(od);if(ol>.0001)gl_Position.xy+=od/ol*uP*${w.toFixed(1)}*2./uR*gl_Position.w;`)};m.customProgramCacheKey=()=>'hull'+w;m.stencilWrite=true;m.stencilFunc=THREE.NotEqualStencilFunc;m.stencilZPass=THREE.ReplaceStencilOp;return m};
let sref=0;const HM={},nref=()=>sref=sref%250+1;
const hullM=(r,sk,w)=>{const k=r+'_'+sk+'_'+w;if(!HM[k]){HM[k]=hull(sk,w);HM[k].stencilRef=r}return HM[k]};
function prop(n,tm=0,line=true){const s=SCULPT[n],r=line?nref():0,m=new THREE.Mesh(s.g,bodyMat(n+'_'+tm,0,r));m.castShadow=m.receiveShadow=true;if(line){const h=new THREE.Mesh(s.g,hullM(r,0,1));h.renderOrder=2;m.add(h)}return m}
function unitMesh(id,tm){const s=SCULPT[id],r=nref(),root=new THREE.Group(),p={},tor=new THREE.Bone(),bs=s.bn.map(([n,c])=>{const b=new THREE.Bone();b.position.set(...c);(/^[lb][lr]$/.test(n)?root:tor).add(b);p[n]=b;return b});root.add(tor);
 const m=new THREE.SkinnedMesh(s.g,bodyMat(id+'_'+tm,1,r));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m);root.updateMatrixWorld(true);const sk=new THREE.Skeleton(bs);m.bind(sk);const h=new THREE.SkinnedMesh(s.g,hullM(r,1,1));h.frustumCulled=false;h.renderOrder=2;root.add(h);h.bind(sk,m.bindMatrix);p.tor=tor;root.userData={p,m,mat:m.material,sk};return root}
