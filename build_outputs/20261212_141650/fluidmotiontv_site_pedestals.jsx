import React, { useState } from 'react';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

// Define the Storefront component
const Storefront = () => {
  const [selectedTiers, setSelectedTiers] = useState('3');
  const [toggleEnJa, setToggleEnJa] = useState(false);
  const [paypalEmail, setPaypalEmail] = useState('fluidmotion.tv@gmail.com');
  const [kombuchaEaster, setKombuchaEaster] = useState(false);

  const handleTierChange = (e) => {
    setSelectedTiers(e.target.value);
  };

  const handleToggleEnJa = () => {
    setToggleEnJa(!toggleEnJa);
  };

  const handlePaypalChange = (e) => {
    setPaypalEmail(e.target.value);
  };

  const handleKombuchaClick = () => {
    setKombuchaEaster(!kombuchaEaster);
  };

  const getGltf = (id) => {
    const loader = new GLTFLoader();
    return loader.load(`./storefronts/${id}.glb`, (gltf) => {
      console.log(gltf);
    }, undefined, () => {
      console.log('Load successful!');
    }, (xhr) => {
      console.log('Load Progress: ' + xhr.percent + '%');
    });
  };

  return (
    <div>
      <div className="storefront">
        <div className="storefront__header">
          <h1>Fluidmotion TV</h1>
          <h2>3D Beachfront Storefront</h2>
        </div>
        <div className="storefront__content">
          <div className="storefront__header">
            <h2>3 Holographic E-Book Pedestals</h2>
            <h3>For Distinguished Thoughts, Angles, and Daemons</h3>
            <p>Available in Nonary Tiers</p>
          </div>
          <div className="storefront__options">
            <div className="storefront__option">
              <div className="storefront__option__title">Tier 3</div>
              <div className="storefront__option__price">$3
                <button className="storefront__option__button" onClick={handleTierChange} value="3">
                  <span>$3</span>
                </button>
              </div>
            </div>
            <div className="storefront__option">
              <div className="storefront__option__title">Tier 9</div>
              <div className="storefront__option__price">$9
                <button className="storefront__option__button" onClick={handleTierChange} value="9">
                  <span>$9</span>
                </button>
              </div>
            </div>
            <div className="storefront__option">
              <div className="storefront__option__title">Tier 27</div>
              <div className="storefront__option__price">$27
                <button className="storefront__option__button" onClick={handleTierChange} value="27">
                  <span>$27</span>
                </button>
              </div>
            </div>
            <div className="storefront__option">
              <div className="storefront__option__title">Tier 54</div>
              <div className="storefront__option__price">$54
                <button className="storefront__option__button" onClick={handleTierChange} value="54">
                  <span>$54</span>
                </button>
              </div>
            </div>
            <div className="storefront__option">
              <div className="storefront__option__title">Up to $5400</div>
              <div className="storefront__option__price">Tier 54
                <button className="storefront__option__button" onClick={handleTierChange} value="5400">
                  <span>$5400</span>
                </button>
              </div>
            </div>
          </div>
          <div className="storefront__header">
            <h2>PayPal</h2>
            <h3>Checkout with PayPal</h3>
          </div>
          <div className="storefront__input">
            <input type="email" placeholder="Enter PayPal email" value={paypalEmail} onChange={handlePaypalChange} />
            <button className="storefront__button" onClick={handlePaypalClick}>
              <span>Pay with PayPal</span>
            </button>
          </div>
          <div className="storefront__toggle">
            <div className="storefront__toggle__title">Toggle EN/JA</div>
            <div className="storefront__toggle__content">
              <input type="checkbox" checked={toggleEnJa} onChange={handleToggleEnJa} />
              <div className="storefront__toggle__label">EN</div>
              <div className="storefront__toggle__label">JA</div>
            </div>
          </div>
          <div className="storefront__easter-egg">
            <div className="storefront__easter-egg__title">Hidden Kombucha Easter Egg</div>
            <div className="storefront__easter-egg__content">
              <div className="storefront__easter-egg__image">
                <img src="https://www.kombucha.com/images/branding/kombucha-logo.png" alt="Kombucha Logo" />
              </div>
              <div className="storefront__easter-egg__description">
                <p>Look closely, there's a hidden Kombucha easter egg!</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Storefront;
