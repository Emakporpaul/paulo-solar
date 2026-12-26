import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const $ = id => document.getElementById(id);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 2000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
document.body.prepend(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const dot = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(16, 16, 14, 0, 6.283);
  g.fill();
  return new THREE.CanvasTexture(c);
})();

// A cloud of glowing dots. half: 1 = top dome, -1 = bottom dome, 0 = full sphere
function cloud(radius, color, count, half = 0, spread = 0.06) {
  const pos = [], col = [], base = new THREE.Color(color);
  for (let i = 0; i < count; i++) {
    const v = new THREE.Vector3().randomDirection();
    if (half) v.y = Math.abs(v.y) * half;
    v.multiplyScalar(radius * (1 + (Math.random() - 0.5) * spread));
    pos.push(v.x, v.y, v.z);
    const c = base.clone().offsetHSL((Math.random() - 0.5) * 0.04, 0, (Math.random() - 0.5) * 0.3);
    col.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({
    size: 0.18, map: dot, alphaTest: 0.05, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
}
const stars = cloud(400, 0x8899ff, 2500, 0, 0.9);
stars.material.size = 1;
scene.add(stars);

// Planet rows: name, size, color, distance, speed, fact
const planets = [
  ['Sun', 3, 0xffb830, 0, 0, 'A star holding more than 99% of the solar system’s mass.'],
  ['Mercury', .5, 0xbbb3aa, 5, .02, 'A year here lasts only 88 Earth days.'],
  ['Venus', .9, 0xf2c56b, 7, .015, 'The hottest planet, under thick clouds.'],
  ['Earth', 1, 0x3fa9ff, 10, .012, 'The only world known to have life.'],
  ['Mars', .7, 0xff6a45, 13, .01, 'Home to Olympus Mons, a giant volcano.'],
  ['Jupiter', 2.2, 0xe0a875, 18, .006, 'Its Great Red Spot is a storm wider than Earth.'],
  ['Saturn', 1.8, 0xf5dc95, 24, .004, 'Its rings are mostly chunks of ice.'],
  ['Uranus', 1.3, 0x72e6e0, 29, .003, 'It spins tipped on its side.'],
  ['Neptune', 1.3, 0x5577ff, 33, .002, 'Winds here are the fastest of any planet.']
];
// Layer rows: name, size, color, dome, exploded position, fact
const earth = [
  ['Inner core', 1.6, 0xffffff, 0, [-11, 0, 0], 'A solid ball of mostly iron and nickel.'],
  ['Outer core', 3, 0xffd166, 0, [-5, 0, 0], 'Liquid metal whose motion makes Earth’s magnetic field.'],
  ['Mantle', 5.6, 0xff7a3d, 0, [5, 0, 0], 'Hot solid rock that creeps very slowly.'],
  ['Northern crust', 6.2, 0x3fa9ff, 1, [0, 6, 0], 'The thin rocky shell we live on.'],
  ['Southern crust', 6.2, 0x3fd9a0, -1, [0, -6, 0], 'Ocean crust is thinner and denser than continental crust.']
];
const sun = [
  ['Core', 1.8, 0xffffff, 0, [-11, 0, 0], 'Hydrogen fuses into helium here.'],
  ['Radiative zone', 3.4, 0xffe27a, 0, [-4.5, 0, 0], 'Energy takes many thousands of years to cross it.'],
  ['Convective zone', 5.4, 0xff9a30, 0, [5, 0, 0], 'Hot gas rises, cools and sinks.'],
  ['Upper surface', 6, 0xff5a36, 1, [0, 6, 0], 'The visible surface is about 5,500 °C.'],
  ['Lower surface', 6, 0xff5a36, -1, [0, -6, 0], 'Sunspots are cooler, darker patches on the surface.']
];
// Custom shapes: a spiral arm or a flat ring of dots
function shaped(color, count, point, anchor) {
  const mesh = cloud(1, color, count);
  const pos = mesh.geometry.attributes.position;
  for (let i = 0; i < count; i++) pos.setXYZ(i, ...point(Math.random()));
  mesh.userData.anchor = new THREE.Vector3(...anchor);
  return mesh;
}
const jitter = n => (Math.random() - 0.5) * n;
const arm = start => color => shaped(color, 9000, t => {
  const a = start + t * 7, r = 1.5 + t * 16, w = 0.4 + t * 1.4;
  return [Math.cos(a) * r + jitter(w) * Math.random() * 2, jitter(0.6), Math.sin(a) * r + jitter(w) * Math.random() * 2];
}, [Math.cos(start + 3) * 11, 0, Math.sin(start + 3) * 11]);
const disc = (inner, outer, anchor) => color => shaped(color, 5000, t => {
  const a = Math.random() * 6.283, r = inner + t * t * (outer - inner);
  return [Math.cos(a) * r, jitter(0.3), Math.sin(a) * r];
}, anchor);
const jets = color => shaped(color, 2500, t => {
  const y = (Math.random() < 0.5 ? -1 : 1) * (3 + t * 13);
  return [jitter(t * 2.5), y, jitter(t * 2.5)];
}, [0, 11, 0]);

const galaxy = [
  ['Galactic bulge', 3, 0xffe2a8, 0, [0, 5, 0], 'A crowded centre of mostly older stars.'],
  ['Perseus Arm', 1, 0x8fb4ff, arm(0), [4, 0, 0], 'One of the major spiral arms, rich in young stars.'],
  ['Sagittarius Arm', 1, 0xff8fd0, arm(2.09), [-4, 0, 2], 'Full of glowing gas where stars are born.'],
  ['Scutum-Centaurus Arm', 1, 0x7ff0da, arm(4.19), [0, 0, -5], 'A major arm starting near the end of the central bar.']
];
const hole = [
  ['Event horizon', 2.4, 0x5b2a8c, 0, [0, 0, 0], 'The boundary past which not even light escapes.'],
  ['Photon ring', 1, 0xffffff, disc(2.8, 3.3, [-3, 0, 0]), [0, 4, 0], 'Light bent into loops by extreme gravity.'],
  ['Accretion disc', 1, 0xff8a3d, disc(3.8, 14, [8, 0, 0]), [0, -4, 0], 'Infalling gas heated until it shines.'],
  ['Jets', 1, 0x66aaff, jets, [7, 0, 0], 'Some black holes fire beams of particles from their poles.']
];
const worlds = { 'Solar system': planets, 'Inside Earth': earth, 'Inside the Sun': sun,
  'Milky Way': galaxy, 'Black hole': hole };
for (let i = 0; i < 12; i++) {
  const cluster = cloud(0.45, 0xffe6b0, 90, 0, 1.5);
  cluster.position.randomDirection().multiplyScalar(14 + Math.random() * 8);
  cluster.position.y *= 0.3;
  (scene.userData.clusters ||= []).push(cluster);
  scene.add(cluster);
}
const rings = planets.slice(1).map(p => {
  const pts = new THREE.EllipseCurve(0, 0, p[3], p[3]).getPoints(128).map(v => new THREE.Vector3(v.x, 0, v.y));
  const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: 0x6677cc, transparent: true, opacity: 0.25 }));
  scene.add(line);
  return line;
});
const names = Object.keys(worlds);

