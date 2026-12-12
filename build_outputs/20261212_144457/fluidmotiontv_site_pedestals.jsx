import React from 'react';
import { useLoader, useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useState } from 'react';
import { PayPalCheckout } from 'paypal-checkout-react';
import { ENJButton, ENJToggle, KombuchaEasterEgg, PayPalCheckoutModal } from '@fluid-experience/elements';

const ThreeBeachfrontStorefront = () => {
  const [selectedThought, setSelectedThought] = useState('Distinguished Thoughts');
  const [tiers, setTiers] = useState(5400);
  const [paypalModal, setPaypalModal] = useState(false);

  const loadTextures = useLoader(THREE.TextureLoader, [
    'textures/DistinguishedThoughts.jpg',
    'textures/Angles.jpg',
    'textures/Daemons.jpg',
    'textures/TheFutureFluidMediaFramework.jpg',
  ]);

  const loadMaterials = useLoader(THREE.TextureLoader, [
    'materials/DistinguishedThoughts.mat',
    'materials/Angles.mat',
    'materials/Daemons.mat',
    'materials/TheFutureFluidMediaFramework.mat',
  ]);

  const loadLights = useLoader(THREE.AmbientLight, { color: 0x444444 });

  const loadPoints = useLoader(THREE.Points, [
    loadTextures[0],
    loadMaterials[0],
    loadLights,
    { color: 0xffffff, size: 0.01 },
  ]);

  const loadCube = () => {
    const geometry = new THREE.BoxGeometry(2, 2, 2);
    const material = new THREE.MeshBasicMaterial({ color: 0x800000 });
    return new THREE.Mesh(geometry, material);
  };

  const loadPedestal = () => {
    const material = new THREE.MeshBasicMaterial({ color: 0x888888 });
    return <mesh key={Math.random()} position={[0, 0.5, 0]} scale={[1, 1, 1]} material={material} />;
  };

  const loadPedestalGroup = () => (
    <group>
      <mesh key={Math.random()}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial attach="material" color="white" />
      </mesh>
    </group>
  );

  const loadDistinguishedThoughtsPedestal = () => (
    <group>
      <mesh key={Math.random()} position={[0, 1, 0]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial attach="material" color="white" />
        <pointCloud
          geometry={loadPoints}
          material={loadMaterials[0]}
          position={[0, 0.5, 0]}
          size={0.01}
        />
      </mesh>
      <mesh key={Math.random()} position={[0, 0, -1]}>
        <boxGeometry args={[0.5, 1, 1]} />
        <meshBasicMaterial attach="material" color="white" />
      </mesh>
    </group>
  );

  const loadAnglesPedestal = () => (
    <group>
      <mesh key={Math.random()} position={[0, 1, 0]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial attach="material" color="white" />
        <pointCloud
          geometry={loadPoints}
          material={loadMaterials[1]}
          position={[0, 0.5, 0]}
          size={0.01}
        />
      </mesh>
      <mesh key={Math.random()} position={[0, 0, -1]}>
        <boxGeometry args={[0.5, 1, 1]} />
        <meshBasicMaterial attach="material" color="white" />
      </mesh>
    </group>
  );

  const loadDaemonsPedestal = () => (
    <group>
      <mesh key={Math.random()} position={[0, 1, 0]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial attach="material" color="white" />
        <pointCloud
          geometry={loadPoints}
          material={loadMaterials[2]}
          position={[0, 0.5, 0]}
          size={0.01}
        />
      </mesh>
      <mesh key={Math.random()} position={[0, 0, -1]}>
        <boxGeometry args={[0.5, 1, 1]} />
        <meshBasicMaterial attach="material" color="white" />
      </mesh>
    </group>
  );

  const loadFutureMediaPedestal = () => (
    <group>
      <mesh key={Math.random()} position={[0, 1, 0]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial attach="material" color="white" />
        <pointCloud
          geometry={loadPoints}
          material={loadMaterials[3]}
          position={[0, 0.5, 0]}
          size={0.01}
        />
      </mesh>
      <mesh key={Math.random()} position={[0, 0, -1]}>
        <boxGeometry args={[0.5, 1, 1]} />
        <meshBasicMaterial attach="material" color="white" />
      </mesh>
    </group>
  );

  const loadKombuchaEasterEgg = () => (
    <mesh key={Math.random()} position={[0, 1.5, 0]}>
      <boxGeometry args={[2, 2, 2]} />
      <meshBasicMaterial attach="material" color="white" />
    </mesh>
  );

  const loadPaymentModal = () => {
    return (
      <PayPalCheckout
        amount={tiers}
        buttonText="Pay Now"
        onApprove={() => setPaypalModal(false)}
        modalContent={<PayPalCheckoutModal tiers={tiers} />
        />
      />
    );
  };

  return (
    <div>
      <header key={Math.random()}>
        <KombuchaEasterEgg />
      </header>
      <div key={Math.random()}>
        <Canvas key={Math.random()} camera={{ position: [0, 10, 15] }}>
          <ambientLight />
          <pointCloud
            geometry={loadPoints}
            material={loadMaterials[0]}
            position={[0, 0.5, 0]}
            size={0.01}
          />
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <mesh key={Math.random()} position={[0, 0, 1]}>
            <group key={Math.random()}>
              <mesh key={Math.random()} position={[0, 1.5, 0]}>
                <boxGeometry args={[2, 2, 2]} />
                <meshBasicMaterial attach="material" color="white" />
              </mesh>
              <mesh key={Math.random()} position={[0, 0, -1]}>
                <boxGeometry args={[0.5, 1, 1]} />
                <meshBasicMaterial attach="material" color="white" />
              </mesh>
            </group>
          </mesh>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <mesh key={Math.random()} position={[0, 0, 1]}>
            <group key={Math.random()}>
              <mesh key={Math.random()} position={[0, 1.5, 0]}>
                <boxGeometry args={[2, 2, 2]} />
                <meshBasicMaterial attach="material" color="white" />
              </mesh>
              <mesh key={Math.random()} position={[0, 0, -1]}>
                <boxGeometry args={[0.5, 1, 1]} />
                <meshBasicMaterial attach="material" color="white" />
              </mesh>
            </group>
          </mesh>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <mesh key={Math.random()} position={[0, 0, 1]}>
            <group key={Math.random()}>
              <mesh key={Math.random()} position={[0, 1.5, 0]}>
                <boxGeometry args={[2, 2, 2]} />
                <meshBasicMaterial attach="material" color="white" />
              </mesh>
              <mesh key={Math.random()} position={[0, 0, -1]}>
                <boxGeometry args={[0.5, 1, 1]} />
                <meshBasicMaterial attach="material" color="white" />
              </mesh>
            </group>
          </mesh>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
          <group key={Math.random()}>
            <mesh key={Math.random()} position={[0, 0.5, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
            <mesh key={Math.random()} position={[0, 0, -1]}>
              <boxGeometry args={[0.5, 1, 1]} />
              <meshBasicMaterial attach="material" color="white" />
            </mesh>
          </group>
        </canvas>
        <div key={Math.random()}>
          <div key={Math.random()} className="paymentModal">
            {paypalModal ? (
              <PayPalCheckoutModal
                tiers={tiers}
                onClick={setPaypalModal}
                className="paypalModal"
              />
            ) : (
              <div key={Math.random()} onClick={setPaypalModal} className="paypalModal">
                <p className="paypalModalText">Pay Now</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Canvas>
  );
};

export default ThreeBeachfrontStorefront;
