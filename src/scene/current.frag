varying vec3 tint;
varying float opacity;

void main() {
  float glow = 1.-smoothstep(.02,.5,length(gl_PointCoord-.5));
  gl_FragColor = vec4(tint,opacity*glow);
}
