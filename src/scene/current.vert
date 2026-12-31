// A seed belongs to the same point throughout all seven scenes. Positions are in
// object space, so perspective, drag and parallax also apply during a morph.
uniform float phase, t, homeTime, pixels, formation;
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
  float u = TAU * seed.x + .19*homeTime;
  float v = TAU * seed.y;
  float stray = pow(seed.z, 11.);
  float curl = 3.*u + .38*homeTime + .42*sin(5.*u-.19*homeTime);
  float w = v + u + .65*sin(curl) - .27*homeTime;
  float tube = .57 + .15*cos(3.*v+2.*u+.34*homeTime) + .034*sin(19.*v+1.2*sin(v*7.));
  tube += stray*.42*sin(7.*u+8.*v) + .009*sin(seed.z*83.);
  float r = 1.14 + .22*sin(curl) + tube*cos(w) + .086*sin(5.*w+2.*u);
  float z = .51*cos(2.*u-.29*homeTime) + tube*sin(w) + .16*cos(curl+v) + .12*sin(3.*w);
  vec3 p = vec3(r*cos(u), r*sin(u), z);
  p.xy += .07*vec2(cos(6.*z+.32*homeTime), sin(p.x*4.-homeTime));
  p.xy = rot(.48 - .12*homeTime) * p.xy;
  p.xz = rot(-.35*cos(.26*homeTime)) * p.xz;
  p.yz = rot(-.47 + .18*sin(.32*homeTime)) * p.yz;

  float strand = pow(max(0., cos(v*25.+sin(2.*u+.21*homeTime))),8.);
  float warm = smoothstep(.49,1.,cos(v+.36*sin(curl+.6*homeTime)));
  vec3 color = mix(blue, mint, .5+.5*sin(v-.4));
  color = mix(color, gold, warm) + strand*.35;
  float light = .47+strand*.38;
  float size = 1.78+.77*seed.z+.67*strand;
  // The same seeds that make the finished surface start in loose spiral arms.
  // Inner particles settle first, then the outer spray follows in an arc.
  if (formation < 1.) {
    float distanceOut = sqrt(seed.x);
    float delay = .24*(.6*distanceOut+.4*seed.z);
    float loose = 1.-smoothstep(delay, .76+delay, formation);
    float arm = floor(seed.y*3.);
    float spread = fract(seed.y*3.)-.5;
    float width = .23+1.32*pow(seed.z,3.);
    float angle = (arm/3.)*TAU - 5.2*distanceOut + spread*width + 1.45*formation;
    float radius = .19 + 2.10*distanceOut + .27*sin(37.*v)*width;
    vec3 start = vec3(radius*cos(angle), radius*sin(angle), spread+.54*sin(3.*angle));
    start.yz = rot(-.72)*start.yz;
    start.xy = rot(.51)*start.xy;
    p = mix(p,start,loose);
    p.xy = rot(-1.48*loose)*p.xy;
    light *= 1.-.14*loose;
    size *= 1.-.13*loose;
  }
  return Point(.96*p, color, light, size);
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

// A commuter rail car. The moving sleepers, rotating wheels and light
// passing across the glass use the same longitudinal speed.
float panel(vec2 p, vec2 halfSize, float radius) {
  vec2 q = abs(p) - halfSize + radius;
  return min(max(q.x, q.y), 0.) + length(max(q, 0.)) - radius;
}

