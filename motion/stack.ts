import * as THREE from "three"
import mark from "./ag.svg?raw"
import type { Study } from "./main"

// A single mask stores copper tracks, solder pads and the lid engraving in RGB.
function circuitMask() {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 1024
  const c = canvas.getContext("2d")!
  c.translate(512, 512)
  c.fillStyle = "black"
  c.fillRect(-512, -512, 1024, 1024)
  c.fillStyle = "blue"
  c.save()
  c.scale(6.6, 6.6)
  c.translate(-40, -23)
  const logo = new DOMParser().parseFromString(mark, "image/svg+xml")
  logo.querySelectorAll("path").forEach(p => c.fill(new Path2D(p.getAttribute("d")!)))
  c.restore()
  for (let side = 0; side < 4; side++) {
    c.rotate(Math.PI / 2)
    for (let i = -13; i <= 13; i++) {
      const x = i * 15
      const y = -255 - Math.abs(i) * 6 - (i % 3) * 9
      const end = -450 + ((i * i + side * 3) % 8) * 11
      c.beginPath()
      c.moveTo(x, -202)
      c.lineTo(x, y)
      c.lineTo(x * 1.6, y - Math.abs(x * .6))
      c.lineTo(x * 1.6, Math.min(end, y - Math.abs(x * .6) - 15))
      c.strokeStyle = i % 4 === 0 ? "#ff0000" : "#a00000"
      c.lineWidth = i % 4 === 0 ? 3.5 : 1.8
      c.stroke()
      c.fillStyle = "#00ff00"
      c.fillRect(x - 3, -237, 6, 26)
      c.beginPath()
      c.arc(x * 1.6, Math.min(end, y - Math.abs(x * .6) - 15), i % 3 ? 4 : 7, 0, Math.PI * 2)
      c.fill()
    }
    for (let i = -36; i <= 36; i++) {
      c.fillStyle = i % 6 ? "#a00000" : "#00ff00"
      c.fillRect(10 * i, -486, 2.5, i % 6 ? 8 : 17)
    }
    c.strokeStyle = "#00ff00"
    c.lineWidth = 3
    c.beginPath()
    c.arc(436, 436, 17, 0, 2 * Math.PI)
    c.stroke()
    c.fillRect(429, 434, 14, 4)
  }
  const map = new THREE.CanvasTexture(canvas)
  map.anisotropy = 4
  return map
}

function wafer(width: number, height: number) {
  const r = width * .056
  const b = Math.min(.028, height * .25)
  const d = width / 2 - r
  const outline = new THREE.Shape()
  for (let i = 0; i < 4; i++) {
    const angle = i * Math.PI / 2
    outline.absarc(i === 0 || i === 3 ? d : -d, i < 2 ? d : -d, r - b, angle, angle + Math.PI / 2, false)
  }
  const geometry = new THREE.ExtrudeGeometry(outline, {
    depth: height - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 12,
  })
  return geometry.center().rotateX(-Math.PI / 2)
}

const vertexShader = /* glsl */ `
  varying vec3 vPos, vNormal, vEye;
  varying float vFace;
  void main() {
    vec4 p = modelViewMatrix * vec4(position, 1.);
    vPos = position;
    vNormal = normalMatrix * normal;
    vEye = -p.xyz;
    vFace = normal.y;
    gl_Position = projectionMatrix * p;
  }
`