let parts = [], current = 0, target = 0, amount = 0, focus = null, orbit = false;

function load(i) {
  stopTour();
  parts.forEach(p => { scene.remove(p.mesh); p.label.remove(); });
  current = i;
  orbit = i === 0;
  parts = worlds[names[i]].map(row => {
    const [name, size, color] = row;
    const mesh = typeof row[3] === 'function' && !orbit ? row[3](color)
      : cloud(size, color, Math.round(900 + size * 700), orbit ? 0 : row[3]);
    if (name === 'Saturn') {
      const ring = cloud(3.2, 0xd8c08a, 1800, 0, 0.35);
      ring.geometry.scale(1, 0.03, 1);
      ring.rotation.z = 0.35;
      mesh.add(ring);
    }
    mesh.position.randomDirection().multiplyScalar(60); // dots fly in
    scene.add(mesh);
    const label = document.createElement('button');
    label.textContent = name;
    $('labels').appendChild(label);
    const part = { name, mesh, label, fact: row[5], size,
      distance: row[3], speed: row[4], out: row[4], angle: Math.random() * 6.28 };
    label.onclick = () => select(part);
    return part;
  });
  camera.position.set(0, orbit ? 32 : 6, orbit ? 52 : 34);
  controls.target.set(0, 0, 0);
  rings.forEach(r => r.visible = orbit);
  scene.userData.clusters.forEach(x => x.visible = names[i] === 'Milky Way');
  $('title').textContent = names[i];
  [...$('models').children].forEach((b, n) => b.classList.toggle('on', n === i));
  setExplode(0);
  select(null);
}

