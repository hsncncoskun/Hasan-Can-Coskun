// Kuzgun Atlası 3B motoru: yükseklik ızgarası, ağaçlar, yapılar ve kuşlar. Dünya: x doğu, z güney, y yukarı.
const BOYUT=916000; // iki veri dosyasının toplamı, ilerleme çubuğu için
const Motor=(cv,yerler)=>{
const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096)return null;
const X0=100,Y0=-60,GW=951,GH=676,ABART=.82,FOV=.72,TN=Math.tan(FOV/2);let H,AG,resim,kay={},hazir=false;
const yuk=(x,y)=>{const a=Math.max(0,Math.min(GW-1.001,(x-X0)/2)),b=Math.max(0,Math.min(GH-1.001,(y-Y0)/2)),i=a|0,j=b|0,u=a-i,v=b-j,k=j*GW+i;return(H[k]*(1-u)+H[k+1]*u)*(1-v)+(H[k+GW]*(1-u)+H[k+GW+1]*u)*v};
const SIS=`uniform vec3 uGoz;uniform vec3 uArka;uniform vec2 uSis;
float sayi(vec2 p){uvec2 q=uvec2(ivec2(p)+40000);uint h=q.x*374761393u+q.y*668265263u;h=(h^(h>>13))*1274126177u;return float((h^(h>>16))&65535u)/65535.;}
float gur(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sayi(i),sayi(i+vec2(1,0)),f.x),mix(sayi(i+vec2(0,1)),sayi(i+vec2(1,1)),f.x),f.y);}
vec3 sis(vec3 c,vec3 p){float d=distance(p,uGoz),k=min(min(p.x-100.,2000.-p.x),min(p.z+60.,1290.-p.z));float n=gur(p.xz*.02)*34.+gur(p.xz*.07)*14.;
 float s=max(smoothstep(uSis.x,uSis.y,d),1.-smoothstep(8.,95.,k+24.-n));return mix(c,uArka,s);}`;
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;precision highp sampler2D;\n'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 ['a','b','c','d'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const q=gl.getActiveUniform(p,i).name;u[q]=gl.getUniformLocation(p,q)}return{p,u}};
const tampon=(d,t=gl.ARRAY_BUFFER,k=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,k);return b};
const oz=(i,n,b,s,o,div=0)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,s*4,o*4);gl.vertexAttribDivisor(i,div)};