Point train(vec3 seed) {
  float part = seed.x;
  float u = seed.y, v = fract(seed.z + 71.*part);
  float side = fract(part * 127.) < .5 ? -1. : 1.;
  float travel = 1.24*t;
  vec3 p, normal = vec3(0.);
  vec3 color = ice;
  float light = .32, size = 1.82;
  float front = 1.62, back = -3.97;
  if (part < .22) {
    // Rounded cab, split windshield, destination sign and running lights.
    float x = (2.*u-1.)*.756, y = mix(-.60,.97,v);
    vec2 xy = vec2(abs(x), y);
    float body = panel(xy - vec2(0.,.185), vec2(.75,.785), .215);
    float glass = panel(xy - vec2(.33,.324), vec2(.299,.279), .07);
    float signBox = panel(xy - vec2(0.,.746), vec2(.4,.075), .032);
    float lamp = length(xy-vec2(.50,-.315));
    p = vec3(x,y,front - .105*x*x - .19*max(.0,y));
    normal.z = 1.;
    color = mix(blue,ice,.55+.4*y);
    light = .245 + .42*step(-.021,body);
    if (y < -.43) { light = .1; color = blue; }
    if (abs(y+.086) < .064) { color = mint; light = .38; }
    if (glass < .017) {
      light = abs(glass) < .018 ? .5 : .018+.115*pow(.5+.5*cos(16.*(x-y*.48)+travel*3.),8.);
      color = glass < -.018 ? blue : mint;
    }
    if (signBox < .012) {
      color = gold;
      light = signBox < -.019 ? .72 : .1;
    }
    if (lamp < .13) {
      light = lamp < .086 ? 1. : .026;
      color = lamp < .054 ? vec3(1.,.95,.66) : gold;
      size = lamp < .086 ? 3.8 : 1.5;
    }
    if (body > .0) light = .0;
  } else if (part < .59) {
    // A pair of sliding doors at either end and six recessed passenger windows.
    float z = mix(back,front-.06,u), y = mix(-.53,.78,v);
    float inset = min(z-back,front-.06-z);
    bool door = inset < .87;
    float q = door ? inset-.47 : mod(inset-.87,.62)-.31;
    float win = panel(vec2(q,y-.321),vec2(door ? .218 : .245,.243),.045);
    p = vec3(.75*side,y,z-.19*max(.0,y)*step(.9,u));
    normal.x = side;
    float scan = pow(.5+.5*cos(2.24*z-2.24*travel),10.);
    color = mix(blue,ice,.46+.32*scan);
    light = .59+.28*scan;
    size = 2.13;
    if (y < -.18) light *= .48+.32*cos(124.*y);
    if (abs(y+.086) < .064) { color = mint; light = .64; }
    if (abs(y-.68) < .022) { color = gold; light = .72; }
    if (win < .0) {
      color = mix(gold,ice,step(.3,scan));
      light = win > -.025 ? .72 : .05 + .29*scan;
    }
    if (door && (abs(q)<.014 || abs(q)>.31)) light *= .08;
    if (door && abs(abs(q)-.31)<.014) { light = .82; color = ice; }
  } else if (part < .72) {
    float x = u*2.-1.;
    p = vec3(.75*x, .77+.20*sqrt(max(0.,1.-x*x)), mix(back,front-.193,v));
    normal = vec3(x*.5,1.,0.);
    color = mix(blue,mint,.5+.4*x);
    light = .24+.48*pow(.5+.5*cos(42.*x),7.);
    size = 2.14;
    if (abs(x) > .965) { color = ice; light = .93; }
    if (abs(x)<.27 && abs(v-.5)<.3) {
      p.y += .065;
      color = ice;
      light = .47+.28*cos(v*241.);
    }
  } else if (part < .83) {
    // Two bogies, each with two axles and bright wheel rims.
    float axle = floor(u*4.);
    float z = (axle<2. ? .44 : -3.44) + .54*mod(axle,2.);
    float angle = fract(u*4.)*TAU - travel/.216;
    float r = .216*sqrt(v);
    p = vec3(.595*side,-.74+r*sin(angle),z+r*cos(angle));
    normal.x = side;
    color = mix(blue,ice,.72);
    light = r>.19 || r<.057 ? .62 : .066;
    light += .19*pow(.5+.5*cos(angle*8.+8.*travel/.216),8.);
  } else if (part < .96) {
    // Twin rails and receding sleepers.
    float z = 9.*fract(u+travel/9.)-6.22;
    if (part < .908) {
      p = vec3(side*(.596+.04*(v-.5)),-.96+.02*sin(82.*v),z);
      color = mix(mint,ice,v);
      light = .78;
    } else {
      z = floor(u*20.)*.45 + mod(travel,.45) - 6.22;
      p = vec3((v-.5)*1.86,-1.013,z);
      color = mix(blue,gold,.66);
      light = .74;
    }
    light *= smoothstep(-5.28,-3.,z)*(1.-smoothstep(2.03,2.68,z));
  } else {
    p = vec3(.66*(2.*u-1.),mix(-.68,-.528,v),front+.012);
    color = mix(blue,ice,.38);
    light = .103+.24*step(.91,v);
  }
  float yaw = .608+.062*sin(.48*t);
  float tilt = .31+.032*sin(.56*t);
  vec3 center = vec3(-.08,.045,0.);
  // Additive points do not write depth. For the track and wheels, intersect
  // the sight line with the car in local space, including while dragging.
  if (part >= .72 && part < .96) {
    vec3 camera = cameraPosition * mat3(modelMatrix) - center;
    camera.yz = rot(-tilt)*camera.yz;
    camera.xz = rot(-yaw)*camera.xz;
    vec3 direction = camera - p;
    vec3 nearCorner = (vec3(-.747,-.61,back)-p) / direction;
    vec3 farCorner = (vec3(.747,.80,front)-p) / direction;
    vec3 enter = min(nearCorner,farCorner), exitAt = max(nearCorner,farCorner);
    if (max(max(enter.x,enter.y),max(enter.z,0.)) < min(min(exitAt.x,exitAt.y),exitAt.z))
      light *= .012;
  }
  p.xz = rot(yaw)*p.xz;
  p.yz = rot(tilt)*p.yz;
  normal.xz = rot(yaw)*normal.xz;
  normal.yz = rot(tilt)*normal.yz;
  vec3 n = mat3(modelViewMatrix)*normal;
  vec3 eye = (modelViewMatrix*vec4(p,1.)).xyz;
  if (dot(n,eye) > .01) light *= .035;
  return Point(p + center,color,light,size);
}

