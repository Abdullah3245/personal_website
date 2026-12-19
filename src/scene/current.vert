// A seed belongs to the same point throughout all four scenes. Positions are in
// object space, so perspective, drag and parallax also apply during a morph.
uniform float phase, t, pixels;
uniform vec2 pointer;
uniform sampler2D land;
varying vec3 tint;
varying float opacity;
const float TAU = 6.2831853;
const vec3 mint = vec3(.12, .98, .81);
const vec3 blue = vec3(.12, .47, 1.);
const vec3 gold = vec3(1., .52, .19);
const vec3 ice = vec3(.73, .94, 1.);

struct Point {
  vec3 pos;
  vec3 color;
  float light;
  float size;
};

mat2 rot(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, s, -s, c);
}

// Current. Filaments on a rolling, folded torus, with a loose outer spray.
Point current(vec3 seed) {
  float u = TAU * seed.x + .19*t;
  float v = TAU * seed.y;
  float stray = pow(seed.z, 11.);
  float curl = 3.*u + .38*t + .42*sin(5.*u-.19*t);
  float w = v + u + .65*sin(curl) - .27*t;
  float tube = .57 + .15*cos(3.*v+2.*u+.34*t) + .034*sin(19.*v+1.2*sin(v*7.));
  tube += stray*.42*sin(7.*u+8.*v) + .009*sin(seed.z*83.);
  float r = 1.14 + .22*sin(curl) + tube*cos(w) + .086*sin(5.*w+2.*u);
  float z = .51*cos(2.*u-.29*t) + tube*sin(w) + .16*cos(curl+v) + .12*sin(3.*w);
  vec3 p = vec3(r*cos(u), r*sin(u), z);
  p.xy += .07*vec2(cos(6.*z+.32*t), sin(p.x*4.-t));
  p.xy = rot(.48 - .12*t) * p.xy;
  p.xz = rot(-.35*cos(.26*t)) * p.xz;
  p.yz = rot(-.47 + .18*sin(.32*t)) * p.yz;

  float strand = pow(max(0., cos(v*25.+sin(2.*u+.21*t))),8.);
  float warm = smoothstep(.49,1.,cos(v+.36*sin(curl+.6*t)));
  vec3 color = mix(blue, mint, .5+.5*sin(v-.4));
  color = mix(color, gold, warm) + strand*.35;
  return Point(.96*p, color, .47+strand*.38, 1.78+.77*seed.z+.67*strand);
}

// Two model runs with matching inputs. Waves advance together through the
// same x coordinates, with a narrow fan of filaments around each trajectory.
Point pair(vec3 seed) {
  float side = step(.5, seed.y);
  float f = fract(seed.y*2.);
  float x = 2.*fract(seed.x + .073*t)-1.;
  float a = 4.95*x-.65*t+3.14159*side;
  float width = .43 + .17*sin(5.*x+.64*t);
  float thread = .048*sin(f*84.);
  float y = .82*cos(a + .91*(f-.5)) + width*(f-.5) + thread;
  float z = .73*sin(a) + width*(f-.5);
  y += .036*(seed.z-.5) + .38*pow(seed.z,7.)*cos(38.*f);
  vec3 p = vec3(x*2.14, y, z);
  p.xy = rot(.51)*p.xy;
  float bright = pow(.5+.5*cos(5.*x-1.7*t),4.);
  vec3 color = mix(mix(blue, mint, f), mix(vec3(.98,.24,.075), vec3(1.,.82,.44), f), side);
  float strength = (.29+.22*bright+.14*sin(f*92.)) * (1.-smoothstep(.72,1.,abs(x)));
  return Point(p, color+bright*.19, strength, 1.2+seed.z*1.35);
}

