// Character animation: authored pose functions on a real skeleton, damped so every move flows into the next.
const BN=['b','c','h','al','ar','fl','fr','ll','lr','sl','sr','wl','wr','t','t2','j','bl','br','kll','klr','kbl','kbr'],BI={};BN.forEach((n,i)=>BI[n]=i*3);
const RT=BN.length*3,[rX,rY,rZ,rA,rB,rC,rS]=[0,1,2,3,4,5,6].map(i=>RT+i),NP=RT+7;
const OP=new Float32Array(NP);let O=OP;const A_=(n,x=0,y=0,z=0)=>{const i=BI[n];O[i]+=x;O[i+1]+=y;O[i+2]+=z};
const sn=Math.sin,cs=Math.cos,ab=Math.abs,sm=t=>{t=t<0?0:t>1?1:t;return t*t*(3-2*t)};
const EZ={s:sm,i:t=>t*t*t,o:t=>1-(1-t)**3,b:t=>{const c=1.9;return 1+(c+1)*(t-1)**3+c*(t-1)**2},l:t=>t};
// keyframes: [time,value,ease into it]
const K=(t,...k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const a=k[i-1],b=k[i];return a[1]+(b[1]-a[1])*EZ[b[2]||'s']((t-a[0])/(b[0]-a[0]))}return k[k.length-1][1]};
const STY={clank:'march',quill:'sneak',tater:'stomp',buzz:'fly',boomhen:'waddle',frosty:'waddle',mole:'scurry',patch:'march',moozle:'gallop',zapcap:'bounce',ember:'fly',golem:'stomp',chomp:'march',gizmo:'march',merlynx:'march'};
const RATE={march:1,sneak:1.05,stomp:.62,waddle:1.15,scurry:1.35,gallop:1.1,bounce:1.1,fly:1};
function rest(id){ // relaxed arms and personality
 if(id=='clank'){A_('ar',-.25,0,.06);A_('fr',-.35);A_('fl',-.2);A_('al',-.1,.1,0)}
 else if(id=='golem'){A_('al',0,0,-.1);A_('ar',0,0,.1);A_('fl',-.3);A_('fr',-.3);A_('c',.1)}
 else if(id=='mole'){A_('fl',-.25);A_('fr',-.25)}
 else if(id=='tater'){A_('al',0,0,-.1);A_('ar',0,0,.1);A_('fl',-.4);A_('fr',-.4)}
 else if(id=='ember'){A_('al',-.2);A_('ar',-.2)}}
function idle(id,t,ph){const q=t*(id=='golem'||id=='tater'?1.7:2.5)+ph,s=sn(q),l=sn(t*.9+ph*2),lk=sn(t*.55+ph*3);A_('c',.035*s,lk*.07,.025*l);O[rY]+=.012*s;A_('b',0,0,-.02*l);A_('h',-.04*s+.03,lk*.42*(ab(lk)>.35?1:.2),.07*l);A_('al',.05*s,0,-.05-.045*s);A_('ar',.05*s,0,.05+.045*s);A_('fl',-.08-.06*s);A_('fr',-.08-.06*s);
 if(STY[id]=='fly')hover(t,ph,0);if(id=='moozle'){A_('h',K((t+ph)%5,[0,0],[3.6,0],[3.9,.45],[4.2,.35],[4.5,.5],[4.9,0]));const st=(t*.8+ph)%4;if(st<.8)A_('lr',-K(st,[0,0],[.25,.7],[.5,-.3],[.8,0]),0,0)}
 if(id=='zapcap')A_('h',0,sn(t*1.3+ph)*.1,sn(t*2.5+ph)*.05);if(id=='boomhen'){const pk=(t*.7+ph)%3;if(pk<.6)A_('h',sn(pk/.6*9.4)*.35)}}