function select(p) {
  focus = p;
  $('info').innerHTML = p ? `<b>${p.name}</b>${p.fact}` : 'Pick a label to learn about it.';
  if (p && !orbit) setExplode(1);
}

function setExplode(v) {
  target = Math.min(1, Math.max(0, v));
  $('explode').value = target * 100;
}

let step = -1, timer;
function nextStop() {
  if (++step >= parts.length) {
    if (current === names.length - 1) return stopTour();
    load(current + 1);
    step = 0;
    $('tour').textContent = 'Stop tour';
  }
  select(parts[step]);
  $('caption').textContent = parts[step].fact;
  timer = setTimeout(nextStop, 5000);
}
function stopTour() {
  clearTimeout(timer);
  step = -1;
  $('caption').textContent = '';
  $('tour').textContent = 'Start tour';
}
function toggleTour() {
  if (step >= 0) { stopTour(); select(null); controls.target.set(0, 0, 0); return; }
  $('tour').textContent = 'Stop tour';
  nextStop();
}

// Music from music.mp3, placed next to index.html
const music = new Audio('music.mp3');
music.loop = true;
music.volume = 0.5;
// Plays music.mp3 if it can; otherwise a Jingle Bells chime made by the code
let fileFailed = false, chime = null, audio;
const label = on => $('sound').textContent = on ? '🔊 Sound on' : '🔇 Sound off';
const E = 329.6, F = 349.2, G = 392, C = 261.6, D = 293.7;
const tune = [[E,1],[E,1],[E,2],[E,1],[E,1],[E,2],[E,1],[G,1],[C,1.5],[D,.5],[E,4],
  [F,1],[F,1],[F,1.5],[F,.5],[F,1],[E,1],[E,1],[E,.5],[E,.5],[E,1],[D,1],[D,1],[E,1],[D,2],[G,2]];

function startChime() {
  audio ||= new AudioContext();
  audio.resume();
  let i = 0;
  (function next() {
    const [freq, beats] = tune[i++ % tune.length];
    const now = audio.currentTime;
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq * 2;
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + beats * 0.3);
    osc.connect(gain).connect(audio.destination);
    osc.start(now);
    osc.stop(now + beats * 0.3);
    chime = setTimeout(next, beats * 250);
  })();
  label(true);
}

function toggleSound() {
  if (chime) { clearTimeout(chime); chime = null; return label(false); }
  if (!music.paused) return music.pause();
  if (fileFailed) return startChime();
  music.play().catch(err => {
    console.error(err);
    fileFailed = true;
    if (!chime) startChime();
  });
}
music.onplay = () => label(true);
music.onpause = () => label(false);
music.onerror = () => fileFailed = true;

$('prev').onclick = () => load((current + names.length - 1) % names.length);
$('next').onclick = () => load((current + 1) % names.length);

names.forEach((n, i) => {
  const b = document.createElement('button');
  b.textContent = n;
  b.onclick = () => load(i);
  $('models').appendChild(b);
});
$('tour').onclick = toggleTour;
$('sound').onclick = toggleSound;
$('explode').oninput = e => setExplode(e.target.value / 100);
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 't') toggleTour();
  if (k === 'm') toggleSound();
  if ('12345'.includes(k)) load(k - 1);
});
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

const screenPos = mesh => {
  mesh.updateMatrixWorld();
  const v = mesh.localToWorld((mesh.userData.anchor || new THREE.Vector3()).clone()).project(camera);
  return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, v.z];
};

