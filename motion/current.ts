import * as THREE from "three"
import type { Study } from "./main"

const vertexShader = /* glsl */ `
  uniform float time, resolution;
  varying vec3 vTint;
  varying float vAlpha;
  const float TAU = 6.2831853;

  void main() {
    // Seeds parameterize streamlines on a rolling torus. Most drift in thin
    // sheets, a smaller fraction peel off into a diffuse cloud around them.
    float u = TAU * position.x + .32*time;
    float v = TAU * position.y;
    float seed = position.z;
    float stray = pow(seed,12.);
    float layer = sin(19.*v+1.2*sin(v*7.));
    float curl = u * 3. + .48*time + .46*sin(5.*u-.3*time);
    float w = v + u + .62*sin(curl) - .38*time;
    float tube = .54 + .145*cos(3.*v+2.*u+.47*time) + .04*layer;
    tube += stray*.33*sin(7.*u+8.*v) + .008*sin(seed*83.);
    float r = 1.13 + .22*sin(curl) + tube*cos(w) + .09*sin(5.*w+2.*u);
    float z = .48*cos(2.*u-.4*time) + tube*sin(w) + .16*cos(curl+v) + .12*sin(3.*w);
    vec3 p = vec3(r*cos(u),r*sin(u),z);
    p.xy += .08*vec2(cos(6.*p.z+.4*time),sin(p.x*4.-time));
    vec4 eye = modelViewMatrix * vec4(p,1.);
    float depth = smoothstep(-1.4,1.1,eye.z+9.);
    float streak = pow(max(0.,cos(v*25.+sin(2.*u+.24*time))),8.);
    float warm = smoothstep(.46,1.,cos(v+.4*sin(curl+.8*time)));
    vTint = mix(vec3(.09,.36,.84),vec3(.06,1.,.68),.5+.5*sin(v-.4));
    vTint = mix(vTint,vec3(1.,.49,.15),warm);
    vTint += .29*streak;
    float spark = pow(seed,80.);
    float size = (1.46+seed*.84+streak*.95+spark*3.) * (resolution/720.);
    float diameter = size * (8.8 / -eye.z);
    vAlpha = (.35+depth*.53) * (.61+streak*.46+spark*.35) * min(1.,diameter);
    gl_PointSize = max(1.,diameter);
    gl_Position = projectionMatrix * eye;
  }
`

const fragmentShader = /* glsl */ `
  varying vec3 vTint;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord-.5);
    float glow = 1.-smoothstep(.03,.5,d);
    gl_FragColor = vec4(vTint, vAlpha*glow);
  }
`

export function makeCurrent(): Study {
  const model = new THREE.Group()
  const count = 166000
  const seeds = new Float32Array(count * 3)
  // Repeatable initial conditions keep the still and live versions aligned.
  let state = 127
  for (let i = 0; i < seeds.length; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    seeds[i] = state / 4294967296
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.BufferAttribute(seeds, 3))
  const uniforms = { time: { value: 0 }, resolution: { value: 1 } }
  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader, fragmentShader,
    transparent: true, depthWrite: false, blending: THREE.CustomBlending,
    blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
  })
  const field = new THREE.Points(geometry, material)
  field.frustumCulled = false
  field.scale.setScalar(.94)
  model.add(field)
  return {
    model, pitch: -.47,
    update(t, resolution) {
      uniforms.time.value = t
      uniforms.resolution.value = resolution
      model.rotation.set(.17 * Math.sin(.45*t), .35 * Math.cos(.32*t), .45 - .18*t)
    },
  }
}
