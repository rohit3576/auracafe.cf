// main.js - Three.js 3D Interactive Coffee Vapor Background
import * as THREE from 'three';

// 1. Scene Setup
const canvas = document.getElementById('bg-canvas');
const scene = new THREE.Scene();

// 2. Camera Setup
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 30;

// 3. Renderer Setup
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true, // Transparent background to let CSS shine through
    antialias: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// 4. Create "Coffee Vapor" Particles
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 800; // Number of vapor particles
const posArray = new Float32Array(particlesCount * 3);
const colorsArray = new Float32Array(particlesCount * 3);

// Coffee-inspired colors: Warm Gold and Soft Brown
const color1 = new THREE.Color('#dbb879'); // Glowing gold
const color2 = new THREE.Color('#8b5e3c'); // Warm brown

for(let i = 0; i < particlesCount * 3; i++) {
    // Spread particles randomly in a wide 3D space
    posArray[i] = (Math.random() - 0.5) * 100;
}

// Assign mixed colors to particles
for(let i = 0; i < particlesCount; i++) {
    const mixedColor = color1.clone().lerp(color2, Math.random());
    colorsArray[i*3] = mixedColor.r;
    colorsArray[i*3+1] = mixedColor.g;
    colorsArray[i*3+2] = mixedColor.b;
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorsArray, 3));

// 5. Particle Material
const particlesMaterial = new THREE.PointsMaterial({
    size: 0.18,
    vertexColors: true,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending // Gives that glowing, ethereal vapor look
});

// 6. Create Mesh and Add to Scene
const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// 7. Mouse Interaction Variables
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;
const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

// Track mouse movement
document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX - windowHalfX);
    mouseY = (event.clientY - windowHalfY);
});

// 8. Animation Loop
const clock = new THREE.Clock();

const tick = () => {
    const elapsedTime = clock.getElapsedTime();

    // Vapor-like upward floating animation
    const positions = particlesGeometry.attributes.position.array;
    for(let i = 0; i < particlesCount; i++) {
        const i3 = i * 3;
        
        // Float upwards
        positions[i3 + 1] += 0.015;
        
        // Gentle wavy side-to-side movement simulating steam/vapor
        positions[i3] += Math.sin(elapsedTime * 0.5 + positions[i3 + 1]) * 0.01;

        // Reset particle to the bottom if it floats out of view
        if(positions[i3 + 1] > 50) {
            positions[i3 + 1] = -50;
        }
    }
    particlesGeometry.attributes.position.needsUpdate = true;

    // Slow, ambient rotation of the entire particle cloud
    particlesMesh.rotation.y = elapsedTime * 0.02;

    // Smooth camera pan based on mouse movement (Parallax effect)
    targetX = mouseX * 0.001;
    targetY = mouseY * 0.001;

    camera.position.x += (mouseX * 0.01 - camera.position.x) * 0.05;
    camera.position.y += (-mouseY * 0.01 - camera.position.y) * 0.05;
    camera.lookAt(scene.position);

    // Render
    renderer.render(scene, camera);

    // Loop
    window.requestAnimationFrame(tick);
};

tick();

// 9. Handle Window Resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});