function hover(t,ph,mv){const f=sn(t*(mv==2?30:26)+ph);A_('wl',0,0,-f*.75);A_('wr',0,0,f*.75);O[rY]+=.95+sn(t*3.2+ph)*.1}
function walk(id,p,t,ph){const st=STY[id],s=sn(p),c=cs(p),s2=sn(p-.55);
 if(st=='fly'){hover(t,ph,1);A_('b',.3,0,sn(t*4+ph)*.06);A_('c',.1);A_('h',-.3);A_('ll',.5);A_('lr',.45);A_('al',.3);A_('ar',.3);return}
 if(st=='gallop'){const f=sn(p),b=sn(p+2.5);A_('ll',-f*.85);A_('lr',-sn(p-.5)*.85);A_('bl',-b*.85);A_('br',-sn(p+2)*.85);for(const[k,q]of[['kll',0],['klr',-.5],['kbl',2.5],['kbr',2]])A_(k,Math.max(0,cs(p+q))*1.1);O[rY]+=ab(sn(p*.5+.4))*.2;A_('b',sn(p+.8)*.16);A_('h',-sn(p+.4)*.22+.1);return}
 const big=st=='stomp',wd=st=='waddle',A=big?.62:wd?.6:st=='sneak'?.95:.85;
 A_('ll',-s*A,0,0);A_('lr',s*A,0,0);A_('sl',Math.max(0,-sn(p-1.1))*(big?.7:1)+.08);A_('sr',Math.max(0,sn(p-1.1))*(big?.7:1)+.08);
 O[rY]+=ab(c)*(big?.07:.1)*(st=='bounce'?1.8:1);O[rC]+=s*(wd?.17:big?.1:.035);O[rX]+=s*(big?.05:.02);
 A_('b',0,-s*.16,0);A_('c',big?.2:st=='sneak'?.34:.15,s*.3,-s*(wd?.1:.04));A_('h',(st=='sneak'?-.26:-.1)+.06*sn(p*2+.6),-s*.12,-s*(wd?.08:.03));
 const ar=big?.55:.8;if(id=='clank'){A_('al',s*.25-.35,.3,0);A_('fl',-.5);A_('ar',-s2*.6-.2);A_('fr',-.55-.25*s2)}
 else if(id=='quill'){A_('al',-.5+s*.15);A_('fl',-.35);A_('ar',-s2*ar);A_('fr',-.7-.3*s2)}
 else if(id=='mole'){A_('al',-.7+sn(t*22)*.1);A_('ar',-.7-sn(t*22)*.1);A_('fl',-.2);A_('fr',-.2)}
 else{A_('al',s2*ar,0,-.1);A_('ar',-s2*ar,0,.1);A_('fl',-.55+.35*s2);A_('fr',-.55-.35*s2)}
 if(wd){A_('wl',0,0,-.5-.3*ab(s));A_('wr',0,0,.5+.3*ab(s));if(id=='frosty')A_('al',0,0,-.55)}}