// A graduation cap seen from slightly above: a woven board over an open
// skullcap, with a gold tassel that swings from the edge.
Point mortarboard(vec3 seed) {
  const float HALF = 1.42, TOP = .50;
  float part = seed.x;
  float u = seed.y, v = fract(seed.z + 71.*part), w = fract(part*397.);
  float yaw = .785 + .16*sin(.41*t), tilt = .56 + .05*sin(.53*t);
  vec3 p, color;
  float light, size = 1.5 + .6*v;
  bool under = false;
  if (part < .56) {
    // Threads run both ways across the board, with a glint that sweeps over it.
    float thread = (floor(v*54.)+.5)/54. + .003*(w-.5);
    vec2 q = 2.*(w < .5 ? vec2(u,thread) : vec2(thread,u)) - 1.;
    p = vec3(HALF*q.x, TOP, HALF*q.y);
    float glint = exp(-11.*abs(q.x+q.y-2.9*sin(.55*t)));
    color = mix(blue, mint, .5+.32*(q.x-q.y)) + .25*glint;
    light = .25 + .27*glint;
  } else if (part < .64) {
    // A bright rim with a little thickness.
    float e = 4.*u, l = 2.*fract(e)-1.;
    vec2 q = e < 1. ? vec2(l,1.) : e < 2. ? vec2(l,-1.) : e < 3. ? vec2(1.,l) : vec2(-1.,l);
    under = v > .6;
    p = vec3(HALF*q.x, under ? TOP-.09 : TOP, HALF*q.y);
    color = mix(mint, ice, .5+.5*sin(3.*l+t));
    light = under ? .24 : .40;
  } else if (part < .93) {
    // The skullcap dips toward the front and the back.
    float a = TAU*u, band = (floor(v*26.)+.5)/26.;
    float low = -.50 - .13*cos(2.*a);
    p = vec3(.95*sin(a+.785), mix(TOP-.05,low,band), .95*cos(a+.785));
    color = mix(mint, blue, .15+.85*band);
    light = .20 + .17*pow(.5+.5*cos(a*2.-.7*t),4.) + .30*step(.96,band);
    under = true;
  } else {
    // Button, cord, knot and fringe.
    float q = (part-.93)/.07, a = TAU*v;
    vec3 hook = vec3(HALF, TOP+.02, .22*HALF);
    color = mix(gold, vec3(1.,.80,.46), w);
    size = 1.45;
    if (q < .09) {
      float r = .105*sqrt(u);
      p = vec3(r*cos(a), TOP+.06-2.*r*r, r*sin(a));
      light = .30;
    } else if (q < .22) {
      p = mix(vec3(0.,TOP+.05,0.), hook, u) + .019*vec3(0.,cos(a),sin(a));
      light = .36;
    } else {
      float drop = .72*u, r = .016;
      light = .32;
      if (q > .40) {
        // Strands of the fringe hang straight and fan out a little.
        drop = .84+.55*u;
        r = .042+.10*u;
        a = (floor(v*17.)+.5)/17.*TAU;
        light = .27*(1.-.45*u);
      } else if (q > .31) {
        drop = .71+.13*u;
        r = .066*sin(3.14159*mix(.14,.86,u));
        light = .22;
      }
      p = vec3(r*cos(a), -drop, r*sin(a));
      p.xy = rot(.13*sin(1.55*t)*(.6+.4*drop))*p.xy;
      p.yz = rot(.09*sin(1.21*t))*p.yz;
      p += hook;
    }
  }
  vec3 center = vec3(0.,.06,0.);
  if (under) {
    // The board hides what is behind it, from any angle it is dragged to.
    vec3 camera = cameraPosition * mat3(modelMatrix) - center;
    camera.xy = rot(.13)*camera.xy;
    camera.yz = rot(-tilt)*camera.yz;
    camera.xz = rot(-yaw)*camera.xz;
    float hit = (TOP-p.y) / (camera.y-p.y);
    vec3 at = p + hit*(camera-p);
    if (hit > .002 && hit < 1. && max(abs(at.x),abs(at.z)) < HALF) light *= .04;
    // The far wall of the skullcap only shows faintly.
    else if (part >= .64 && dot(p.xz,camera.xz-p.xz) < 0.) light *= .2;
  }
  p.xz = rot(yaw)*p.xz;
  p.yz = rot(tilt)*p.yz;
  p.xy = rot(-.13)*p.xy;
  return Point(p + center, color, light, size);
}

