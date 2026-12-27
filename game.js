const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB);
scene.fog = new THREE.Fog(0x87CEEB, 20, 120);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xffffff, 0.9);
sunLight.position.set(30, 50, 30);
sunLight.castShadow = true;
scene.add(sunLight);

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 300),
    new THREE.MeshLambertMaterial({ color: 0x5d8233 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const road = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 250),
    new THREE.MeshLambertMaterial({ color: 0x8b5a2b })
);
road.rotation.x = -Math.PI / 2;
road.position.y = 0.05;
scene.add(road);

const farm = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshLambertMaterial({ color: 0x4e342e })
);
farm.rotation.x = -Math.PI / 2;
farm.position.set(28, 0.06, -10);
scene.add(farm);

function addHouse(x, z, color) {
    const house = new THREE.Mesh(
        new THREE.BoxGeometry(8, 5, 8),
        new THREE.MeshLambertMaterial({ color })
    );
    house.position.set(x, 2.5, z);
    scene.add(house);

    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(9, 0.5, 9),
        new THREE.MeshLambertMaterial({ color: 0x3e2723 })
    );
    roof.position.set(x, 5.2, z);
    scene.add(roof);
}
addHouse(-15, -20, 0xffe0b2);
addHouse(-15, -45, 0xffccbc);
addHouse(-15, 15, 0xfff9c4);

function addTree(x, z) {
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.5, 4),
        new THREE.MeshLambertMaterial({ color: 0x5c4033 })
    );
    trunk.position.set(x, 2, z);
    scene.add(trunk);

    const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(2.5, 5, 7),
        new THREE.MeshLambertMaterial({ color: 0x2e7d32 })
    );
    leaves.position.set(x, 5.5, z);
    scene.add(leaves);
}
for (let i = -80; i < 80; i += 25) {
    addTree(10, i);
    addTree(-10, i + 10);
}

const tractor = new THREE.Group();
const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 4), new THREE.MeshLambertMaterial({ color: 0xd32f2f }));
body.position.y = 1.6;
tractor.add(body);

const hood = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1, 2), new THREE.MeshLambertMaterial({ color: 0xb71c1c }));
hood.position.set(0, 2.2, -1);
tractor.add(hood);

const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 2), new THREE.MeshLambertMaterial({ color: 0x212121 }));
canopy.position.set(0, 3.8, 1);
tractor.add(canopy);

const wheelMat = new THREE.MeshLambertMaterial({ color: 0x111111 });
function makeWheel(r, w, x, y, z) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 16), wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, y, z);
    tractor.add(wheel);
    return wheel;
}
const wRearL = makeWheel(1.1, 0.7, -1.4, 1.1, 1.2);
const wRearR = makeWheel(1.1, 0.7, 1.4, 1.1, 1.2);
const wFrontL = makeWheel(0.6, 0.4, -1.2, 0.6, -1.6);
const wFrontR = makeWheel(0.6, 0.4, 1.2, 0.6, -1.6);
scene.add(tractor);

let speed = 0;
let steering = 0;
let is4x4 = false;
let weatherState = 0;
const keys = { gas: false, brake: false, left: false, right: false };

function bindTouch(id, key) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("touchstart", (e) => { e.preventDefault(); keys[key] = true; }, { passive: false });
    el.addEventListener("touchend", (e) => { e.preventDefault(); keys[key] = false; }, { passive: false });
    el.addEventListener("mousedown", () => { keys[key] = true; });
    el.addEventListener("mouseup", () => { keys[key] = false; });
    el.addEventListener("mouseleave", () => { keys[key] = false; });
}
bindTouch("btn-gas", "gas");
bindTouch("btn-brake", "brake");
bindTouch("btn-left", "left");
bindTouch("btn-right", "right");

window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" || e.key === "w") keys.gas = true;
    if (e.key === "ArrowDown" || e.key === "s") keys.brake = true;
    if (e.key === "ArrowLeft" || e.key === "a") keys.left = true;
    if (e.key === "ArrowRight" || e.key === "d") keys.right = true;
});
window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowUp" || e.key === "w") keys.gas = false;
    if (e.key === "ArrowDown" || e.key === "s") keys.brake = false;
    if (e.key === "ArrowLeft" || e.key === "a") keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d") keys.right = false;
});

document.getElementById("btn-weather")?.addEventListener("click", () => {
    weatherState = (weatherState + 1) % 3;
    if (weatherState === 0) {
        scene.background = new THREE.Color(0x87CEEB);
        scene.fog.color = new THREE.Color(0x87CEEB);
        ambientLight.intensity = 0.7;
        sunLight.intensity = 0.9;
        window.GamePhone?.setWeatherText("Clear Sunny Day (Garmi)");
    } else if (weatherState === 1) {
        scene.background = new THREE.Color(0x546e7a);
        scene.fog.color = new THREE.Color(0x546e7a);
        ambientLight.intensity = 0.4;
        sunLight.intensity = 0.3;
        window.GamePhone?.setWeatherText("Heavy Monsoon (Barish & Kichad)");
    } else {
        scene.background = new THREE.Color(0x0d1b2a);
        scene.fog.color = new THREE.Color(0x0d1b2a);
        ambientLight.intensity = 0.15;
        sunLight.intensity = 0.1;
        window.GamePhone?.setWeatherText("Village Night (Raat)");
    }
});

document.getElementById("btn-4x4")?.addEventListener("click", () => {
    is4x4 = !is4x4;
    const btn = document.getElementById("btn-4x4");
    const modeTxt = document.getElementById("mode");
    if (btn) {
        btn.style.background = is4x4 ? "#00c853" : "#d32f2f";
        btn.textContent = is4x4 ? "4x4 ON" : "4x4 OFF";
    }
    if (modeTxt) modeTxt.textContent = is4x4 ? "4WD" : "2WD";
});

function animate() {
    requestAnimationFrame(animate);
    const maxSpeed = weatherState === 1 && !is4x4 ? 0.12 : 0.35;

    if (keys.gas) speed = Math.min(speed + 0.015, maxSpeed);
    else if (keys.brake) speed = Math.max(speed - 0.015, -0.15);
    else speed *= 0.94;

    if (keys.left) steering = 0.035;
    else if (keys.right) steering = -0.035;
    else steering = 0;

    if (Math.abs(speed) > 0.01) {
        tractor.rotation.y += steering * (speed > 0 ? 1 : -1);
        tractor.translateZ(-speed);
        wRearL.rotation.x -= speed * 0.5;
        wRearR.rotation.x -= speed * 0.5;
        wFrontL.rotation.x -= speed * 0.9;
        wFrontR.rotation.x -= speed * 0.9;
    }

    const camOffset = new THREE.Vector3(0, 6, 12).applyMatrix4(tractor.matrixWorld);
    camera.position.lerp(camOffset, 0.1);
    camera.lookAt(tractor.position);
    renderer.render(scene, camera);
}
animate();

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