// Yapı parçaları: konum, normal, renk
const ucgen=(A,p,q,r,c)=>{const u=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],v=[r[0]-p[0],r[1]-p[1],r[2]-p[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);for(const w of[p,q,r])A.push(...w,...n,...c)};
const dort=(A,p,q,r,s,c)=>{ucgen(A,p,q,r,c);ucgen(A,p,r,s,c)};
const prizma=(A,x,y,z,r0,r1,h,n,c,cat,d=0)=>{const P=(k,r,q)=>{const a=(k/n)*Math.PI*2+d;return[x+Math.cos(a)*r,q,z+Math.sin(a)*r]};for(let k=0;k<n;k++){dort(A,P(k,r0,y),P(k,r1,y+h),P(k+1,r1,y+h),P(k+1,r0,y),c);if(cat)ucgen(A,P(k,r1*1.25,y+h),[x,y+h+cat[0],z],P(k+1,r1*1.25,y+h),cat[1]);else ucgen(A,P(k,r1,y+h),[x,y+h,z],P(k+1,r1,y+h),c)}};
const rast=t=>()=>{t=(t*16807)%2147483647;return t/2147483647};
const yapilar=()=>{const A=[],Q=Math.PI/4;
 yerler.forEach(([x,z,tur,onem],i)=>{const r=rast(i*97+13),s=[0,1.35,1,.75][onem],y=yuk(x,z)-.4,sicak=z>1000||x>1180&&z>880,tas=sicak?[.78,.62,.44]:z<330?[.72,.75,.79]:[.74,.7,.64],cati=sicak?[.66,.36,.24]:[.5,.4,.42],k=(a,b)=>yuk(x+a,z+b)-.4;
  if(tur==='kale'){const g=2.3*s;for(let q=0;q<4;q++){const a=q*Math.PI/2+Q,b=a+Math.PI/2,px=Math.cos(a)*g,pz=Math.sin(a)*g;prizma(A,x+px,y,z+pz,.62*s,.55*s,2.9*s,7,tas,[1.1*s,cati]);const mx=(px+Math.cos(b)*g)/2,mz=(pz+Math.sin(b)*g)/2,w=g*.71,e=.24*s,yt=y+1.8*s,yan=q%2?[e,w]:[w,e];
    const[c0,c1,c2,c3]=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([m,n])=>[x+mx+m*yan[q%2?0:0],z+mz+n*yan[1]]);const V=(p,h)=>[p[0],h,p[1]];for(const[m,n]of[[c0,c1],[c1,c2],[c2,c3],[c3,c0]])dort(A,V(m,y),V(m,yt),V(n,yt),V(n,y),tas);dort(A,V(c0,yt),V(c3,yt),V(c2,yt),V(c1,yt),tas)}
   prizma(A,x,y,z,1.05*s,.9*s,3.9*s,8,tas.map(v=>v*1.08),[1.7*s,cati]);prizma(A,x+1*s,y,z+.4*s,.5*s,.42*s,5*s,7,tas,[1.3*s,cati])}
  else if(tur==='sehir'){const n=onem===1?46:onem===2?28:16,R=(onem===1?5.4:onem===2?4:3);for(let q=0;q<n;q++){const a=q*2.4,u=Math.sqrt((q+1)/n)*R,px=Math.cos(a)*u,pz=Math.sin(a)*u,h=.5+r()*.7,yy=k(px,pz);if(yuk(x+px,z+pz)<.2)continue;const t=tas.map(v=>v*(.95+r()*.35)).map(v=>Math.min(1,v));prizma(A,x+px,yy,z+pz,.52,.5,h+.3,4,t,[.45,cati.map(v=>v*(.9+r()*.4))],r()*3)}prizma(A,x,y,z,1,.85,3*s,8,tas,[1.5*s,cati]);prizma(A,x-1.3,y,z+.8,.4,.35,3.6*s,6,tas,[1,cati])}
  else if(tur==='harabe'){for(let q=0;q<7;q++){const a=q*.95+i,u=1.1+r()*1.8,px=Math.cos(a)*u,pz=Math.sin(a)*u;prizma(A,x+px,k(px,pz),z+pz,.62,.42,1+r()*3.2*s,5,tas.map(v=>v*.62),null,r()*3)}}
  else if(tur==='yer'){for(let q=0;q<4;q++){const a=q*1.7+i,px=Math.cos(a)*1.3,pz=Math.sin(a)*1.3;prizma(A,x+px,k(px,pz),z+pz,.6,.58,.9,4,tas,[.6,cati],r())}}});
 const r=rast(5),buz=[.8,.9,.97];for(let q=0;q<38;q++){const x=325+q*3.1,h=yuk(x,200)+1.1,e=1.1,c=buz.map(v=>v*(.93+r()*.09)),y=-.5,a=x+3.12;const U=(m,n,o)=>[m,n,o];dort(A,U(x,y,200+e),U(x,h,200+e*.6),U(a,h,200+e*.6),U(a,y,200+e),c);dort(A,U(a,y,200-e),U(a,h,200-e*.6),U(x,h,200-e*.6),U(x,y,200-e),c);dort(A,U(x,h,200-e*.6),U(a,h,200-e*.6),U(a,h,200+e*.6),U(x,h,200+e*.6),[.95,.98,1]);dort(A,U(x,y,200-e),U(x,h,200-e*.6),U(x,h,200+e*.6),U(x,y,200+e),c);dort(A,U(a,y,200+e),U(a,h,200+e*.6),U(a,h,200-e*.6),U(a,y,200-e),c)}
 return new Float32Array(A)};
const agacM=()=>{const A=[];prizma(A,0,.25,0,.95,.5,1.1,6,[.27,.38,.21],[.1,[.27,.38,.21]]);prizma(A,0,1.2,0,.68,0,1.7,6,[.33,.45,.25],null,.4);return new Float32Array(A)};

