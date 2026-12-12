import React, { useState } from 'react';
import { useThree } from 'react-three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { useLoader } from '@react-three/fiber';
import { useFrame } from '@react-three/fiber';
import { Canvas } from '@react-three/fiber';
import { Text3D } from '@react-three/text';
import { useSpring, a, s } from 'react-spring';
import { Toggle } from '@react-three/drei';

const DistinguishedThoughts = () => {
  const [show, setShow] = useState(false);
  return (
    <a onClick={() => setShow(!show)}>
      {show ? 'Distinguished Thoughts' : 'Toggle'}
    </a>
  );
};

const Angles = () => {
  const [angle, setAngle] = useState(0);
  return (
    <a onClick={() => setAngle(angle - 45)}>
      {angle}
    </a>
  );
};

const Daemons = () => {
  const [daemons, setDaemons] = useState(0);
  return (
    <a onClick={() => setDaemons(daemons + 1)}>
      {daemons}
    </a>
  );
};

const FutureFluidMediaFramework = () => {
  const [futureFluid, setFutureFluid] = useState(false);
  return (
    <a onClick={() => setFutureFluid(!futureFluid)}>
      {futureFluid ? 'Dr. Agonine' : 'Toggle'}
    </a>
  );
};

const PayPalCheckout = () => {
  const [amount, setAmount] = useState(0);
  const [tiers, setTiers] = useState([]);
  const [total, setTotal] = useState(0);
  const [showToggle, setShowToggle] = useState(false);
  const [toggleState, setToggleState] = useState(false);
  const [toggleText, setToggleText] = useState('PayPal');

  const tierPrice = (tierAmount, tierCount) => {
    return tierCount * tierAmount;
  };

  const handlePaypalClick = (amount, tiers) => {
    setToggleText(tiers[0].tierName);
    setTiers(tiers);
    setAmount(amount);
    setShowToggle(true);
  };

  return (
    <button
      onClick={() => handlePaypalClick(amount, tiers)}
      style={{
        backgroundColor: toggleText === 'PayPal' ? '#e34a3b' : 'white',
        color: toggleText === 'PayPal' ? '#fff' : '#000',
      }}
    >
      {toggleText}
    </button>
  );
};

const ToggleENJA = () => {
  const [toggleENJA, setToggleENJA] = useState(false);
  const [ENJAText, setENJAText] = useState('EN');

  const toggleENJAHandler = () => {
    setToggleENJA(!toggleENJA);
  };

  return (
    <a onClick={toggleENJAHandler}>
      {toggleENJA ? 'EN' : 'JA'}
    </a>
  );
};

const KombuchaEasterEgg = () => {
  return (
    <button onClick={() => alert('You found a hidden Kombucha easter egg!')}>
      Kombucha!
    </button>
  );
};

const BeachfrontStorefrontModule = () => {
  return (
    <div>
      <div>
        <DistinguishedThoughts />
      </div>
      <div>
        <Angles />
      </div>
      <div>
        <Daemons />
      </div>
      <div>
        <FutureFluidMediaFramework />
      </div>
      <div>
        <PayPalCheckout />
      </div>
      <div>
        <ToggleENJA />
      </div>
      <div>
        <KombuchaEasterEgg />
      </div>
    </div>
  );
};

const BeachfrontStorefrontModuleComponent = () => {
  const [state, setState] = useSpring(() => ({
    angle: 0,
    futureFluid: false,
    amount: 0,
    tiers: [],
  }));

  const [tiers, setTiers] = useState([
    { tierName: 'Distinguished Thoughts', tierAmount: 3 },
    { tierName: 'Angles', tierAmount: 9 },
    { tierName: 'Daemons', tierAmount: 27 },
    { tierName: 'The Future Fluid Media Framework', tierAmount: 54 },
  ]);

  useFrame(({ state }) => {
    setState({ ...state, ...useThree() });
  });

  return <BeachfrontStorefrontModule />;
};

export default BeachfrontStorefrontModuleComponent;
