import React from "react";
import { Canvas } from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { SphereGeometry, MeshBasicMaterial } from "three";

function BobbyTyreConfigurator() {
  const [currentModel, setCurrentModel] = React.useState("wheel");
  const [currentSpecs, setCurrentSpecs] = React.useState({
    diameter: 20,
    width: 10,
    height: 50,
    wheelType: "all-weather",
    tireType: "grip",
    color: "#ff0000"
  });

  const handleModelChange = (event) => {
    setCurrentModel(event.target.value);
  };

  const handleSpecsChange = (event) => {
    setCurrentSpecs({ ...currentSpecs, [event.target.name]: event.target.value });
  };

  return (
    <div>
      <select value={currentModel} onChange={handleModelChange}>
        <option value="wheel">Wheel</option>
        <option value="tyre">Tyre</option>
      </select>
      <br />
      <br />
      <label htmlFor="diameter">Diameter:</label>
      <input
        type="number"
        id="diameter"
        name="diameter"
        value={currentSpecs.diameter}
        onChange={handleSpecsChange}
        min={10}
        max={200}
      />
      <label htmlFor="width">Width:</label>
      <input
        type="number"
        id="width"
        name="width"
        value={currentSpecs.width}
        onChange={handleSpecsChange}
        min={5}
        max={50}
      />
      <label htmlFor="height">Height:</label>
      <input
        type="number"
        id="height"
        name="height"
        value={currentSpecs.height}
        onChange={handleSpecsChange}
        min={10}
        max={100}
      />
      <label htmlFor="wheelType">Wheel Type:</label>
      <select id="wheelType" name="wheelType" value={currentSpecs.wheelType}>
        <option value="all-weather">All-Weather</option>
        <option value="sport">Sport</option>
        <option value="euro">Euro</option>
      </select>
      <label htmlFor="tireType">Tire Type:</label>
      <select id="tireType" name="tireType" value={currentSpecs.tireType}>
        <option value="grip">Grip</option>
        <option value="comfort">Comfort</option>
        <option value="performance">Performance</option>
      </select>
      <label htmlFor="color">Color:</label>
      <input
        type="color"
        id="color"
        name="color"
        value={currentSpecs.color}
        onChange={handleSpecsChange}
      />

      <br />
      <br />

      <div id="3D-Viewer" />
      <Canvas>
        <OrbitControls />
        <mesh>
          <sphereGeometry args={[currentSpecs.diameter, 64, 64]} />
          <meshBasicMaterial color={currentSpecs.color} />
        </mesh>
      </Canvas>
    </div>
  );
}

export default BobbyTyreConfigurator;
