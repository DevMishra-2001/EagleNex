import{c as e,d as t,m as n,t as r}from"./index-C02-alOe.js";import{a as i,i as a,n as o,o as s,s as c,t as l,u}from"./react-three-fiber.esm-EA7vugkv.js";var d=n(t(),1),f=new Map;function p(e,{n:t=4e3,worldSize:n=4,size:r=256}={}){let i=`${e}|${t}|${n}`;if(f.has(i))return f.get(i);let a=document.createElement(`canvas`);a.width=a.height=r;let o=a.getContext(`2d`,{willReadFrequently:!0});o.textAlign=`center`,o.textBaseline=`middle`,o.fillStyle=`#fff`,o.font=`${r*.8}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji","Sora",sans-serif`,o.fillText(e,r/2,r/2+r*.05);let s=o.getImageData(0,0,r,r).data,c=[];for(let e=0;e<r;e+=1)for(let t=0;t<r;t+=1){let n=(e*r+t)*4;if(s[n+3]>140){let r=(s[n]*.299+s[n+1]*.587+s[n+2]*.114)/255;c.push(t,e,r)}}let l=c.length/3,u=new Float32Array(t*3),d=new Float32Array(t);for(let e=0;e<t;e++){if(l===0){u[e*3]=(Math.random()-.5)*n*.5,u[e*3+1]=(Math.random()-.5)*n*.5,u[e*3+2]=(Math.random()-.5)*.5,d[e]=.5;continue}let t=Math.floor(Math.random()*l)*3,i=c[t+2];u[e*3]=(c[t]+Math.random()-r/2)/r*n,u[e*3+1]=-(c[t+1]+Math.random()-r/2)/r*n,u[e*3+2]=(i-.5)*.7+(Math.random()-.5)*.2,d[e]=i}let p={pos:u,bright:d};return f.set(i,p),p}function m(e,t=4){let n=new Float32Array(e*3);for(let r=0;r<e;r++){let e=Math.random()*Math.PI*2,i=Math.acos(2*Math.random()-1),a=t*Math.cbrt(Math.random());n[r*3]=a*Math.sin(i)*Math.cos(e),n[r*3+1]=a*Math.sin(i)*Math.sin(e),n[r*3+2]=a*Math.cos(i)}return n}function h(e){let t=new Float32Array(e);for(let n=0;n<e;n++)t[n]=Math.random();return t}var g=e(),_=`
  attribute vec3 aFrom;
  attribute float aBrightFrom;
  attribute float aBright;
  attribute float aRand;
  uniform float uTime;
  uniform float uProgress;
  uniform float uPulse;
  uniform vec2 uMouse;
  uniform float uSize;
  uniform vec3 uC1;
  uniform vec3 uC2;
  uniform vec3 uC3;
  uniform float uLight; // 0 = dark theme, 1 = light theme
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float delay = aRand * 0.4;
    float t = clamp((uProgress - delay) / 0.6, 0.0, 1.0);
    t = 1.0 - pow(1.0 - t, 3.0);

    // arc outward mid-flight for a nicer morph
    vec3 p = mix(aFrom, position, t);
    p += normalize(position + aFrom + 0.001) * sin(t * 3.14159) * 0.6 * (aRand - 0.3);

    // idle shimmer
    p.x += sin(uTime * 1.1 + aRand * 40.0) * 0.012;
    p.y += cos(uTime * 0.9 + aRand * 30.0) * 0.012;
    p.z += sin(uTime * 1.3 + p.x * 2.0) * 0.05;

    // heartbeat (optional)
    float beat = pow(abs(sin(uTime * 2.4)), 10.0) * uPulse;
    p.xy *= 1.0 + beat * 0.12;

    // mouse repel
    vec2 d = p.xy - uMouse;
    float force = smoothstep(0.9, 0.0, length(d)) * t;
    p.xy += normalize(d + 0.0001) * force * 0.5;
    p.z += force * 0.8;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float b = mix(aBrightFrom, aBright, t);
    gl_PointSize = uSize * (0.6 + b * 0.9 + force * 1.4) / -mv.z;

    float g = clamp(position.x / 4.0 + 0.5 + aRand * 0.2 - 0.1, 0.0, 1.0);
    vColor = g < 0.5 ? mix(uC1, uC2, g * 2.0) : mix(uC2, uC3, (g - 0.5) * 2.0);
    vec3 hi = mix(vec3(1.0), vColor * 0.45, uLight);
    vColor = mix(vColor, hi, b * 0.4 + force * 0.5 + beat * 0.3);
    vAlpha = (0.3 + b * 0.55) * (1.0 + uLight * 0.7);
  }
`,v=`
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(vColor, smoothstep(0.5, 0.0, d) * vAlpha);
  }
`;function y({shapes:e,index:t,count:n,worldSize:l,colors:f,pulse:y,mouse:b,active:x}){let S=(0,d.useRef)(),C=(0,d.useRef)(),w=(0,d.useRef)(!1),T=(0,d.useMemo)(()=>e.map(e=>p(e,{n,worldSize:l})),[e,n,l]),{geometry:E,uniforms:D}=(0,d.useMemo)(()=>{let e=new i;e.setAttribute(`position`,new a(T[0].pos.slice(),3)),e.setAttribute(`aFrom`,new a(m(n,l),3)),e.setAttribute(`aBright`,new a(T[0].bright.slice(),1)),e.setAttribute(`aBrightFrom`,new a(new Float32Array(n).fill(.3),1)),e.setAttribute(`aRand`,new a(h(n),1));let t=Math.min(window.devicePixelRatio||1,2);return{geometry:e,uniforms:{uTime:{value:0},uProgress:{value:0},uPulse:{value:+!!y},uMouse:{value:new u(99,99)},uSize:{value:20*t},uC1:{value:new s(f[0])},uC2:{value:new s(f[1])},uC3:{value:new s(f[2])},uLight:{value:0}}}},[T,n,l,f,y]),{isDark:O}=r(),k=(0,d.useRef)(t);return(0,d.useEffect)(()=>{if(k.current===t)return;let e=E.attributes.position,n=E.attributes.aFrom,r=E.attributes.aBright,i=E.attributes.aBrightFrom;n.array.set(e.array),i.array.set(r.array),e.array.set(T[t].pos),r.array.set(T[t].bright),[e,n,r,i].forEach(e=>e.needsUpdate=!0),S.current.uniforms.uProgress.value=0,k.current=t},[t,E,T]),o(({clock:e},t)=>{let n=S.current.uniforms,r=e.getElapsedTime();n.uTime.value=r,x&&(w.current=!0),w.current&&(n.uProgress.value=Math.min(n.uProgress.value+t*.7,1)),n.uLight.value=c.damp(n.uLight.value,+!O,6,t);let i=b.current;n.uMouse.value.x+=(i.x*l*.75-n.uMouse.value.x)*.2,n.uMouse.value.y+=(i.y*l*.75-n.uMouse.value.y)*.2;let a=C.current;a.rotation.y=c.damp(a.rotation.y,Math.sin(r*.5)*.35+(i.inside?i.x*.4:0),3,t),a.rotation.x=c.damp(a.rotation.x,i.inside?-i.y*.25:0,3,t)}),(0,g.jsx)(`group`,{ref:C,children:(0,g.jsx)(`points`,{geometry:E,children:(0,g.jsx)(`shaderMaterial`,{ref:S,vertexShader:_,fragmentShader:v,uniforms:D,transparent:!0,depthWrite:!1,blending:O?2:1})})})}function b({shapes:e,index:t=0,count:n=4500,worldSize:r=4,colors:i=[`#8b5cf6`,`#22d3ee`,`#ec4899`],pulse:a=!1,active:o=!0}){let s=(0,d.useRef)(null),c=(0,d.useRef)({x:9,y:9,inside:!1}),u=i.join(`,`),f=(0,d.useMemo)(()=>u.split(`,`),[u]);return(0,d.useEffect)(()=>{let e=s.current,t=t=>{let n=e.getBoundingClientRect();c.current={x:(t.clientX-n.left)/n.width*2-1,y:-((t.clientY-n.top)/n.height*2-1),inside:!0}},n=()=>c.current={x:9,y:9,inside:!1};return e.addEventListener(`pointermove`,t),e.addEventListener(`pointerleave`,n),()=>{e.removeEventListener(`pointermove`,t),e.removeEventListener(`pointerleave`,n)}},[]),(0,g.jsx)(`div`,{ref:s,className:`h-full w-full`,children:(0,g.jsx)(l,{frameloop:o?`always`:`never`,camera:{position:[0,0,6],fov:45},dpr:[1,1.75],gl:{antialias:!0,alpha:!0},children:(0,g.jsx)(y,{shapes:e,index:t,count:n,worldSize:r,colors:f,pulse:a,mouse:c,active:o})})})}export{y as Particles,b as default};