const fragmentShader = /* glsl */ `
  uniform float time, layer, width, height;
  uniform sampler2D mask;
  varying vec3 vPos, vNormal, vEye;
  varying float vFace;
  float band(float x, float w) { return exp(-abs(x)/w); }
  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vEye);
    vec3 R = reflect(-V, N);
    vec2 p = vPos.xz * (2./width);
    float y = vPos.y / height;
    vec2 corner = abs(p)-.888;
    float sdf = length(max(corner,0.)) + min(max(corner.x,corner.y),0.) - .112;
    vec3 maskRGB = texture2D(mask, p * vec2(.5,-.5) + .5).rgb;
    float key = R.x + .36 * R.z + .2 * R.y;
    float studio = .13 + .52*band(key - .39,.25) + .38*band(key+.83,.1);
    float gloss = .8*band(key-.16,.028) + .8*band(R.y+.14,.05) + .35*band(key+.7,.05);
    float fresnel = pow(max(0.,1. - abs(dot(N,V))), 3.);
    float bevel = smoothstep(.01,.4,abs(vFace)) * (1.-smoothstep(.93,1.,abs(vFace)));
    float face = smoothstep(.93,1.,abs(vFace));
    float line = band(sdf+.047,.004);
    float pulse = band(fract(.3*length(p)-.37*time+.15*layer)-.5,.062);
    vec3 blue = mix(vec3(.17,.48,1.),vec3(.56,.32,1.),smoothstep(-.85,.96,p.x+p.y*.22));
    vec3 silver = vec3(.8,.9,1.);
    float reflection = studio + gloss + fresnel * .8;
    vec3 color;
    float opacity = 1.;
    if (layer == 0. || layer >= 4.) {
      // Machined nickel, cut with narrow grooves along the cooling plate.
      color = silver * (.07 + .52*reflection + bevel * (.34+gloss));
      if (layer == 0.) {
        float rib = smoothstep(-.2,.65,sin((p.x+p.y)*185.));
        color *= .25 + .75*max(face, rib);
        color += blue * (.3+1.4*pulse)*band(y-.13,.038);
        color += face*(.6*maskRGB.r*blue + maskRGB.g*silver);
      }
      if (layer == 5.) {
        color = vec3(.025,.043,.082) + silver * (.23*studio + .28*gloss + .065*fresnel);
        color += silver * (bevel*reflection + line*.65);
        color += smoothstep(.05,.94,maskRGB.b)*vec3(1.);
      }
    } else {
      // Smoked glass with internally lit edges and etched paths.
      float lid = step(2.9,layer);
      float path = maskRGB.r * (.26+.82*pulse) + maskRGB.g * (.68+1.4*pulse);
      float rim = band(sdf+.018,.027) + .32*band(sdf+.025,.1);
      float stripe = band(abs(y)-.27,.052) + .25*band(y+.08,.035);
      float flare = band(p.x+.42*p.y+.15*layer-.53,.16);
      vec3 pane = blue * (.15 + .06*layer + rim*.7) + silver*(.3*studio + .24*gloss);
      pane *= 1. - .42*lid;
      pane += mix(blue, silver, .58) * (path + line*.66 + .23*flare);
      vec3 side = blue * (.27 + .55*studio + stripe*.62 + .45*flare);
      side += silver * (gloss*.45 + bevel*(.56+studio) + fresnel*.5 + .14*stripe);
      color = mix(side,pane,face);
      opacity = mix(.89, clamp(.27+lid*.4+path+line+rim+gloss*.36,0.,1.),face);
    }
    gl_FragColor = vec4(color,opacity);
  }
`

// Optical interconnects. Each column has an independent packet moving up it.
function interconnects(time: { value: number }) {
  const geometry = new THREE.CylinderGeometry(.006, .006, 1, 6, 1, true)
  const material = new THREE.ShaderMaterial({
    uniforms: { time },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec2 v;
      void main() {
        v = vec2(float(gl_InstanceID),position.y+.5);
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec2 v;
      uniform float time;
      void main() {
        float f = fract(.38*time + v.x*.618 + floor(v.x/9.)*.25);
        float pulse = exp(-abs(v.y-f)*43.);
        gl_FragColor = vec4(.36+pulse,.62+pulse,1.,.14+pulse);
      }
    `,
  })
  const wires = new THREE.InstancedMesh(geometry, material, 36)
  for (let i = 0; i < wires.count; i++) {
    const point = new THREE.Vector3(.16 * (i % 9 - 4), 0, .75)
    point.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.floor(i / 9) * Math.PI / 2)
    wires.setMatrixAt(i, new THREE.Matrix4().makeTranslation(point))
  }
  return wires
}

export function makeStack(): Study {
  const model = new THREE.Group()
  const time = { value: 0 }
  const mask = circuitMask()
  function plate(width: number, height: number, layer: number) {
    const glass = layer > 0 && layer < 4
    const material = new THREE.ShaderMaterial({
      uniforms: { time, mask: { value: mask }, width: { value: width }, height: { value: height }, layer: { value: layer } },
      vertexShader, fragmentShader, transparent: glass, depthWrite: !glass,
      side: glass ? THREE.DoubleSide : THREE.FrontSide,
    })
    const mesh = new THREE.Mesh(wafer(width, height), material)
    model.add(mesh)
    return mesh
  }
  const layers = [plate(2.86, .23, 0), plate(2.86, .13, 1), plate(2.86, .13, 2), plate(2.86, .16, 3)]
  const socket = plate(1.19, .072, 4)
  const lid = plate(1.09, .09, 5)
  layers[3].add(socket, lid)
  socket.position.y = .11
  lid.position.y = .183
  const wires = interconnects(time)
  model.add(wires)
  return {
    model, pitch: .57,
    update(t) {
      time.value = t
      model.rotation.y = -.62 + .34 * Math.sin(.42 * t)
      model.position.y = .15 + .042 * Math.sin(.95 * t)
      const gap = .47 + .22 * Math.tanh(1.6 * Math.cos(.9 * t - .6))
      layers.forEach((layer, i) => {
        layer.position.y = (i - 1.5) * gap
        layer.rotation.y = (i - 1.5) * (gap - .24) * .28 * Math.sin(t * .9)
      })
      wires.scale.y = 3 * gap
    },
    dispose: () => mask.dispose(),
  }
}
