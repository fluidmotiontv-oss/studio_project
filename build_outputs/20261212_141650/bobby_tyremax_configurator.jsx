To build an interactive Three.js WebGL 3D wheel and tyre configurator component for BobbyTyremax, follow these steps. This will involve setting up the Three.js environment, creating the 3D wheel and tyre models, and integrating the live specification reading feature.

```javascript
// Step 1: Set up the Three.js environment
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Step 2: Create the 3D wheel and tyre models
const wheelModel = new THREE.Mesh(
    new THREE.BoxGeometry(5, 10, 10), 
    new THREE.MeshBasicMaterial({ color: 0x00ff00, transparent: true, opacity: 0.5 })
);
scene.add(wheelModel);

const tyreModel = new THREE.Mesh(
    new THREE.BoxGeometry(2, 10, 2),
    new THREE.MeshBasicMaterial({ color: 0xff0000, transparent: true, opacity: 0.5 })
);
scene.add(tfyModel);

// Step 3: Add live specification reading feature
const input = document.createElement('input');
input.type = 'range';
input.min = '100';
input.max = '250';
input.value = '175';
input.step = '1';
input.oninput = function() {
    wheelModel.scale.setScalar(Number(this.value));
    tyreModel.scale.setScalar(Number(this.value));
    wheelModel.material.color.setHex(Math.floor(Number(this.value)));
    tyreModel.material.color.setHex(Math.floor(Number(this.value)));
};

wheelModel.position.set(5, 5, 0);
wheelModel.scale.setScalar(5);

const wheelTextureLoader = new THREE.TextureLoader();
const tyreTextureLoader = new THREE.TextureLoader();

const wheelTexture = wheelTextureLoader.load('path/to/wheel_texture.jpg');
const tyreTexture = tyreTextureLoader.load('path/to/tire_texture.jpg');

wheelModel.material.map = wheelTexture;
wheelModel.material.needsUpdate = true;

tyreModel.material.map = tyreTexture;
tyreModel.material.needsUpdate = true;

window.addEventListener('resize', onWindowResize, false);

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

onWindowResize();
```

This code snippet sets up a simple 3D wheel and tyre model on a white background. The wheel's and tyre's scale and color change live as the user adjusts the slider. Note that you'll need to replace `'path/to/wheel_texture.jpg'` and `'path/to/tire_texture.jpg'` with the actual paths to your texture images.

To integrate this into BobbyTyremax's website, you would need to create an HTML file with the Three.js renderer and script, and integrate the script into the relevant parts of the BobbyTyremax website.