const sneer=q=>K(q,[0,0],[.1,1],[1,0]);
function attack(id,q,alt){ // q 0..1, contact at .45
 const W=(a,b,c)=>K(q,[0,0],[.28,a,'o'],[.45,b,'i'],[.62,c??b*.8,'o'],[1,0]);
 switch(id){
 case'clank':if(alt){A_('b',0,W(.5,-.6));A_('c',W(-.12,.28),W(.75,-.8),0);A_('ar',W(-1.5,-1.3,-.6),W(.3,-.9),W(1.5,-.3));A_('fr',W(-1.2,-.1));A_('al',W(.3,.5),0,W(-.5,-.3))}else{A_('b',W(-.1,.22),W(.25,-.3));A_('c',W(-.35,.55),W(.35,-.4));A_('ar',W(-3,-.55,-.2),0,W(.35,-.1));A_('fr',W(-.9,-.05));A_('al',W(-.6,.5),0,W(-.3,-.5))}A_('h',W(.1,-.3),W(-.3,.3));A_('ll',W(.3,-.75));A_('sl',W(.1,.5));A_('lr',W(-.1,.5));O[rZ]+=W(-.14,.42,.3);O[rY]+=W(.04,-.05,-.04);break;
 case'quill':{const d=K(q,[0,0],[.16,1,'o'],[.43,1],[.47,0,'i'],[1,0]),h=K(q,[0,0],[.14,1,'o'],[.72,1],[1,0]);A_('b',0,-.55*h);A_('c',-.06*h,-.5*h-.1*d);A_('h',0,.95*h,-.14*h);A_('al',-1.4*h,-.1*h,-.25*h);A_('fl',.55*h);A_('ar',-1.35*h-.1*d,.9*h-.5*d,.5*h);A_('fr',-1.9*d-.3*h);const k=K(q,[.45,0],[.5,1,'o'],[.85,0]);A_('c',-.2*k);A_('al',-.35*k);O[rZ]-=.14*k;A_('ll',-.3*h);A_('lr',.35*h);break}
 case'tater':A_('b',W(-.25,.3));A_('c',W(-.3,.45));A_('al',W(-2.9,-.9,-.7),0,W(-.25,.2));A_('ar',W(-2.9,-.9,-.7),0,W(.25,-.2));A_('fl',W(-.7,-.1));A_('fr',W(-.7,-.1));O[rY]+=W(.34,-.1,-.08);O[rZ]+=W(-.1,.34,.28);A_('ll',W(.2,-.4));A_('lr',W(.2,.3));A_('sl',W(.6,.3));A_('sr',W(.6,.3));O[rS]+=K(q,[.43,0],[.48,.16],[.7,0]);break;
 case'golem':if(alt){A_('b',0,W(.6,-.7));A_('c',W(-.1,.4),W(.6,-.7));A_('ar',W(.9,-1.7,-1.3),W(0,-.2),W(.3,-.1));A_('fr',W(-1.5,-.05));A_('al',W(-.5,.5));A_('fl',-.5*sneer(q));O[rZ]+=W(-.2,.5,.4)}else{A_('b',W(-.2,.4));A_('c',W(-.35,.55));A_('al',W(-3,-.8,-.6));A_('ar',W(-3,-.8,-.6));A_('fl',W(-.5,-.05));A_('fr',W(-.5,-.05));O[rY]+=W(.22,-.14,-.1);O[rZ]+=W(-.15,.35,.3)}A_('h',W(-.2,-.35));A_('ll',W(.1,-.35));A_('lr',W(.1,.35));break;
 case'mole':{const r=sn(q*50)*.09,a=alt?1:-1;A_('b',.1+r*.4,a*W(.4,-.5));A_('c',W(-.05,.4)+r,a*W(.5,-.6));A_(alt?'ar':'al',W(.35,-1.5,-1.35)+r);A_(alt?'fr':'fl',W(-1.2,.05)+r);A_(alt?'al':'ar',W(-.9,-.3)+r);A_('h',W(0,-.3)+r);O[rZ]+=W(-.12,.4,.34);O[rX]+=r*.25;A_('ll',-.3);A_('lr',.4);break}
 case'patch':A_('b',0,W(.3,-.3));A_('c',W(-.3,.35),W(.4,-.4));A_('ar',W(-2.8,-1,-.7),0,W(.3,-.1));A_('fr',W(-.9,-.1));A_('al',W(.3,-.5),0,W(-.5,-.3));A_('h',W(-.1,-.1),0,W(.15,-.15));O[rY]+=W(.12,0);O[rZ]+=W(-.08,.2);break;
 case'frosty':A_('b',0,W(.3,-.25));A_('c',W(-.25,.22),W(.35,-.35));A_('ar',W(-2.2,-1.25,-1.1),0,W(.5,0));A_('al',W(-.3,.6),0,W(-.8,-1.1));A_('h',W(-.25,.05));O[rY]+=W(.1,-.02);O[rZ]+=W(-.1,.16);break;
 case'zapcap':{const r=sn(q*70)*.05*K(q,[.1,0],[.4,1],[.6,0]);A_('b',W(.25,-.15));A_('c',W(.25,-.2)+r);A_('al',W(-.4,-2.6,-2.2),0,W(-.2,-.7));A_('ar',W(-.4,-2.6,-2.2),0,W(.2,.7));A_('fl',W(-1.4,-.2));A_('fr',W(-1.4,-.2));A_('h',W(.3,-.25)+r,r);O[rY]+=W(-.12,.26,.1);A_('ll',W(-.4,.2));A_('lr',W(-.4,-.2));A_('sl',W(.8,.2));A_('sr',W(.8,.2));break}
 case'gizmo':{const k=K(q,[.4,0],[.46,1,'o'],[.8,0]);A_('b',W(.06,-.12),0,0);A_('c',W(.18,-.3));A_('h',W(-.1,.05));A_('al',W(.25,-.5),0,W(-.3,-.5));A_('ar',W(.25,-.5),0,W(.3,.5));A_('fl',W(-.6,-.2));A_('fr',W(-.6,-.2));A_('sl',W(.5,.1));A_('sr',W(.5,.1));O[rZ]-=.16*k;O[rY]+=W(-.1,.05);O[rS]+=.08*k;break}
 case'merlynx':A_('b',0,W(.35,-.3));A_('c',W(-.25,.2),W(.35,-.4));A_('ar',W(-2.7,-1.3,-1.2),0,W(.45,0));A_('fr',W(-.6,-.1));A_('al',W(-.8,-.2),0,W(-1,-.5));A_('h',W(-.2,.1),W(-.25,.3));A_('t',0,W(.6,-.6));O[rY]+=W(.16,.02);O[rS]+=K(q,[.42,0],[.48,.1],[.7,0]);break;
 case'chomp':A_('b',W(-.15,.3));A_('c',W(-.35,.45));A_('h',W(-.75,.35,.1),0,W(.15,-.15));A_('al',W(-.5,-1.2),0,W(-.7,-.1));A_('ar',W(-.5,-1.2),0,W(.7,.1));A_('ll',W(.25,-.7));A_('lr',W(-.2,.5));A_('sl',W(.3,.4));A_('t',W(.4,-.3));O[rY]+=W(.16,.04);O[rZ]+=W(-.25,.5,.3);break;
 case'ember':A_('b',W(-.35,.3));A_('c',W(-.35,.3));A_('h',W(-.55,.45,.35)+(q>.42&&q<.7?sn(q*90)*.05:0));A_('al',W(.6,-.9));A_('ar',W(.6,-.9));A_('ll',W(.2,-.5));A_('lr',W(.2,-.5));A_('t',W(.4,-.4));O[rZ]+=W(-.3,.2,0);break;
 case'buzz':A_('b',W(.45,-1.25,-.9));A_('h',W(-.3,.8,.5));O[rZ]+=W(-.35,.75,.3);O[rY]+=W(.25,-.1,0);break;
 case'moozle':A_('h',W(.75,-.55,-.3));A_('b',W(.1,-.14));O[rZ]+=W(-.3,.55,.35);O[rY]+=W(-.03,.12);A_('ll',W(.3,-.8));A_('lr',W(.35,-.7));A_('kll',W(.2,.8));A_('klr',W(.2,.8));A_('bl',W(-.25,.35));A_('br',W(-.25,.35));break;
 default:A_('h',W(-.5,.7));A_('b',W(-.1,.3))}}
