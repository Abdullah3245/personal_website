import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"
import type { Study } from "./main"

class Trefoil extends THREE.Curve<THREE.Vector3> {
  constructor() {
    super()
    this.arcLengthDivisions = 600
  }

  getPoint(u: number, out = new THREE.Vector3()) {
    const a = u * 2 * Math.PI
    return out.set(
      .54 * (1.23 * Math.sin(a) + 2 * Math.sin(2 * a)),
      .54 * (1.23 * Math.cos(a) - 2 * Math.cos(2 * a)),
      -.63 * Math.sin(3 * a),
    )
  }
}

const vertexShader = /* glsl */ `
  uniform float time, count;
  varying vec3 vNormal, vEye, vPlate;
  varying float vArc;
  void main() {
    vArc = float(gl_InstanceID) / count;
    // Roll around the local tangent. A full turn at the seam keeps the ribbon continuous.
    float a = 6.2831853 * vArc;
    float twist = a + .76 * sin(a*3.-time*.75) + .35*time;
    mat2 spin = mat2(cos(twist),sin(twist),-sin(twist),cos(twist));
    vPlate = position;
    vec4 p = modelViewMatrix * instanceMatrix * vec4(.76*spin*position.xy,position.z,1.);
    vEye = -p.xyz;
    vNormal = normalMatrix * mat3(instanceMatrix) * vec3(spin*normal.xy,normal.z);
    gl_Position = projectionMatrix * p;
  }
`

const fragmentShader = /* glsl */ `
  uniform float time;
  varying vec3 vNormal, vEye, vPlate;
  varying float vArc;
  float strip(float x, float w) { return exp(-abs(x)/w); }
  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vEye);
    vec3 r = reflect(-v,n);
    float fresnel = pow(max(0.,1.-abs(dot(n,v))),3.);
    float radial = max(abs(vPlate.x)/.49, abs(vPlate.y)/.4);
    float bevel = 1. - smoothstep(.014,.025,abs(vPlate.z));
    float occ = smoothstep(.67,1.,radial);
    float ao = .08 + .92*max(occ,bevel);
    // Broad softboxes and thin flags reflected by the machined edges.
    float key = r.x + .45*r.y - .24*r.z;
    float key2 = r.y - .27*r.z;
    float box = .66*strip(key+.46,.32) + .52*strip(key2-.7,.19);
    float line = .72*strip(key-.66,.05) + .55*strip(key+.47,.052)
               + .75*strip(key2-.51,.048) + .54*strip(key2+.84,.11);
    float brushed = .019*sin(920.*(vPlate.x+vPlate.y));
    float value = .19 + .19*n.y + .13*n.x + box + line + .29*fresnel + brushed;
    float depth = smoothstep(-1.3,1.1,9. - vEye.z);
    value *= .44 + .44*depth;
    vec3 steel = mix(vec3(.63,.72,.85), vec3(1.,.98,.94), smoothstep(.12,1.,value));
    vec3 color = steel * value * ao + vec3(.018,.02,.024);

    // Two enamel sections and one narrow index mark move around the knot.
    float seam = fract(vArc - .039*time + .148);
    float copper = max(1.-smoothstep(.03,.039,abs(seam-.034)),
                       1.-smoothstep(.03,.039,abs(seam-.49)));
    copper = max(copper,1.-smoothstep(.002,.007,abs(seam-.088)));
    vec3 enamel = vec3(1.,.37,.075) * (.67+.62*value) + vec3(.38,.54,.56)*line;
    color = mix(color, enamel*(.28+.72*ao), copper);
    color += vec3(1.,.32,.095) * .38 * (strip(seam-.066,.018)+strip(seam-.49,.044));
    gl_FragColor = vec4(color,1.);
  }
`

export function makeLoop(): Study {
  const model = new THREE.Group()
  const count = 216
  const curve = new Trefoil()
  const frames = curve.computeFrenetFrames(count, true)
  const time = { value: 0 }
  const geometry = new RoundedBoxGeometry(.98, .8, .25, 2, .12).scale(1, 1, .2)
  const material = new THREE.ShaderMaterial({
    uniforms: { time, count: { value: count } }, vertexShader, fragmentShader,
  })
  const fins = new THREE.InstancedMesh(geometry, material, count)
  for (let i = 0; i < count; i++) {
    const frame = new THREE.Matrix4().makeBasis(frames.normals[i], frames.binormals[i], frames.tangents[i])
    frame.setPosition(curve.getPointAt(i / count))
    fins.setMatrixAt(i, frame)
  }
  model.add(fins)
  return {
    model, pitch: -.14,
    update(t) {
      time.value = t
      model.rotation.set(.16 * Math.sin(.32*t), -.13 + .24 * Math.sin(t*.41), .22 + t*.115)
      model.position.y = -.035 + .045 * Math.sin(t*.71)
    },
  }
}
