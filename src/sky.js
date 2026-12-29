// Sky dome, sun, fog and four times of day
import * as THREE from 'three'; import { VOL } from './lightvol.js';
const C = h => new THREE.Color(h);
export const TIMES = {
  Sunset: { top: C(0x4a4f9c), mid: C(0xf0879a), hor: C(0xffa860), cloud: C(0xffab84), sun: [.62, .27, .74], sc: 0xffc08a, si: 4.4, hs: 0xf2e2da, hg: 0xa08c7c, hi: 1.5, fog: 0xd99a78, env: .5, star: 0, exp: .78 },
  Day: { top: C(0x2f74c9), mid: C(0x86bdec), hor: C(0xdcecf5), cloud: C(0xffffff), sun: [.45, .8, .5], sc: 0xfff3dd, si: 4, hs: 0xcfe4ff, hg: 0x9a8a70, hi: 1.55, fog: 0xcfe0ea, env: .7, star: 0, exp: .85 },
  Morning: { top: C(0x5c97d4), mid: C(0xbcd6ea), hor: C(0xffe6c4), cloud: C(0xfff1e2), sun: [-.7, .36, .5], sc: 0xffdcae, si: 3.8, hs: 0xd4e2f5, hg: 0x8f8168, hi: 1.4, fog: 0xe9dfd0, env: .7, star: 0, exp: .92 },
  Night: { top: C(0x060a1e), mid: C(0x131b3e), hor: C(0x3a3358), cloud: C(0x272c4d), sun: [-.4, .6, .55], sc: 0x8fa8e8, si: 1.1, hs: 0x7485c4, hg: 0x7a6552, hi: 2.1, fog: 0x1d2140, env: .5, star: 1, exp: 1.05 },
};
export class Sky {
  constructor(scene, renderer, mats, photoTex) {
    this.scene = scene; this.mats = mats; this.pm = new THREE.PMREMGenerator(renderer);
    this.u = { top: { value: C(0) }, mid: { value: C(0) }, hor: { value: C(0) }, cloud: { value: C(0) }, sc: { value: C(0) }, sd: { value: new THREE.Vector3() }, star: { value: 0 }, t: { value: 0 }, ph: { value: null }, pk: { value: 0 }, pr: { value: 0 } };
    this.u.ph.value = photoTex;
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(700, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.u,
      vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 d; uniform vec3 top,mid,hor,cloud,sc,sd; uniform float star,t,pk,pr; uniform sampler2D ph;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
      void main(){ vec3 v=normalize(d); float y=max(v.y,0.); vec3 c=mix(hor,mid,smoothstep(0.,.24,y)); c=mix(c,top,smoothstep(.14,.75,y)); float s=max(dot(v,normalize(sd)),0.);
      c+=sc*(pow(s,8.)*.16+pow(s,90.)*.4)*(1.-star*.7); c+=sc*smoothstep(.9993,.9997,s)*7.*(1.-star*.6);
      vec2 p=v.xz/(y+.16)*1.25+t*.004; float k=smoothstep(.47,.8,fb(p*vec2(1.,1.7)))*smoothstep(.015,.2,y); float lit=.72+.5*pow(s,3.); c=mix(c,cloud*lit,k*.8);
      if(star>.5){ vec2 g=v.xz/(abs(v.y)+.3)*130.; float r=h(floor(g)); c+=step(.9965,r)*(1.-k)*smoothstep(.05,.3,y)*vec3(1.1)*(1.-smoothstep(.1,.45,length(fract(g)-.5))); }
      if(pk>0.){ float az=atan(v.z,v.x)/6.28318+.5; vec2 uv=vec2(fract(az+pr), 1.-acos(clamp(max(v.y,.004),-1.,1.))/3.14159); vec3 q=textureLod(ph,uv,0.).rgb; q=q*q*8.; float glow=exp(-y*3.2); q=q/(1.+q*.35); c=mix(c*.62+q*.62, c, 1.-pk); }
      c=mix(c,vec3(dot(hor,vec3(.33)))*vec3(.5,.47,.43),smoothstep(-.03,-.3,v.y)); gl_FragColor=vec4(c,1.); }` }));
    this.dome.renderOrder = 1; this.dome.frustumCulled = false; scene.add(this.dome); this.dome.layers.enable(1);
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.sun.castShadow = true; Object.assign(this.sun.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 1, far: 320 }); this.sun.shadow.mapSize.set(3072, 3072); this.sun.shadow.bias = -.0004; this.sun.shadow.normalBias = .06; scene.add(this.sun, this.sun.target); this.sun.layers.enable(1);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); scene.add(this.hemi); this.hemi.layers.enable(1); scene.fog = new THREE.Fog(0xffffff, 90, 520); this.r = renderer;
  }
  set(name) {
    const T = this.cur = TIMES[name]; this.name = name; for (const k of ['top', 'mid', 'hor', 'cloud']) this.u[k].value.copy(T[k]); this.u.sc.value.set(T.sc); this.dir = new THREE.Vector3(...T.sun).normalize(); this.u.sd.value.copy(this.dir); this.u.star.value = T.star; this.u.pk.value = name === 'Sunset' ? 1 : 0; this.u.pr.value = .6045 - (Math.atan2(this.dir.z, this.dir.x) / (2 * Math.PI) + .5); VOL.lampK.value = { Sunset: 3.2, Day: 3.4, Morning: 3.2, Night: 3.3 }[name];
    this.sun.color.set(T.sc); this.sun.intensity = T.si; this.hemi.color.set(T.hs); this.hemi.groundColor.set(T.hg); this.hemi.intensity = T.hi; this.scene.fog.color.set(T.fog); this.r.toneMappingExposure = T.exp;
    const s = new THREE.Scene(), d = this.dome.clone(); s.add(d); const e = this.pm.fromScene(s, 0, 1, 1000); this.scene.environment = e.texture; this.scene.environmentIntensity = T.env; this.env?.dispose(); this.env = e;
    const n = name === 'Night', u = name === 'Sunset'; this.mats.facade.emissiveIntensity = n ? 1.3 : u ? .45 : 0; this.mats.lamp.emissiveIntensity = n ? 5 : 3.2; this.mats.street.emissiveIntensity = n ? 6 : u ? 3 : .2; this.mats.sign.emissiveIntensity = n ? .7 : .2; this.after?.(name);
  }
  update(p, t) { this.u.t.value = t; this.dome.position.set(p.x, 0, p.z); // move the shadow map only in whole shadow pixels, seen from the sun, so shadows do not shimmer
    const c = this.sun.shadow.camera, s = (c.right - c.left) / this.sun.shadow.mapSize.x * 4, d = this.dir, X = this._x ||= new THREE.Vector3(), Y = this._y ||= new THREE.Vector3(), q = this.sun.target.position; X.set(0, 1, 0).cross(d).normalize(); Y.copy(d).cross(X).normalize(); q.set(p.x, p.y, p.z); const a = q.dot(X), b = q.dot(Y); q.addScaledVector(X, Math.round(a / s) * s - a).addScaledVector(Y, Math.round(b / s) * s - b); this.sun.position.copy(q).addScaledVector(d, 150); }
}
