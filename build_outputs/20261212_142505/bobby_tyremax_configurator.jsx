To build an interactive Three.js WebGL 3D wheel and tyre configurator component for Bobby Tyremax at 1 Madill Street, Tuakau, Waikato, we'll need to create a React front-end component that communicates with a backend API to fetch the tire and wheel specifications. The backend will need to store the tire and wheel data and provide an API endpoint for fetching that data. This example will focus on the frontend and assume that the backend is set up and provides the necessary data.

### Frontend (React)

1. First, ensure you have set up a React environment.

```bash
npm install
```

2. Create a new React component for the wheel and tyre configurator.

```jsx
import React, { useState } from 'react';
import { Mesh, MeshBasicMaterial, BoxGeometry } from 'three';
import 'three';

const WheelTyreConfigurator = () => {
  const [wheelData, setWheelData] = useState(null);
  const [tyreData, setTyreData] = useState(null);

  const fetchData = async () => {
    // Simulate fetching data from an API
    const wheelData = await fetch('/api/wheels')
      .then(response => response.json())
      .catch(error => console.error('Error fetching wheel data:', error));

    const tyreData = await fetch('/api/tires')
      .then(response => response.json())
      .catch(error => console.error('Error fetching tyre data:', error));

    setWheelData(wheelData);
    setTyreData(tyreData);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    const updatedData = { ...data, [name]: value };
    setWheelData(updatedData);
    setTyreData(updatedData);
  };

  return (
    <div>
      <h1>Wheel and Tyre Configurator</h1>
      <p>Choose your Bobby Tyremax wheel and tire specifications.</p>
      <form>
        <label htmlFor="wheelSize">Wheel Size (inches):</label>
        <input type="number" id="wheelSize" onChange={handleInputChange} />
        <button type="button" onClick={fetchData}>Fetch Data</button>
        <div>
          <h2>Wheel Data</h2>
          <div>{wheelData ? wheelData.name : 'Loading...'}</div>
          <div>{wheelData ? wheelData.description : 'Loading...'}</div>
          <div>{wheelData ? wheelData.price : 'Loading...'}</div>
        </div>
        <div>
          <h2>Tyre Data</h2>
          <div>{tyreData ? tyreData.name : 'Loading...'}</div>
          <div>{tyreData ? tyreData.description : 'Loading...'}</div>
          <div>{tyreData ? tyreData.price : 'Loading...'}</div>
        </div>
      </form>
    </div>
  );
};

export default WheelTyreConfigurator;
```

### Backend (Node.js, Express)

1. Ensure you have set up an Express server and a Node.js environment.

2. Create a `server.js` file in your project directory.

```javascript
const express = require('express');
const app = express();

app.get('/api/wheels', (req, res) => {
  // Simulate fetching wheels data
  res.json({
    name: 'Wheel A',
    description: 'Description of Wheel A',
    price: 200,
  });
});

app.get('/api/tires', (req, res) => {
  // Simulate fetching tyres data
  res.json({
    name: 'Tyre A',
    description: 'Description of Tyre A',
    price: 50,
  });
});

app.listen(3000, () => {
  console.log('Server listening on port 3000');
});
```

### Frontend (Three.js)

1. Ensure you have set up a Three.js environment.

2. Create a `wheel.js` file to represent the wheel.

```javascript
import { Mesh, MeshBasicMaterial, BoxGeometry } from 'three';

const Wheel = () => {
  const wheelGeometry = new BoxGeometry(0.5, 0.5, 1.0);
  const wheelMaterial = new MeshBasicMaterial({ color: 0x00ff00 });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <meshBasicMaterial attach="material" color="yellow" />
      <meshGeometry args={[wheelGeometry, 0.1]} />
    </mesh>
  );
};

export default Wheel;
```

3. Create a `wheelAndTyre.js` file to render the wheel and tyre configurator.

```javascript
import React from 'react';
import Wheel from './wheel.js';
import Tyre from './tyre.js';

const WheelAndTyre = () => {
  return (
    <div>
      <Wheel />
      <Tyre />
    </div>
  );
};

export default WheelAndTyre;
```

4. Create a `index.js` file to render the wheel and tyre configurator.

```javascript
import React from 'react';
import WheelAndTyre from './wheelAndTyre.js';

const WheelTyreConfiguratorComponent = () => (
  <div>
    <h1>Wheel and Tyre Configurator</h1>
    <WheelAndTyre />
  </div>
);

export default WheelTyreConfiguratorComponent;
```

### Running the Application

1. Start the backend server:
```bash
node server.js
```

2. Start the frontend application:
```bash
npm start
```

3. Open your browser and navigate to `http://localhost:3000` to see the wheel and tyre configurator component in action.

This example provides a basic framework for building a 3D wheel and tyre configurator component. You can expand on this by adding more features like dynamic data fetching, interactive elements, and more.
