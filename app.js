import * as THREE from 'https://unpkg.com/three@0.163.0/build/three.module.js';

const missionConfigs = [
  { name: 'Desert Contact', color: 0xc2a36b, fog: 0xd9be87 },
  { name: 'London Safehouse', color: 0x61707f, fog: 0x8a99a8 },
  { name: 'Moscow Endgame', color: 0x8ea4ba, fog: 0xa9bfd8 },
];

const hud = {
  missionName: document.getElementById('missionName'),
  health: document.getElementById('health'),
  bandages: document.getElementById('bandages'),
  armor: document.getElementById('armor'),
  enemiesLeft: document.getElementById('enemiesLeft'),
};
const menu = document.getElementById('menu');
const message = document.getElementById('message');
const startBtn = document.getElementById('startBtn');
const nextMissionBtn = document.getElementById('nextMissionBtn');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 400);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight(0xffffff, 0x333333, 1.1);
scene.add(hemi);
const dir = new THREE.DirectionalLight(0xffffff, 0.8);
dir.position.set(7, 14, 10);
scene.add(dir);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(180, 180),
  new THREE.MeshStandardMaterial({ color: 0x6b6f73 })
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

let missionIndex = 0;
let checkpoint = new THREE.Vector3(0, 1.7, 20);
let health = 100;
let armor = 100;
let bandages = 3;
let dead = false;
let playing = false;
let grenadeCooldown = 0;
let enemyCooldown = 0;

const keys = {};
const enemies = [];

camera.position.copy(checkpoint);

function makeObstacle(x, z, color = 0x8a6440) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 1.2, 1.2),
    new THREE.MeshStandardMaterial({ color })
  );
  mesh.position.set(x, 0.6, z);
  scene.add(mesh);
}

for (let i = 0; i < 14; i += 1) {
  makeObstacle((Math.random() - 0.5) * 70, (Math.random() - 0.5) * 70, 0x8f7e6d);
}

function spawnEnemies(count = 8) {
  enemies.splice(0, enemies.length).forEach((e) => scene.remove(e.mesh));
  for (let i = 0; i < count; i += 1) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1.8, 1),
      new THREE.MeshStandardMaterial({ color: 0x7a1010 })
    );
    mesh.position.set((Math.random() - 0.5) * 80, 0.9, -15 - Math.random() * 60);
    scene.add(mesh);
    enemies.push({ mesh, hp: 100, alive: true });
  }
  updateHud();
}

function updateHud() {
  hud.missionName.textContent = missionConfigs[missionIndex].name;
  hud.health.textContent = Math.max(0, Math.round(health));
  hud.bandages.textContent = bandages;
  hud.armor.textContent = Math.max(0, Math.round(armor));
  hud.enemiesLeft.textContent = enemies.filter((e) => e.alive).length;
}

function setMission(index) {
  missionIndex = (index + missionConfigs.length) % missionConfigs.length;
  const cfg = missionConfigs[missionIndex];
  scene.background = new THREE.Color(cfg.color);
  scene.fog = new THREE.Fog(cfg.fog, 20, 150);
  floor.material.color.setHex(cfg.color - 0x222222);
  checkpoint = new THREE.Vector3(0, 1.7, 20);
  camera.position.copy(checkpoint);
  health = 100;
  armor = 100;
  bandages = 3;
  dead = false;
  spawnEnemies(8 + missionIndex * 2);
  updateHud();
}

function showMessage(text, stay = false) {
  message.textContent = text;
  message.classList.add('visible');
  if (!stay) {
    setTimeout(() => message.classList.remove('visible'), 1400);
  }
}

const raycaster = new THREE.Raycaster();
function shoot() {
  if (!playing || dead) return;
  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  const aliveMeshes = enemies.filter((e) => e.alive).map((e) => e.mesh);
  const hits = raycaster.intersectObjects(aliveMeshes, false);
  if (!hits.length) return;
  const target = enemies.find((e) => e.mesh === hits[0].object);
  if (!target) return;
  target.hp -= 45;
  target.mesh.material.color.setHex(0xb33);
  if (target.hp <= 0) {
    target.alive = false;
    scene.remove(target.mesh);
  }
  updateHud();
  if (enemies.every((e) => !e.alive)) {
    playing = false;
    showMessage('Mission cleared! Klik "Skift Mission" eller start igen.', true);
    menu.classList.add('visible');
    document.exitPointerLock?.();
  }
}