function flail(id,t,ph){const a=sn(t*21+ph),b=cs(t*21+ph);A_('al',b*.5,0,-1.9+a*.55);A_('ar',-b*.5,0,1.9+a*.55);A_('fl',-.5+a*.4);A_('fr',-.5-a*.4);A_('ll',a*.9);A_('lr',-a*.9);A_('sl',.6+b*.5);A_('sr',.6-b*.5);A_('bl',-a*.8);A_('br',a*.8);A_('c',-.28);A_('h',-.25,a*.15);A_('wl',0,0,-1+a*.8);A_('wr',0,0,1-a*.8);if(STY[id]=='fly'){A_('wl',0,0,-sn(t*34)*.9);A_('wr',0,0,sn(t*34)*.9)}A_('t',-.5);A_('t2',-.4)}
function brace(k){A_('ll',-.75*k);A_('lr',-.75*k);A_('sl',.9*k);A_('sr',.9*k);A_('c',.35*k);A_('al',0,0,-1*k);A_('ar',0,0,1*k)}
function landP(q,heavy){const k=K(q,[0,1],[.16,1.15,'o'],[.5,.5],[.72,-.14],[1,0]);A_('b',.2*k);A_('c',.55*k);A_('h',-.35*k);A_('ll',-.95*k);A_('lr',-.95*k);A_('bl',.5*k);A_('br',.5*k);A_('sl',1.35*k);A_('sr',1.35*k);A_('al',.35*k,0,-.9*k);A_('ar',heavy?-1*k:.35*k,0,.9*k);A_('fl',-.4*k);A_('fr',-.4*k);O[rY]-=.2*k;O[rS]+=.1*k;A_('wl',0,0,-.9*k);A_('wr',0,0,.9*k)}
function flinch(k,dir){A_('c',-.5*k,dir*.35*k);A_('h',-.4*k,dir*.3*k,dir*.2*k);A_('al',-.5*k,0,-.6*k);A_('ar',-.5*k,0,.6*k);A_('fl',-.7*k);A_('fr',-.7*k);O[rZ]-=.14*k}
function dieP(q,t,ph){const f=K(q,[0,0],[.34,-1.35,'i'],[.46,-1.12,'o'],[.56,-1.5,'i'],[1,-1.5]);O[rA]+=f;O[rY]+=K(q,[0,0],[.16,.75,'o'],[.34,.22,'i'],[.44,.4,'o'],[.56,.22,'i'],[1,.22]);O[rZ]-=K(q,[0,0],[.5,1.1,'o']);O[rB]+=K(q,[0,0],[.34,ph%2>1?.7:-.7]);const w=sn(t*26)*K(q,[0,1],[.6,.15],[.8,0]);A_('al',-.3,0,-1.7+w*.4);A_('ar',-.3,0,1.7+w*.4);A_('ll',-.9+w*.5,0,-.15);A_('lr',-.7-w*.5,0,.15);A_('sl',.5);A_('sr',.8);A_('bl',-.8);A_('br',-.6);A_('h',.4+w*.2);A_('wl',0,0,-1);A_('wr',0,0,1)}
// each fighter strikes their own pose on touchdown and celebrates their own way
function landS(id,q){const k=K(q,[0,1],[.3,1],[.75,.35],[1,0]);switch(id){
case'clank':A_('ar',-1.1*k,0,-.2*k);A_('fr',-.3*k);A_('al',-.9*k,.5*k,0);A_('lr',-.5*k);A_('sr',.9*k);break;
case'quill':A_('ar',.9*k,0,.5*k);A_('al',-1.2*k,0,-.2*k);A_('ll',-.6*k);break;
case'tater':case'golem':A_('al',-.7*k,0,.35*k);A_('ar',-.7*k,0,-.35*k);A_('c',.25*k);O[rS]+=.07*k;break;
case'mole':A_('al',-1.5*k);A_('ar',-1.5*k);A_('c',.3*k);break;
case'moozle':A_('h',.5*k);A_('b',.15*k);break;
case'zapcap':A_('al',0,0,-.9*k);A_('ar',0,0,.9*k);A_('h',.25*k);O[rS]+=.1*k;break;
case'chomp':A_('h',-.6*k);A_('al',-.5*k,0,-.6*k);A_('ar',-.5*k,0,.6*k);break;
case'gizmo':A_('ar',-1.6*k,0,-.15*k);A_('al',.5*k,0,-.3*k);A_('sr',.5*k);break;
case'merlynx':A_('ar',-2.3*k,0,.25*k);A_('al',-.3*k,0,-.9*k);A_('h',-.25*k);break;
case'patch':A_('al',-.4*k,0,-.9*k);A_('ar',-.4*k,0,.9*k);A_('h',-.3*k)}}
function party(id,t,ph){const p=t*5.6+ph,s=sn(p),c=cs(p),j=ab(sn(p*.5)),q=((t*.9+ph)%3)/3;switch(id){
case'clank':{const u=K(q,[0,0],[.12,1,'o'],[.5,1],[.6,0],[1,0]);A_('ar',-.3-2.6*u,0,.2);A_('fr',-.4+.3*u);A_('al',-.5,.3,-.15);A_('fl',-.7);A_('c',-.18*u,s*.12);A_('h',-.2*u);O[rY]+=u*ab(s)*.16;A_('ll',-.15*ab(c));A_('lr',-.15*ab(s));return 1}
case'quill':{const u=K(q,[0,0],[.2,1],[.45,1],[.5,.2,'i'],[1,0]);A_('al',-1.5-1*u,0,-.2);A_('ar',-1.4*u,0,.3);A_('fr',-1.8*u);A_('c',-.3*u,s*.1);O[rY]+=ab(s)*.14*(1-u);A_('ll',s*.3*(1-u));A_('lr',-s*.3*(1-u));return 1}
case'tater':{A_('al',-1.2+s*.5,0,-1);A_('fl',-1.7);A_('ar',-1.2-s*.5,0,1);A_('fr',-1.7);O[rC]+=s*.16;O[rX]+=s*.1;O[rY]+=ab(c)*.16;A_('ll',-Math.max(0,s)*.5);A_('lr',-Math.max(0,-s)*.5);O[rS]+=ab(s)*.06;return 1}
case'golem':{const b=Math.max(0,s),b2=Math.max(0,-s);A_('al',-1.1*b-.2,0,.7*b-.3);A_('fl',-1.5*b-.3);A_('ar',-1.1*b2-.2,0,-.7*b2+.3);A_('fr',-1.5*b2-.3);A_('c',-.2,s*.15);A_('h',-.3);O[rY]+=.04*ab(s);return 1}
case'mole':{A_('al',-2.4+s*.25,0,-.35);A_('ar',-2.4-s*.25,0,.35);A_('c',-.1,s*.35);O[rY]+=ab(s)*.2;A_('sl',ab(c)*.5);A_('sr',ab(c)*.5);return 1}
case'zapcap':{O[rY]+=ab(s)*.55;O[rS]+=(ab(s)<.25?.16:-.07);A_('h',0,0,c*.3);A_('al',0,0,-1.2-ab(s));A_('ar',0,0,1.2+ab(s));return 1}
case'ember':{hover(t,ph,0);const u=K(q,[0,0],[.15,1],[.5,1],[.6,0],[1,0]);A_('h',-.75*u);A_('c',-.35*u,s*.12);A_('al',-.3,0,-1*u);A_('ar',-.3,0,1*u);O[rY]+=ab(s)*.25;A_('t',0,s*.5);return 1}
case'gizmo':{const z=Math.round(s*1.5)/1.5,w=Math.round(c*1.5)/1.5;A_('al',-1.5,0,-.2+z*.5);A_('fl',-1.5*(z>0?1:0));A_('ar',-1.5,0,.2+w*.5);A_('fr',-1.5*(w>0?1:0));A_('c',0,z*.35);A_('h',0,-w*.5);O[rX]+=z*.08;A_('ll',-.3*(w>0?1:0));A_('lr',-.3*(w<0?1:0));return 1}
case'merlynx':{A_('ar',-2.4,s*.5,.35+c*.4);A_('fr',-.3);A_('al',-1+c*.4,0,-.9);A_('c',-.1,s*.3);A_('h',-.15,-s*.25,c*.12);O[rY]+=ab(s)*.14;A_('t',0,s*.7);return 1}
case'chomp':{const u=ab(sn(p*1.3));A_('h',-.55*u+.15);A_('al',-1.2,0,.5*u-.5);A_('fl',-.6);A_('ar',-1.2,0,.5-.5*u);A_('fr',-.6);O[rC]+=s*.14;O[rY]+=j*.22;A_('t',0,c*.8);return 1}
case'frosty':{O[rC]+=s*.28;O[rX]+=s*.14;A_('al',0,0,-1.3-.5*c);A_('ar',-.6,0,.9+.5*c);A_('h',0,s*.3,-s*.25);O[rY]+=ab(c)*.14;A_('ll',-.3*Math.max(0,s));A_('lr',-.3*Math.max(0,-s));return 1}
case'boomhen':{A_('wl',0,0,-1+sn(t*26)*.7);A_('wr',0,0,1-sn(t*26)*.7);A_('h',-.1+.45*Math.max(0,sn(p*1.5)),s*.3);O[rY]+=ab(s)*.5;O[rC]+=c*.12;A_('ll',ab(s)*.5);A_('lr',ab(s)*.4);return 1}
case'patch':{A_('ar',-2.7,0,.3+s*.45);A_('al',-2.7,0,-.3+s*.45);O[rC]+=s*.13;O[rY]+=ab(c)*.18;A_('h',-.1,0,-s*.2);A_('ll',s*.3);A_('lr',-s*.3);return 1}}return 0}
function cheer(id,t,ph){if(party(id,t,ph))return;const k=(ph*7|0)%3,p=t*6.4+ph,j=Math.max(0,sn(p)),d=Math.max(0,-sn(p));if(STY[id]=='gallop'){O[rA]-=.0;A_('b',-.5*j);A_('ll',-1*j);A_('lr',-.8*j);A_('kll',1.2*j);A_('klr',1.1*j);A_('h',-.3*j+.1,sn(p*.5)*.3);O[rY]+=.16*j;return}
 if(STY[id]=='fly')hover(t,ph,0);O[rY]+=j*.42-d*.09;A_('ll',-.7*d+.35*j);A_('lr',-.7*d-.25*j);A_('sl',1.1*d+.7*j);A_('sr',1.1*d+.5*j);A_('c',.25*d-.18*j);
 if(k==0){A_('ar',-2.9*j-.9*d,0,.25);A_('fr',-.3-1.1*d);A_('al',-2.9*j-.9*d,0,-.25);A_('fl',-.3-1.1*d);A_('h',-.25*j)}else if(k==1){const s=sn(p*.5);A_('ar',-2.5-(s>0?.4:-.2),0,.3);A_('fr',s>0?-.1:-1.2);A_('al',-.5,0,-.7);A_('fl',-1.3);A_('b',0,s*.35,s*.1);A_('c',0,s*.3);A_('h',0,-s*.3,s*.15)}else{const s=sn(p);A_('al',-1.3+s*.5,0,-.9);A_('ar',-1.3-s*.5,0,.9);A_('fl',-1.2-s*.6);A_('fr',-1.2+s*.6);A_('b',0,s*.3,cs(p)*.12);A_('c',0,-s*.35);O[rB]+=Math.floor(p/25)%2?0:0}
 A_('wl',0,0,-.9+sn(t*20)*.6);A_('wr',0,0,.9-sn(t*20)*.6);A_('t',0,sn(p)*.5)}