// A matched pair of hinged, bevelled blades with elliptical finger rings.
Point shears(vec3 seed) {
  float s = seed.x < .5 ? -1. : 1.;
  float f = fract(seed.x*2.);
  float a = seed.y*TAU;
  float b = seed.z*TAU;
  float open = .33 + .085*sin(1.18*t);
  vec3 p;
  float metal = .0;
  float edge = .0;
  if (f < .39) {
    vec2 rim = vec2(cos(a),sin(a));
    vec2 grip = vec2(.407,.47) + .078*cos(b);
    p = vec3(grip*rim + vec2(-.1,-1.66), .072*sin(b));
    metal = 1.;
    edge = abs(cos(b));
  } else if (f < .65) {
    float l = (f-.39)/.26;
    p = vec3(-.082-.018*sin(l*3.) + (.068+.058*l*l)*cos(a), -1.24+1.25*l, .053*sin(a));
    edge = abs(cos(a));
    metal = 1.-smoothstep(.0,.85,l);
  } else {
    float l = (f-.65)/.35;
    float width = .146*(1.-pow(l,1.5))+.009;
    float bevel = abs(cos(a));
    p = vec3(.075 + width*cos(a), 2.11*l, .042*(1.-bevel)*sign(sin(a))*(1.-l));
    edge = bevel;
  }
  p.xy = rot(-open)*p.xy;
  p.x *= s;
  p.z += .062*s;
  if (seed.z < .033) {
    p = vec3(.127*sqrt(f)*cos(a),.127*sqrt(f)*sin(a),.124*s);
    metal = 1.;
    edge = f;
  }
  float scan = exp(-8.*abs(p.y-2.4*sin(.97*t)));
  p.xy = rot(-.57)*p.xy;
  p.xz = rot(.30*sin(.62*t))*p.xz;
  vec3 color = mix(mix(blue, ice, edge), mix(gold, vec3(1.,.84,.5), edge), metal);
  return Point(p, color + scan*.4, .10+.17*pow(edge,5.)+.19*scan, 1.75+.63*seed.z);
}

vec3 onSphere(vec2 degrees) {
  vec2 a = radians(degrees);
  return vec3(sin(a.x)*cos(a.y),sin(a.y),cos(a.x)*cos(a.y));
}

// A spherical sample of a local Natural Earth mask. The arcs are illustrative.
Point globe(vec3 seed) {
  float lon = TAU*(seed.x-.5), lat = asin(2.*seed.y-1.);
  vec3 p = vec3(cos(lat)*sin(lon),sin(lat),cos(lat)*cos(lon));
  float continental = texture2D(land,vec2(seed.x,.5+lat*2./TAU)).r;
  vec3 color = mix(blue, mint, .5+.5*sin(lon*2.+lat*3.));
  float alpha = .063 + .69*continental;
  float size = 1.38 + continental*.79;
  if (seed.z > .938) {
    float route = floor(seed.y*11.);
    vec3 start = onSphere(vec2(-75.16,39.95));
    vec3 end = onSphere(vec2(-118.+route*13.8, 14.+44.*sin(3.6*route)));
    float v = seed.x;
    p = normalize(mix(start,end,v))*(1.+.29*sin(v*3.14159));
    float pulse = exp(-56.*abs(v-fract(.29*t+route*.72)));
    size = 1.62+2.8*pulse;
    alpha = .61+.39*pulse;
    color = gold + pulse*vec3(.0,.4,.6);
  }
  p.xz = rot(-.83+.52*sin(.23*t))*p.xz;
  p.yz = rot(.28)*p.yz;
  p.xy = rot(-.18)*p.xy;
  float limb = exp(-abs(p.z-.19)*19.);
  alpha *= .035+.965*smoothstep(-.15,.19,p.z);
  return Point(p*1.77, color+.38*limb, alpha+.22*limb, size+.92*limb);
}

void main() {
  vec3 seed = position;
  int i = int(min(floor(phase),2.));
  float u = phase-float(i);
  // A short stagger prevents a solid flash when the points cross paths.
  float k = smoothstep(.14*seed.z, .86+.14*seed.z, u);
  Point a;
  Point b;
  if (i == 0) { a = current(seed); b = pair(seed); }
  else if (i == 1) { a = pair(seed); b = shears(seed); }
  else { a = shears(seed); b = globe(seed); }
  vec3 p = mix(a.pos,b.pos,k);
  float flight = 4.*k*(1.-k);
  p += flight*.73*vec3(sin(seed.y*TAU),cos(seed.x*TAU),sin(seed.z*TAU));
  p.xy = rot(flight*(seed.z-.45)*1.7)*p.xy;
  float mote = step(.978,seed.z);
  p += mote*.54*vec3(cos(seed.x*91.+.37*t),sin(seed.y*163.+.33*t),sin(seed.x*99.));
  vec4 eye = modelViewMatrix * vec4(p,1.);
  vec2 delta = eye.xy-pointer;
  float kick = exp(-dot(delta,delta)*4.5);
  eye.xy += delta*kick*.47;
  float depth = smoothstep(-1.45,1.25,eye.z+9.);
  float spark = pow(fract(seed.z*37.),64.);
  float size = (mix(a.size,b.size,k)+spark*2.48) * pixels/720.;
  float diameter = size*9./-eye.z;
  gl_PointSize = max(1.,diameter);
  gl_Position = projectionMatrix*eye;
  tint = mix(a.color,b.color,k) + .2*kick + .3*spark;
  opacity = mix(a.light,b.light,k) * (.44+.66*depth) * min(1.,diameter);
  opacity *= (1.-.38*mote) * (1.-.28*flight);
}