load(0);
renderer.setAnimationLoop(() => {
  amount += (target - amount) * 0.07;
  for (const p of parts) {
    let goal;
    if (orbit) {
      p.angle += p.speed * (step >= 0 ? 0.15 : 0.5);
      const d = p.distance * (1 + amount * 0.6);
      goal = new THREE.Vector3(Math.cos(p.angle) * d, p.distance ? Math.sin(p.distance) * amount * 7 : 0, Math.sin(p.angle) * d);
    } else goal = new THREE.Vector3(...p.out).multiplyScalar(amount);
    p.mesh.position.lerp(goal, 0.09);
    p.mesh.rotation.y += 0.003;
    p.mesh.scale.lerp(new THREE.Vector3().setScalar(p === focus ? 1.3 : 1), 0.1);
    const [x, y, z] = screenPos(p.mesh);
    p.label.style.display = (orbit || amount > 0.3) && z < 1 ? '' : 'none';
    p.label.style.left = x + 'px';
    p.label.style.top = y + 'px';
    p.label.classList.toggle('on', p === focus);
  }
  rings.forEach(r => r.scale.setScalar(1 + amount * 0.6));
  if (focus && orbit) controls.target.lerp(focus.mesh.position, 0.05);
  $('explodeBar').style.width = $('explodeText').textContent = Math.round(amount * 100) + '%';
  stars.rotation.y += 0.0002;
  controls.update();
  renderer.render(scene, camera);
});

// ---------- Hand control ----------
let lastPeace = 0, lastSpan = 0;

function gestures(hands) {
  $('cursor').style.display = 'none';
  if (!hands.length) return $('gesture').textContent = 'Show your hand';
  if (hands.length === 2) {
    const span = Math.hypot(hands[0][0].x - hands[1][0].x, hands[0][0].y - hands[1][0].y);
    if (lastSpan) camera.position.sub(controls.target).multiplyScalar(lastSpan / span)
      .clampLength(12, 120).add(controls.target);
    lastSpan = span;
    return $('gesture').textContent = 'Two hands: zoom';
  }
  lastSpan = 0;
  const h = hands[0];
  const dist = (a, b) => Math.hypot(h[a].x - h[b].x, h[a].y - h[b].y);
  const [index, middle, ring, little] = [8, 12, 16, 20].map(t => dist(0, t) > dist(0, t - 2) * 1.15);
  const pinch = dist(4, 8) / dist(0, 9) < 0.35 && dist(0, 8) / dist(0, 9) > 1.2;

  if (index && middle && !ring && !little) {
    if (performance.now() - lastPeace > 2000) load((current + 1) % names.length);
    lastPeace = performance.now();
    return $('gesture').textContent = 'Peace: next world';
  }
  if (pinch || (index && !middle && !ring && !little)) {
    const x = (1 - h[8].x) * innerWidth, y = h[8].y * innerHeight;
    Object.assign($('cursor').style, { display: 'block', left: x + 'px', top: y + 'px' });
    const near = parts.find(p => { const [px, py] = screenPos(p.mesh); return Math.hypot(px - x, py - y) < 60; });
    if (near && near !== focus) select(near);
    return $('gesture').textContent = pinch ? 'Pinch: focus' : 'Pointing';
  }
  const reach = (dist(0, 8) + dist(0, 12) + dist(0, 16) + dist(0, 20)) / 4;
  const open = Math.min(1, Math.max(0, (reach / dist(0, 9) - 1) / 0.9));
  setExplode(open);
  $('openBar').style.width = $('openText').textContent = Math.round(open * 100) + '%';
  if (open < 0.1 && focus) { select(null); controls.target.set(0, 0, 0); }
  const tilt = Math.atan2(h[0].x - h[9].x, h[0].y - h[9].y);
  if (Math.abs(tilt) > 0.35) camera.position.applyAxisAngle(camera.up, tilt * 0.03);
  $('gesture').textContent = `Hand open ${Math.round(open * 100)}%`;
}

async function startCamera() {
  $('gesture').textContent = 'Loading hand tracking...';
  try {
    const { FilesetResolver, HandLandmarker } = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs');
    const files = await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
    const detector = await HandLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task' },
      runningMode: 'VIDEO', numHands: 2 });
    const video = $('video');
    video.srcObject = await navigator.mediaDevices.getUserMedia({ video: true });
    await video.play();
    (function detect() {
      gestures(detector.detectForVideo(video, performance.now()).landmarks);
      requestAnimationFrame(detect);
    })();
  } catch (err) {
    console.error(err);
    $('gesture').textContent = 'Camera could not start. Allow camera access and reload.';
  }
}

function enter(useCamera) {
  $('intro').remove();
  toggleSound();
  load(0); // replay the fly-in
  if (useCamera) startCamera();
}
$('withCam').onclick = () => enter(true);
$('noCam').onclick = () => enter(false);