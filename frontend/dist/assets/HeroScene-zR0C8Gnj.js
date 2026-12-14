import{c as e,d as t,m as n,t as r}from"./index-C02-alOe.js";import{a as i,d as a,i as o,n as s,r as c,s as l,t as u}from"./react-three-fiber.esm-EA7vugkv.js";var d=n(t(),1),f=e();function p({size:e=512,worldSize:t=6,max:n=16e3}){let r=document.createElement(`canvas`);r.width=r.height=e;let i=r.getContext(`2d`,{willReadFrequently:!0}),a=(t,n)=>(i.clearRect(0,0,e,e),i.textAlign=`center`,i.textBaseline=`middle`,i.font=n,i.fillStyle=`#fff`,i.fillText(t,e/2,e/2+e*.04),i.getImageData(0,0,e,e).data),o=a(`🦅`,`${e*.82}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`);(e=>{let t=0;for(let n=3;n<e.length;n+=16)e[n]>128&&t++;return t})(o)<400&&(o=a(`EN`,`800 ${e*.5}px "Sora", sans-serif`));let s=[];for(let t=0;t<e;t+=2)for(let n=0;n<e;n+=2){let r=(t*e+n)*4;if(o[r+3]>128){let e=(o[r]*.299+o[r+1]*.587+o[r+2]*.114)/255;s.push([n,t,e])}}for(let e=s.length-1;e>0;e--){let t=Math.floor(Math.random()*(e+1));[s[e],s[t]]=[s[t],s[e]]}let c=s.slice(0,n),l=c.length,u=new Float32Array(l*3),d=new Float32Array(l*3),f=new Float32Array(l),p=new Float32Array(l);for(let n=0;n<l;n++){let[r,i,a]=c[n];u[n*3]=(r-e/2)/e*t,u[n*3+1]=-(i-e/2)/e*t,u[n*3+2]=(a-.5)*.9+(Math.random()-.5)*.25;let o=3+Math.random()*7,s=Math.random()*Math.PI*2;d[n*3]=Math.cos(s)*o,d[n*3+1]=(Math.random()-.5)*2.5,d[n*3+2]=Math.sin(s)*o-2,f[n]=Math.random(),p[n]=a}return{target:u,start:d,rand:f,bright:p,n:l}}var m=`
  attribute vec3 aStart;
  attribute float aRand;
  attribute float aBright;
  uniform float uTime;
  uniform float uProgress;
  uniform float uScroll;
  uniform vec3 uMouse;
  uniform float uSize;
  uniform float uLight; // 0 = dark theme, 1 = light theme
  varying vec3 vColor;
  varying float vAlpha;

  vec3 palette(float t) {
    vec3 violet = vec3(0.55, 0.36, 0.96);
    vec3 cyan   = vec3(0.13, 0.83, 0.93);
    vec3 pink   = vec3(0.93, 0.28, 0.60);
    return t < 0.5 ? mix(violet, cyan, t * 2.0) : mix(cyan, pink, (t - 0.5) * 2.0);
  }

  void main() {
    // staggered assemble
    float delay = aRand * 0.45;
    float t = clamp((uProgress - delay) / 0.55, 0.0, 1.0);
    t = 1.0 - pow(1.0 - t, 3.0);

    // swirl while travelling
    vec3 s = aStart;
    float ang = (1.0 - t) * 3.0 + uTime * 0.15 * (1.0 - t);
    s.xz = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * s.xz;
    vec3 p = mix(s, position, t);

    // idle breathing
    p.x += sin(uTime * 0.9 + aRand * 40.0) * 0.015;
    p.y += cos(uTime * 0.8 + aRand * 30.0) * 0.015;
    p.z += sin(uTime * 1.2 + p.x * 1.5) * 0.06;

    // mouse repel
    vec2 d = p.xy - uMouse.xy;
    float dist = length(d);
    float force = smoothstep(1.3, 0.0, dist) * t;
    p.xy += normalize(d + 0.0001) * force * 0.7;
    p.z += force * 1.2;

    // disperse on scroll
    p += (aStart - position) * uScroll * 0.6;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.55 + aBright * 0.9 + force * 1.5) / -mv.z;

    vColor = palette(clamp(position.x / 6.0 + 0.5 + aRand * 0.15, 0.0, 1.0));
    // highlights go towards white on dark bg, towards a deeper tone on light bg
    vec3 hi = mix(vec3(1.0), vColor * 0.45, uLight);
    vColor = mix(vColor, hi, aBright * 0.45 + force * 0.5);
    vAlpha = (0.28 + aBright * 0.55) * (1.0 - uScroll * 0.85) * (1.0 + uLight * 0.7);
  }
`,h=`
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`;function g(){let e=(0,d.useRef)(),t=(0,d.useRef)(),{viewport:n,gl:u}=c(),g=n.width>9,{geometry:_,uniforms:y}=(0,d.useMemo)(()=>{let e=p({}),t=new i;return t.setAttribute(`position`,new o(e.target,3)),t.setAttribute(`aStart`,new o(e.start,3)),t.setAttribute(`aRand`,new o(e.rand,1)),t.setAttribute(`aBright`,new o(e.bright,1)),{geometry:t,uniforms:{uTime:{value:0},uProgress:{value:0},uScroll:{value:0},uMouse:{value:new a(99,99,0)},uSize:{value:30*Math.min(u.getPixelRatio(),2)},uLight:{value:0}}}},[u]),{isDark:b}=r(),x=(0,d.useMemo)(()=>new a,[]);return s(({clock:n,pointer:r,viewport:i},a)=>{let o=t.current.uniforms;o.uTime.value=n.getElapsedTime(),o.uProgress.value=Math.min(o.uProgress.value+a*.45,1),o.uLight.value=l.damp(o.uLight.value,+!b,6,a);let s=Math.min(window.scrollY/window.innerHeight,1);o.uScroll.value=l.damp(o.uScroll.value,s,6,a),x.set(r.x*i.width/2,r.y*i.height/2,0),e.current.worldToLocal(x),o.uMouse.value.lerp(x,.15);let c=e.current;c.rotation.y=l.damp(c.rotation.y,r.x*.35,2.5,a),c.rotation.x=l.damp(c.rotation.x,-r.y*.15,2.5,a)}),(0,f.jsxs)(`group`,{ref:e,position:[g?n.width*.2:0,g?.2:.8,0],scale:g?1:.7,children:[(0,f.jsx)(`points`,{geometry:_,children:(0,f.jsx)(`shaderMaterial`,{ref:t,vertexShader:m,fragmentShader:h,uniforms:y,transparent:!0,depthWrite:!1,blending:b?2:1})}),(0,f.jsx)(v,{})]})}function _(){let e=1400,t=new Float32Array(e*3);for(let n=0;n<e;n++){let r=n/e*Math.PI*2,i=3.6+(Math.random()-.5)*.12;t[n*3]=Math.cos(r)*i,t[n*3+1]=Math.sin(r)*i,t[n*3+2]=(Math.random()-.5)*.1-.6}let n=new i;return n.setAttribute(`position`,new o(t,3)),n}function v(){let e=(0,d.useRef)(),t=(0,d.useMemo)(()=>_(),[]),{isDark:n}=r();return s((t,n)=>e.current.rotation.z+=n*.08),(0,f.jsx)(`points`,{ref:e,geometry:t,children:(0,f.jsx)(`pointsMaterial`,{size:.025,color:n?`#67e8f9`:`#0891b2`,transparent:!0,opacity:n?.5:.6,depthWrite:!1,blending:n?2:1})})}var y=`
  uniform float uTime;
  varying float vHeight;
  varying float vDist;
  void main() {
    vec3 p = position;
    p.z = sin(p.x * 0.35 + uTime * 0.9) * 0.45
        + cos(p.y * 0.45 + uTime * 0.7) * 0.35
        + sin((p.x + p.y) * 0.25 + uTime * 0.5) * 0.3;
    vHeight = p.z;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDist = -mv.z;
    gl_PointSize = (2.0 + p.z) * (18.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`,b=`
  varying float vHeight;
  varying float vDist;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    vec3 col = mix(vec3(0.55, 0.36, 0.96), vec3(0.13, 0.83, 0.93), smoothstep(-0.8, 0.8, vHeight));
    float fade = smoothstep(30.0, 8.0, vDist);
    gl_FragColor = vec4(col, (1.0 - d * 2.0) * fade * 0.7);
  }
`;function x(){let e=(0,d.useRef)(),t=(0,d.useMemo)(()=>{let e=new Float32Array(33600),t=0;for(let n=0;n<160;n++)for(let r=0;r<70;r++)e[t++]=(n-80)*.28,e[t++]=(r-35)*.28,e[t++]=0;let n=new i;return n.setAttribute(`position`,new o(e,3)),n},[]),n=(0,d.useMemo)(()=>({uTime:{value:0}}),[]),{isDark:a}=r();return s(({clock:t})=>e.current.uniforms.uTime.value=t.getElapsedTime()),(0,f.jsx)(`points`,{geometry:t,rotation:[-Math.PI/2.25,0,0],position:[0,-3.6,-4],children:(0,f.jsx)(`shaderMaterial`,{ref:e,vertexShader:y,fragmentShader:b,uniforms:n,transparent:!0,depthWrite:!1,blending:a?2:1})})}function S(){return(0,f.jsxs)(u,{camera:{position:[0,0,8],fov:45},dpr:[1,1.75],gl:{antialias:!0,alpha:!0},eventSource:typeof document<`u`?document.body:void 0,eventPrefix:`client`,children:[(0,f.jsx)(g,{}),(0,f.jsx)(x,{})]})}export{S as default};