// One beat of an electrocardiogram, drawn from left to right.
const vec2 PULSE[16] = vec2[16](
  vec2(-2.145,-.080), vec2(-.990,-.080), vec2(-.858,.012), vec2(-.726,-.080),
  vec2(-.389,-.080), vec2(-.271,-.232), vec2(-.106,.554), vec2(.079,-.667),
  vec2(.238,.072), vec2(.356,-.080), vec2(.647,-.080), vec2(.726,.045),
  vec2(.812,.085), vec2(.898,.045), vec2(.977,-.080), vec2(2.145,-.080)
);

// A beating heart of nested outlines, crossed by a gold pulse.
Point heart(vec3 seed) {
  float beat = fract(t*.42);
  vec3 p, color;
  float light, size;
  if (seed.z < .12) {
    // Spread the points evenly along the line, so its steep strokes stay solid.
    float total = 0.;
    for (int i = 1; i < 16; i++) total += distance(PULSE[i-1], PULSE[i]);
    float left = seed.x*total;
    vec2 q = PULSE[0];
    for (int i = 1; i < 16; i++) {
      float span = distance(PULSE[i-1], PULSE[i]);
      if (left >= 0.) q = mix(PULSE[i-1], PULSE[i], min(1.,left/span));
      left -= span;
    }
    float a = TAU*seed.y;
    p = vec3(q, .80) + .013*vec3(0.,sin(a),cos(a));
    float glow = exp(-13.*fract(beat-seed.x));
    color = gold + glow*vec3(.0,.40,.62);
    light = (.30+.42*glow) * (1.-smoothstep(1.5,2.12,abs(q.x)));
    size = 1.5 + 1.5*glow;
  } else {
    float f = (seed.z-.12)/.88, w = fract(f*37.);
    float a = TAU*seed.x, s = sin(a);
    // Shells close up toward the rim, like contours on a rounded solid.
    float ring = (floor(sqrt(seed.y)*24.)+.5+.16*(f-.5))/24.;
    vec2 q = vec2(16.*s*s*s, 13.*cos(a)-5.*cos(2.*a)-2.*cos(3.*a)-cos(4.*a)+2.3)/16.;
    vec2 slope = vec2(3.*s*s*cos(a), (-13.*s+10.*sin(2.*a)+6.*sin(3.*a)+4.*sin(4.*a))/16.);
    float side = w < .74 ? 1. : -1.;
    p = vec3(q*ring*1.66, side*.74*sqrt(max(0.,1.-ring*ring)));
    float wave = exp(-9.*abs(ring-1.15*fract(beat+.84)));
    color = mix(blue, mint, clamp(.56+.42*p.y+.12*p.x,0.,1.));
    color = mix(color, vec3(1.,.72,.40), .62*smoothstep(.7,2.3,p.x+p.y));
    light = (.21 + .25*pow(ring,6.) + .19*wave) * (side > 0. ? 1. : .3);
    // Points bunch up at the cleft and the tip, where the outline turns.
    light *= clamp(length(slope)*1.25,.10,1.);
    // A dark channel keeps the pulse readable against the shells.
    float gap = 9.;
    for (int i = 1; i < 16; i++) {
      vec2 along = PULSE[i]-PULSE[i-1], from = p.xy-PULSE[i-1];
      gap = min(gap, length(from-along*clamp(dot(from,along)/dot(along,along),0.,1.)));
    }
    light *= .06+.94*smoothstep(.035,.12,gap);
    size = 1.45 + .75*f + .5*wave;
    vec2 thump = (beat-vec2(.16,.38))*13.;
    p *= 1. + dot(vec2(.05,.026), exp(-thump*thump));
  }
  p.xz = rot(.30*sin(.47*t))*p.xz;
  p.yz = rot(.10)*p.yz;
  p.xy = rot(.05)*p.xy;
  return Point(p, color, light, size);
}

void main() {
  vec3 seed = position;
  int i = int(min(floor(phase),5.));
  float u = phase-float(i);
  // A short stagger prevents a solid flash when the points cross paths.
  float k = smoothstep(.14*seed.z, .86+.14*seed.z, u);
  Point a;
  Point b;
  if (phase == 0.) { a = current(seed); b = a; }
  else if (i == 0) { a = current(seed); b = train(seed); }
  else if (i == 1) { a = train(seed); b = pair(seed); }
  else if (i == 2) { a = pair(seed); b = shears(seed); }
  else if (i == 3) { a = shears(seed); b = globe(seed); }
  else if (i == 4) { a = globe(seed); b = mortarboard(seed); }
  else { a = mortarboard(seed); b = heart(seed); }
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