let T,N,G={};
const kur=()=>{gl.enable(gl.DEPTH_TEST);
 T=prog(`in vec3 a;uniform mat4 uM;uniform vec2 uO;uniform sampler2D uH;out vec3 p;void main(){ivec2 q=min(ivec2(uO+a.xy),ivec2(${GW-1},${GH-1}));float h=texelFetch(uH,q,0).r;p=vec3(${X0}.+2.*float(q.x),h,${Y0}.+2.*float(q.y));gl_Position=uM*vec4(p.x,h-a.z,p.z,1);}`,
 `in vec3 p;uniform sampler2D uR;uniform float uZ;uniform float uU;out vec4 o;${SIS}
 void main(){vec3 c=texture(uR,(p.xz-vec2(${X0}.,${Y0}.))/vec2(1900.,1350.)).rgb;float d=distance(p,uGoz),y=1.-smoothstep(120.,620.,d),yy=1.-smoothstep(50.,220.,d);
  float su=1.-smoothstep(.02,.22,p.y);
  c*=1.+(1.-su)*((gur(p.xz*1.1+p.y)-.5)*.3*y+(gur(p.xz*3.7+p.y*2.)-.5)*.3*yy);
  float w=gur(p.xz*.55+vec2(uZ*.32,uZ*.2))-gur(p.xz*.62-vec2(uZ*.26,-uZ*.3));float w2=(gur(p.xz*.05+uZ*.05)+gur(p.zx*.083-uZ*.04))*.5;
  c+=su*(vec3(.5,.62,.66)*(smoothstep(.15,.9,w)*.16*y)+vec3(.05,.07,.075)*(w2-.5)*1.3);
  o=vec4(sis(c,p),1);}`);
 N=prog(`in vec3 a;in vec3 b;in vec3 c;in vec4 d;uniform mat4 uM;out vec3 p;out vec3 n;out vec3 r;void main(){p=d.xyz+a*d.w;n=b;r=c;gl_Position=uM*vec4(p,1);}`,
 `in vec3 p;in vec3 n;in vec3 r;uniform float uA;out vec4 o;${SIS}
 void main(){vec3 c=r;if(uA>.5){c*=.8+.5*sayi(floor(p.xz*.7));c=mix(c,vec3(.86,.9,.93),smoothstep(250.,150.,p.z)*.55*step(.1,n.y));}
  float l=max(dot(normalize(n),normalize(vec3(-.58,.7,-.5))),0.);o=vec4(sis(c*(vec3(.74,.74,.8)+l*vec3(.62,.58,.48)),p),1);}`);
 G.hT=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,G.hT);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,GW,GH,0,gl.RED,gl.FLOAT,H);for(const q of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.NEAREST);for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);
 G.rT=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,G.rT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,resim);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
 // 64 hücrelik parçalar, dört ayrıntı düzeyi, dikişleri kapatan etek
 G.lod=[1,2,4,8].map(s=>{const n=64/s,m=n+3,V=new Float32Array(m*m*3),I=new Uint32Array((m-1)**2*6);let q=0;for(let j=0;j<m;j++)for(let i=0;i<m;i++){const u=Math.max(0,Math.min(n,i-1)),v=Math.max(0,Math.min(n,j-1));V.set([u*s,v*s,i===0||j===0||i===m-1||j===m-1?5:0],(j*m+i)*3);if(i<m-1&&j<m-1){const k=j*m+i;I.set([k,k+m,k+1,k+1,k+m,k+m+1],q);q+=6}}
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);oz(0,3,tampon(V),3,0);tampon(I,gl.ELEMENT_ARRAY_BUFFER);return{vao,n:q}});
 const nesne=(b,ins,n)=>{const vao=gl.createVertexArray();gl.bindVertexArray(vao);oz(0,3,b,9,0);oz(1,3,b,9,3);oz(2,3,b,9,6);if(ins)oz(3,4,ins,4,0,1);return{vao,n}};
 const am=agacM(),ym=yapilar();G.agac=nesne(tampon(am),tampon(AG),am.length/9);G.yapi=nesne(tampon(ym),null,ym.length/9);G.kb=tampon(new Float32Array(16*6*9),gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);G.kus=nesne(G.kb,null,0);gl.bindVertexArray(null);hazir=true};