function throwGrenade() {
  if (!playing || dead || grenadeCooldown > 0) return;
  grenadeCooldown = 3;
  const forward = new THREE.Vector3();
  camera.getWorldDirection(forward);
  const blastPos = camera.position.clone().add(forward.multiplyScalar(10));
  enemies.forEach((e) => {
    if (!e.alive) return;
    const d = e.mesh.position.distanceTo(blastPos);
    if (d < 9) {
      e.hp -= 90 - d * 8;
      if (e.hp <= 0) {
        e.alive = false;
        scene.remove(e.mesh);
      }
    }
  });
  showMessage('Granat kastet');
  updateHud();
}

function useBandage() {
  if (!playing || dead || bandages <= 0 || health >= 100) return;
  bandages -= 1;
  health = Math.min(100, health + 35);
  updateHud();
  showMessage('Bandage brugt');
}

function respawn() {
  dead = false;
  health = 100;
  armor = 100;
  camera.position.copy(checkpoint);
  showMessage('Respawn ved checkpoint');
  updateHud();
}

startBtn.addEventListener('click', () => {
  playing = true;
  dead = false;
  menu.classList.remove('visible');
  renderer.domElement.requestPointerLock();
  setMission(missionIndex);
});

nextMissionBtn.addEventListener('click', () => {
  setMission(missionIndex + 1);
});

window.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === 'b') useBandage();
  if (e.key.toLowerCase() === 'g') throwGrenade();
  if (e.key.toLowerCase() === 'r') respawn();
});
window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});
window.addEventListener('click', shoot);

let yaw = 0;
let pitch = 0;
document.addEventListener('mousemove', (e) => {
  if (document.pointerLockElement !== renderer.domElement || !playing || dead) return;
  yaw -= e.movementX * 0.002;
  pitch -= e.movementY * 0.002;
  pitch = Math.max(-1.2, Math.min(1.2, pitch));
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
});

function applyPlayerMovement(dt) {
  if (!playing || dead) return;
  const speed = 8 * dt;
  const forward = new THREE.Vector3();
  camera.getWorldDirection(forward);
  forward.y = 0;
  forward.normalize();
  const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

  if (keys.w) camera.position.addScaledVector(forward, speed);
  if (keys.s) camera.position.addScaledVector(forward, -speed);
  if (keys.a) camera.position.addScaledVector(right, speed);
  if (keys.d) camera.position.addScaledVector(right, -speed);

  camera.position.y = 1.7;
  camera.position.x = THREE.MathUtils.clamp(camera.position.x, -88, 88);
  camera.position.z = THREE.MathUtils.clamp(camera.position.z, -88, 88);
}

function updateEnemies(dt) {
  if (!playing || dead) return;
  enemyCooldown -= dt;
  enemies.forEach((e) => {
    if (!e.alive) return;
    const dirToPlayer = camera.position.clone().sub(e.mesh.position);
    const dist = dirToPlayer.length();
    dirToPlayer.normalize();

    if (dist > 5) {
      e.mesh.position.addScaledVector(dirToPlayer, dt * (2 + Math.random() * 0.6));
    }
    e.mesh.lookAt(camera.position.x, e.mesh.position.y, camera.position.z);

    if (dist < 14 && enemyCooldown <= 0) {
      const torsoShot = Math.random() > 0.4;
      let damage = 6 + Math.random() * 10;
      if (torsoShot && armor > 0) {
        armor = Math.max(0, armor - damage * 1.2);
        damage *= 0.35;
      }
      health -= damage;
      enemyCooldown = 0.38;
      if (health <= 0) {
        dead = true;
        playing = false;
        menu.classList.add('visible');
        showMessage('Du døde. Tryk R for respawn.', true);
        document.exitPointerLock?.();
      }
      updateHud();
    }
  });
}

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();
  grenadeCooldown = Math.max(0, grenadeCooldown - dt);
  applyPlayerMovement(dt);
  updateEnemies(dt);
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

setMission(0);
updateHud();
animate();