function sitP(pull,t,ph){A_('ll',-1.25);A_('lr',-1.25);A_('sl',.9);A_('sr',.9);A_('bl',-.9);A_('br',-.9);O[rY]-=.05;const tr=pull>.5?sn(t*60)*.03*pull:0;A_('c',.12+.3*pull+tr);A_('h',-.1-.25*pull+tr,pull?0:sn(t*1.3+ph)*.4);A_('al',.2+.9*pull,0,-.35-.3*pull);A_('ar',.2+.9*pull,0,.35+.3*pull);A_('fl',-.4);A_('fr',-.4);if(pull<.02)A_('c',0,0,sn(t*3)*.05)}
/* applies a pose: r = {mesh, id, v, jx, jz, ...}; k = how quickly it follows */
function rig(mesh){return{m:mesh,p:mesh.userData.p,id:mesh.userData.id,v:new Float32Array(NP),t:new Float32Array(NP),jx:0,jz:0,jvx:0,jvz:0,pa:0,pz:0,bl:Math.random()*4,tail:STY[mesh.userData.id]}}
const begin=r=>{O=r.t;O.fill(0);rest(r.id)};
function commit(r,d,k,sc,T_){const v=r.v,t=r.t,a=k>90?1:1-Math.exp(-k*d);for(let i=0;i<NP;i++)v[i]+=(t[i]-v[i])*a;const p=r.p;
 for(const n in p){const i=BI[n];if(i!=null&&n!='j')p[n].rotation.set(v[i],v[i+1],v[i+2])}
 // plumes, tails, antennae and scarves follow through on a spring
 const la=v[BI.c]+v[BI.h]+v[BI.b]+v[rA]-v[rY]*1.6,lz=v[BI.c+2]+v[BI.h+2]+v[rC]+v[BI.c+1]*.5+v[BI.h+1]*.5+v[rX]*2;let n=Math.max(1,Math.ceil(d/.012)),h=d/n;const ix=(la-r.pa)*9,iz=(lz-r.pz)*9;r.pa=la;r.pz=lz;r.jvx-=ix;r.jvz-=iz;while(n--){r.jvx+=(-150*r.jx-7*r.jvx)*h;r.jvz+=(-150*r.jz-7*r.jvz)*h;r.jx+=r.jvx*h;r.jz+=r.jvz*h}const c=x=>x>.9?.9:x<-.9?-.9:x;r.jx=c(r.jx);r.jz=c(r.jz);
 if(p.j)p.j.rotation.set(r.jx,0,r.jz);if(p.t){p.t.rotation.y+=sn(T_*2.6)*.28-r.jz*.6;p.t.rotation.x+=r.jx*.5;p.t2.rotation.y=sn(T_*2.6-.9)*.42-r.jz;p.t2.rotation.x+=r.jx*.7-.15}
 const sq=v[rS];r.bl-=d;const L=r.m.userData.lids,sh=r.shut||r.bl<.12;if(r.bl<0)r.bl=1.2+Math.random()*3.6;for(const e of L)e.visible=sh;
 return[sc*(1+sq*.5),sc*(1-sq)]}