// Kuzgunlar: küçük bir sürü, bakılan yerin üstünde döner
const kuslar=(z,h,u)=>{const A=[],c=[.09,.08,.11],s=Math.max(.8,Math.min(3.2,u*.007));for(let i=0;i<9;i++){const R=u*(.1+.028*i),a=z*(.16+.013*i)*(i%2?1:-1)+i*2.1,cx=h[0]+Math.sin(i*3.1)*u*.2,cz=h[1]+Math.cos(i*4.3)*u*.16,x=cx+Math.cos(a)*R,q=cz+Math.sin(a)*R,y=yuk(x,q)+u*(.1+.012*(i%4)),t=a+(i%2?1:-1)*Math.PI/2,f=[Math.cos(t),Math.sin(t)],r=[-f[1],f[0]],k=Math.sin(z*7+i*1.7)*(Math.sin(z*.7+i)>.1?.75:.12);
  const P=(b,e,v)=>[x+(f[0]*b+r[0]*e)*s,y+v*s,q+(f[1]*b+r[1]*e)*s];ucgen(A,P(1.1,0,0),P(-.1,.22,.1),P(-.1,-.22,.1),c);ucgen(A,P(-.1,.22,.1),P(-1.3,0,0),P(-.1,-.22,.1),c);for(const e of[1,-1]){ucgen(A,P(.45,0,.08),P(.25,e*1.1,k*.7),P(-.4,0,.05),c);ucgen(A,P(.25,e*1.1,k*.7),P(-.35,e*2,k*1.3-.1),P(-.4,0,.05),c)}}return new Float32Array(A)};

// Kamera: hedef (x,z), uzaklık, yön (0 kuzeye bakar) ve yükseliş açısı
const K={x:400,z:640,u:1500,yon:0,egim:.95,kx:0,ky:0};let GG=1,YY=1,M=new Float32Array(16),goz=[0,0,0],ile,sag,ust,hy=0;
const hesapla=()=>{const ce=Math.cos(K.egim),se=Math.sin(K.egim),s=Math.sin(K.yon),c=Math.cos(K.yon);hy=H?yuk(K.x,K.z)*Math.min(1,300/K.u):0;goz=[K.x-s*ce*K.u,hy+se*K.u,K.z+c*ce*K.u];if(H)goz[1]=Math.max(goz[1],yuk(goz[0],goz[2])+7);
 ile=[K.x-goz[0],hy-goz[1],K.z-goz[2]];const l=Math.hypot(...ile);ile=ile.map(v=>v/l);sag=[c,0,s];ust=[sag[1]*ile[2]-sag[2]*ile[1],sag[2]*ile[0]-sag[0]*ile[2],sag[0]*ile[1]-sag[1]*ile[0]];
 const f=1/TN,a=f*YY/GG,n=Math.max(1.5,K.u*.02),F=K.u*7+900,A=(F+n)/(F-n),B=-2*F*n/(F-n),d=v=>-(v[0]*goz[0]+v[1]*goz[1]+v[2]*goz[2]),ds=d(sag),du=d(ust),di=d(ile);
 for(let i=0;i<4;i++){const S=i<3?sag[i]:ds,U=i<3?ust[i]:du,I=i<3?ile[i]:di;M[i*4]=a*S+K.kx*I;M[i*4+1]=f*U+K.ky*I;M[i*4+2]=A*I+(i===3?B:0);M[i*4+3]=I}};
