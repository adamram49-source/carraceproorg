// --- Scene ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

// --- Camera ---
const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
camera.position.set(0, 5, 10);

// --- Renderer ---
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// --- Lighting ---
scene.add(new THREE.AmbientLight(0xffffff,0.6));
const dirLight = new THREE.DirectionalLight(0xffffff,1);
dirLight.position.set(5,10,7.5);
scene.add(dirLight);

// --- Track (מראה ברור יותר) ---
const trackGeometry = new THREE.BoxGeometry(20,0.5,200);
const trackMaterial = new THREE.MeshStandardMaterial({color:0x555555});
const track = new THREE.Mesh(trackGeometry, trackMaterial);
track.position.set(0,-0.25,-100/2);
scene.add(track);

// --- Obstacles ---
let obstacles = [];
function createObstacles(){
    obstacles.forEach(o=>scene.remove(o));
    obstacles = [];
    for(let i=0;i<15;i++){
        const obsGeo = new THREE.BoxGeometry(2,2,2);
        const obsMat = new THREE.MeshStandardMaterial({color:0x00ff00});
        const obs = new THREE.Mesh(obsGeo, obsMat);
        obs.position.set((Math.random()-0.5)*18,1,(Math.random()*-200));
        scene.add(obs);
        obstacles.push(obs);
    }
}
createObstacles();

// --- Player Car ---
const carGeometry = new THREE.BoxGeometry(2,1,4);
const carMaterial = new THREE.MeshStandardMaterial({color:0xff0000});
const playerCar = new THREE.Mesh(carGeometry, carMaterial);
playerCar.position.set(0,0.5,0);
scene.add(playerCar);

// --- AI Cars ---
const aiCars = [];
for(let i=0;i<3;i++){
    const aiCar = new THREE.Mesh(carGeometry.clone(), new THREE.MeshStandardMaterial({color:Math.random()*0xffffff}));
    aiCar.position.set((Math.random()-0.5)*10,0.5,-20-i*10);
    aiCars.push({mesh:aiCar, speed:0.1+Math.random()*0.1});
    scene.add(aiCar);
}

// --- Controls ---
const keys = {};
document.addEventListener('keydown', e=>keys[e.key.toLowerCase()]=true);
document.addEventListener('keyup', e=>keys[e.key.toLowerCase()]=false);

const playerSpeed = 0.5;
const turnSpeed = 0.05;

// --- Animate ---
function animate(){
    requestAnimationFrame(animate);

    // --- Player movement ---
    if(keys['w']) playerCar.position.z -= playerSpeed;
    if(keys['s']) playerCar.position.z += playerSpeed;
    if(keys['a']) playerCar.position.x -= playerSpeed;
    if(keys['d']) playerCar.position.x += playerSpeed;

    // --- AI movement (זזים קדימה ואקראי) ---
    aiCars.forEach(ai=>{
        ai.mesh.position.z += ai.speed;
        ai.mesh.position.x += (Math.random()-0.5)*0.05; // טיפה שמאלה/ימינה
        if(ai.mesh.position.z>0) ai.mesh.position.z=-200; // חוזר אחורה
    });

    // --- Camera follow ---
    const camOffset = new THREE.Vector3(0,10,15).applyMatrix4(playerCar.matrixWorld);
    camera.position.lerp(camOffset,0.1);
    camera.lookAt(playerCar.position);

    renderer.render(scene,camera);
}
animate();

// --- Resize ---
window.addEventListener('resize',()=>{
    camera.aspect = window.innerWidth/window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
