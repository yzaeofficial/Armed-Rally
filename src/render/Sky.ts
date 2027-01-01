import * as THREE from "three";

const SKY_VERTEX = `
varying vec3 vWorldPosition;
void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPosition.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;
const SKY_FRAGMENT = `
varying vec3 vWorldPosition;
void main() {
  float height = normalize(vWorldPosition).y;
  vec3 horizon = vec3(0.95, 0.57, 0.34);
  vec3 middle = vec3(0.62, 0.42, 0.32);
  vec3 zenith = vec3(0.22, 0.39, 0.53);
  float lowBlend = smoothstep(-0.06, 0.22, height);
  float highBlend = smoothstep(0.24, 0.86, height);
  vec3 lowColor = mix(horizon, middle, lowBlend);
  vec3 color = mix(lowColor, zenith, highBlend);
  gl_FragColor = vec4(color, 1.0);
}
`;

export function addGoldenHourSky(scene: THREE.Scene): THREE.Mesh {
  const geometry = new THREE.SphereGeometry(220, 32, 18);
  const material = new THREE.ShaderMaterial({
    vertexShader: SKY_VERTEX,
    fragmentShader: SKY_FRAGMENT,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false
  });
  const sky = new THREE.Mesh(geometry, material);
  sky.name = "procedural-golden-hour-sky";
  sky.frustumCulled = false;
  sky.renderOrder = -100;
  scene.add(sky);
  return sky;
}