const izdus=(x,y,z)=>{const w=M[3]*x+M[7]*y+M[11]*z+M[15];if(w<1)return null;return[((M[0]*x+M[4]*y+M[8]*z+M[12])/w+1)*GG/2,(1-(M[1]*x+M[5]*y+M[9]*z+M[13])/w)*YY/2,YY/2/TN/w,w]};
const zemin=(px,py)=>{const nx=(px/GG*2-1-K.kx)*TN*GG/YY,ny=(1-py/YY*2-K.ky)*TN,d=[0,1,2].map(i=>ile[i]+sag[i]*nx+ust[i]*ny);let t=d[1]<-1e-4?(hy-goz[1])/d[1]:1e9;t=Math.min(t,K.u*3.2);return[goz[0]+d[0]*t,goz[2]+d[2]*t]};
const sisAr=()=>[K.u*1.45+60,K.u*3.1+260];
const ciz=(z,s)=>{if(!hazir||gl.isContextLost())return;gl.viewport(0,0,cv.width,cv.height);const ar=[.09,.075,.1];gl.clearColor(...ar,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const ort=p=>{gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uM,false,M);gl.uniform3fv(p.u.uGoz,goz);gl.uniform3fv(p.u.uArka,ar);gl.uniform2fv(p.u.uSis,sisAr())};
 ort(T);gl.uniform1i(T.u.uH,0);gl.uniform1i(T.u.uR,1);gl.uniform1f(T.u.uZ,z);
 const f=1/TN,fa=f*YY/GG;let son=-1;for(let j=0;j<GH-1;j+=64)for(let i=0;i<GW-1;i+=64){const x=X0+2*(i+32),y=Y0+2*(j+32),w=M[3]*x+M[11]*y+M[15],r=100;if(w<-r||w>sisAr()[1]+r)continue;if(Math.abs(M[0]*x+M[8]*y+M[12])>w+r*(fa+1+Math.abs(K.kx))||Math.abs(M[1]*x+M[9]*y+M[13])>w+r*(f+1+Math.abs(K.ky)))continue;
  const d=Math.max(0,Math.hypot(x-goz[0],goz[1],y-goz[2])-90),q=d<520?0:d<1300?1:d<2400?2:3;if(q!==son){son=q;gl.bindVertexArray(G.lod[q].vao)}gl.uniform2f(T.u.uO,i,j);gl.drawElements(gl.TRIANGLES,G.lod[q].n,gl.UNSIGNED_INT,0)}
 ort(N);gl.vertexAttrib4f(3,0,0,0,1);gl.uniform1f(N.u.uA,0);gl.bindVertexArray(G.yapi.vao);gl.drawArrays(gl.TRIANGLES,0,G.yapi.n);
 if(s.kus&&K.u<900){const a=kuslar(z,[K.x,K.z],K.u);gl.bindBuffer(gl.ARRAY_BUFFER,G.kb);gl.bufferSubData(gl.ARRAY_BUFFER,0,a);gl.bindVertexArray(G.kus.vao);gl.drawArrays(gl.TRIANGLES,0,a.length/9)}
 if(s.agac&&K.u<1900){gl.uniform1f(N.u.uA,1);gl.bindVertexArray(G.agac.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,G.agac.n,AG.length/4)}gl.bindVertexArray(null)};
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();hazir=false});cv.addEventListener('webglcontextrestored',()=>{if(H)kur()});
const yukle=async ilerle=>{const say={a:0,b:0};const al=async(u,k,top)=>{const r=await fetch(u);if(!r.ok)throw Error(u);const o=r.body.getReader(),P=[];for(;;){const{done,value}=await o.read();if(done)break;P.push(value);say[k]+=value.length;ilerle(Math.min(.98,(say.a+say.b)/top))}return new Blob(P)};
 const[r,b]=await Promise.all([al('arazi.webp','a',BOYUT),al('yukseklik.bin','b',BOYUT)]);
 const im=new Image;im.src=URL.createObjectURL(r);await im.decode();resim=im;
 const d=await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),f=new Int16Array(d,0,GW*GH);H=new Float32Array(GW*GH);for(let j=0;j<GH;j++){let v=0;for(let i=0;i<GW;i++){v+=f[j*GW+i];H[j*GW+i]=v/50*ABART}}
 const t=new Uint16Array(d,GW*GH*2),n=t.length/3;AG=new Float32Array(n*4);for(let i=0;i<n;i++){const x=t[i*3]/30+X0,z=t[i*3+1]/30+Y0;AG.set([x,yuk(x,z)-.2,z,t[i*3+2]/1000*1.05],i*4)}kur()};
return{K,yukle,ciz,hesapla,izdus,zemin,yuk,sisAr,boyut:(g,y,o)=>{GG=g;YY=y;cv.width=g*o;cv.height=y*o},hazirMi:()=>hazir}};
