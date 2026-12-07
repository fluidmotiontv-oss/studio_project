// Vector SVG Line-Art Templates for 5 Distinct Printable Children's Coloring Pages + Custom Cover
// Thick-line art with bold outlines, clear coloring zones, suitable for printing and canvas bucket fills.

export function generatePageSVG(pageNumber: number, childName: string, theme: string): string {
  const safeName = childName || 'Little Creator';
  const safeTheme = theme || 'Space Dinosaurs';

  switch (pageNumber) {
    case 1:
      // Page 1: Super Puff telling the time with dragon clock gears
      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="100%" height="100%">
  <rect width="800" height="1000" fill="#ffffff" />
  <style>
    .thick-line { stroke: #000000; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; fill: #ffffff; }
    .bold-border { stroke: #000000; stroke-width: 8; fill: none; }
    .label { font-family: 'Fredoka', 'Comic Sans MS', sans-serif; font-weight: bold; fill: #000000; }
  </style>

  <!-- Page Border with Time Marks -->
  <rect x="25" y="25" width="750" height="950" rx="20" class="bold-border" />
  <rect x="35" y="35" width="730" height="930" rx="14" stroke="#000000" stroke-width="2" stroke-dasharray="10,8" fill="none" />

  <!-- Page Header -->
  <text x="400" y="85" text-anchor="middle" font-size="34" class="label">PAGE 1: SUPER PUFF TELLS THE TIME!</text>
  <text x="400" y="120" text-anchor="middle" font-size="20" class="label">"It is Dragon 9 O'Clock Across the Universe!"</text>

  <!-- Big Cosmic Clock with Gears -->
  <g id="cosmic-clock" transform="translate(400, 360)">
    <!-- Outer Gear teeth -->
    <circle cx="0" cy="0" r="180" class="thick-line" stroke-dasharray="25, 15" stroke-width="14" />
    <circle cx="0" cy="0" r="160" class="thick-line" />
    <circle cx="0" cy="0" r="145" stroke="#000000" stroke-width="3" fill="none" />

    <!-- Clock Numbers -->
    <text x="0" y="-115" text-anchor="middle" font-size="32" class="label">12</text>
    <text x="120" y="10" text-anchor="middle" font-size="32" class="label">3</text>
    <text x="0" y="130" text-anchor="middle" font-size="32" class="label">6</text>
    <text x="-120" y="10" text-anchor="middle" font-size="32" class="label">9★</text>

    <!-- Dragon 9 Special Hour Hand and Lightning Hand -->
    <path d="M 0,0 L -85, 0" stroke="#000000" stroke-width="12" stroke-linecap="round" />
    <polygon points="-85,-10 -115,0 -85,10" fill="#000000" />
    <path d="M 0,0 L 0, -100" stroke="#000000" stroke-width="8" stroke-linecap="round" />
    <polygon points="-8,-100 0,-125 8,-100" fill="#000000" />
    <circle cx="0" cy="0" r="16" fill="#000000" />
    <circle cx="0" cy="0" r="8" fill="#ffffff" />

    <!-- Inner gear spokes -->
    <circle cx="0" cy="0" r="70" stroke="#000000" stroke-width="4" stroke-dasharray="10, 10" fill="none" />
  </g>

  <!-- Friendly Super Puff Dragon (Left) -->
  <g id="dragon-superpuff" transform="translate(140, 480)">
    <!-- Dragon Horns -->
    <path d="M 120,40 Q 140,-20 180,-10 Q 150,20 135,50 Z" class="thick-line" />
    <path d="M 80,45 Q 60,-15 20,-10 Q 50,20 70,55 Z" class="thick-line" />
    <!-- Dragon Head -->
    <path d="M 60,80 Q 40,140 100,170 Q 180,180 200,120 Q 210,60 140,50 Q 80,50 60,80 Z" class="thick-line" />
    <!-- Dragon Snout & Smile -->
    <ellipse cx="160" cy="130" rx="35" ry="25" class="thick-line" />
    <circle cx="150" cy="120" r="5" fill="#000000" />
    <circle cx="170" cy="120" r="5" fill="#000000" />
    <path d="M 140,140 Q 165,160 190,135" stroke="#000000" stroke-width="5" fill="none" stroke-linecap="round" />
    <!-- Dragon Eyes (Large & Playful) -->
    <circle cx="105" cy="95" r="22" class="thick-line" />
    <circle cx="112" cy="95" r="10" fill="#000000" />
    <circle cx="108" cy="90" r="4" fill="#ffffff" />
    
    <circle cx="150" cy="90" r="20" class="thick-line" />
    <circle cx="155" cy="90" r="9" fill="#000000" />
    <circle cx="152" cy="86" r="3" fill="#ffffff" />

    <!-- Dragon Body & Belly -->
    <path d="M 90,170 Q 40,240 70,330 Q 130,370 210,330 Q 230,240 180,170 Z" class="thick-line" />
    <path d="M 100,210 Q 75,270 110,325 Q 165,340 180,280 Q 180,220 140,200 Z" class="thick-line" stroke-dasharray="6,4" />
    <!-- Dragon Wings -->
    <path d="M 60,200 Q -10,160 0,100 Q 40,130 50,180 Z" class="thick-line" />
    <path d="M 50,180 Q 10,120 30,70 Q 60,110 70,160 Z" class="thick-line" />
    <!-- Dragon Tail with Puff -->
    <path d="M 60,310 Q -10,350 -30,300 Q -20,260 20,280" class="thick-line" />
    <circle cx="-35" cy="275" r="16" class="thick-line" />
    <circle cx="-48" cy="285" r="12" class="thick-line" />
    <circle cx="-25" cy="295" r="14" class="thick-line" />
    <!-- Feet -->
    <ellipse cx="90" cy="345" rx="25" ry="15" class="thick-line" />
    <ellipse cx="190" cy="345" rx="25" ry="15" class="thick-line" />
    <!-- Claws -->
    <circle cx="80" cy="355" r="4" fill="#000000" />
    <circle cx="90" cy="358" r="4" fill="#000000" />
    <circle cx="100" cy="355" r="4" fill="#000000" />
  </g>

  <!-- ${safeName}'s Space Dino Buddy (Right) -->
  <g id="theme-buddy" transform="translate(540, 520)">
    <path d="M 40,40 Q 60,-20 120,-10 Q 150,30 110,90 Q 70,100 40,40 Z" class="thick-line" />
    <!-- Dino Snout -->
    <path d="M 110,30 Q 160,35 150,70 Q 120,85 100,75 Z" class="thick-line" />
    <circle cx="85" cy="35" r="12" class="thick-line" />
    <circle cx="88" cy="35" r="6" fill="#000000" />
    <!-- Dino Body -->
    <path d="M 70,95 Q 30,160 50,240 Q 110,270 140,230 Q 150,150 100,95 Z" class="thick-line" />
    <!-- Back Plates / Spikes -->
    <polygon points="50,70 30,45 55,40" class="thick-line" />
    <polygon points="40,110 15,90 42,85" class="thick-line" />
    <polygon points="35,160 10,140 38,135" class="thick-line" />
    <polygon points="30,200 5,185 32,180" class="thick-line" />
    <!-- Space Helmet Bubble -->
    <circle cx="100" cy="50" r="75" stroke="#000000" stroke-width="5" stroke-dasharray="15,10" fill="none" />
    <ellipse cx="100" cy="120" rx="35" ry="10" class="thick-line" />
    <!-- Dino Hands holding little star -->
    <path d="M 110,150 Q 140,160 135,180" stroke="#000000" stroke-width="8" stroke-linecap="round" fill="none" />
    <polygon points="140,170 145,180 155,182 148,190 150,200 140,195 130,200 132,190 125,182 135,180" class="thick-line" />
    <!-- Feet -->
    <ellipse cx="70" cy="255" rx="22" ry="14" class="thick-line" />
    <ellipse cx="130" cy="255" rx="22" ry="14" class="thick-line" />
  </g>

  <!-- Floating Clouds & Stars to Color -->
  <g id="stars-and-planets">
    <!-- Planet with ring -->
    <ellipse cx="680" cy="200" rx="45" ry="45" class="thick-line" />
    <ellipse cx="680" cy="200" rx="75" ry="18" stroke="#000000" stroke-width="6" fill="none" transform="rotate(-20 680 200)" />

    <!-- Cute Smiling Stars -->
    <polygon points="120,190 128,212 152,212 132,226 140,248 120,234 100,248 108,226 88,212 112,212" class="thick-line" />
    <circle cx="116" cy="222" r="2.5" fill="#000000" />
    <circle cx="124" cy="222" r="2.5" fill="#000000" />
    <path d="M 117,227 Q 120,230 123,227" stroke="#000000" stroke-width="2" fill="none" />

    <polygon points="280,180 286,196 304,196 289,207 295,223 280,212 265,223 271,207 256,196 274,196" class="thick-line" />
    <polygon points="500,180 506,196 524,196 509,207 515,223 500,212 485,223 491,207 476,196 494,196" class="thick-line" />
  </g>

  <!-- Rhyme Box at Bottom -->
  <rect x="50" y="830" width="700" height="115" rx="15" fill="#f8f8f8" stroke="#000000" stroke-width="4" />
  <text x="400" y="865" text-anchor="middle" font-size="20" class="label">Super Puff puffs a cloud of rhyme: "Look at the stars, it's Dragon 9 time!"</text>
  <text x="400" y="895" text-anchor="middle" font-size="18" class="label">With gears and sprockets spinning fast, the future is here to build and last!</text>
  <text x="400" y="930" text-anchor="middle" font-size="14" font-family="monospace" fill="#555555">★ Sovereign Ledger ID: 0x8f3c7a91b4e2 • Color Zone: Tick-Tock Nebula ★</text>
</svg>`;

    case 2:
      // Page 2: The Child and Super Puff discovering the Freedom of Speech Mega-Horn
      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="100%" height="100%">
  <rect width="800" height="1000" fill="#ffffff" />
  <style>
    .thick-line { stroke: #000000; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; fill: #ffffff; }
    .bold-border { stroke: #000000; stroke-width: 8; fill: none; }
    .label { font-family: 'Fredoka', 'Comic Sans MS', sans-serif; font-weight: bold; fill: #000000; }
  </style>

  <!-- Border -->
  <rect x="25" y="25" width="750" height="950" rx="20" class="bold-border" />
  <rect x="35" y="35" width="730" height="930" rx="14" stroke="#000000" stroke-width="2" stroke-dasharray="10,8" fill="none" />

  <!-- Header -->
  <text x="400" y="85" text-anchor="middle" font-size="34" class="label">PAGE 2: THE FREE SPEECH MEGA-HORN</text>
  <text x="400" y="120" text-anchor="middle" font-size="20" class="label">"Say what is true, laugh out loud, your voice makes you proud!"</text>

  <!-- Giant Whimsical Horn / Sonic Megaphone -->
  <g id="megahorn" transform="translate(260, 430)">
    <!-- Horn Cone -->
    <path d="M 0,0 L 220,-80 L 220,120 L 0,40 Z" class="thick-line" />
    <!-- Horn Bell -->
    <ellipse cx="220" cy="20" rx="35" ry="100" class="thick-line" />
    <ellipse cx="220" cy="20" rx="15" ry="70" stroke="#000000" stroke-width="4" fill="none" />
    <!-- Mouthpiece -->
    <rect x="-40" y="5" width="40" height="30" rx="6" class="thick-line" />
    <circle cx="-40" cy="20" r="10" class="thick-line" />

    <!-- Radiating Soundwaves with words & musical symbols -->
    <path d="M 270,-40 Q 320,20 270,80" stroke="#000000" stroke-width="6" stroke-linecap="round" fill="none" />
    <path d="M 310,-70 Q 380,20 310,110" stroke="#000000" stroke-width="7" stroke-linecap="round" fill="none" />
    <path d="M 350,-100 Q 440,20 350,140" stroke="#000000" stroke-width="8" stroke-linecap="round" fill="none" />

    <!-- Musical Notes & Speech Bubbles Floating -->
    <!-- Note 1 -->
    <circle cx="370" cy="-30" r="14" class="thick-line" />
    <path d="M 384,-30 L 384,-75 L 415,-70 L 415,-25" stroke="#000000" stroke-width="5" fill="none" />
    <circle cx="405" cy="-25" r="14" class="thick-line" />

    <!-- Big Speech Bubble to Color -->
    <g transform="translate(190, -220)">
      <path d="M 0,0 C -30,-40 20,-80 80,-80 C 140,-80 180,-40 180,0 C 180,40 130,70 70,60 L 30,85 L 35,55 C 5,50 0,25 0,0 Z" class="thick-line" />
      <text x="85" y="-15" text-anchor="middle" font-size="22" class="label">FREE SPEECH</text>
      <text x="85" y="15" text-anchor="middle" font-size="16" class="label">IS AWESOME!</text>
      <text x="85" y="40" text-anchor="middle" font-size="14" class="label">Kia Ora ${safeName}!</text>
    </g>
  </g>

  <!-- Child Creator Character (Left) -->
  <g id="child-character" transform="translate(110, 440)">
    <!-- Head -->
    <circle cx="60" cy="40" r="42" class="thick-line" />
    <!-- Hair -->
    <path d="M 20,35 Q 25,-5 60,-5 Q 95,-5 100,35 Q 80,15 60,15 Q 40,15 20,35 Z" class="thick-line" fill="#000000" />
    <!-- Big Happy Eyes -->
    <circle cx="45" cy="40" r="8" fill="#000000" />
    <circle cx="43" cy="37" r="2.5" fill="#ffffff" />
    <circle cx="75" cy="40" r="8" fill="#000000" />
    <circle cx="73" cy="37" r="2.5" fill="#ffffff" />
    <!-- Smile speaking into horn -->
    <path d="M 50,60 Q 60,75 75,60" stroke="#000000" stroke-width="4" stroke-linecap="round" fill="none" />
    <!-- Body with Cool Space T-shirt -->
    <path d="M 30,85 L 15,180 L 105,180 L 90,85 Z" class="thick-line" />
    <!-- Star on Shirt -->
    <polygon points="60,110 63,122 75,122 65,130 68,142 60,134 52,142 55,130 45,122 57,122" class="thick-line" />
    <!-- Arm holding the megaphone -->
    <path d="M 85,100 Q 120,80 150,75" stroke="#000000" stroke-width="12" stroke-linecap="round" fill="none" />
    <!-- Legs & Shoes -->
    <rect x="35" y="180" width="20" height="70" class="thick-line" />
    <rect x="65" y="180" width="20" height="70" class="thick-line" />
    <ellipse cx="40" cy="255" rx="18" ry="10" class="thick-line" />
    <ellipse cx="80" cy="255" rx="18" ry="10" class="thick-line" />
  </g>

  <!-- Super Puff laughing joyfully (Right) -->
  <g id="super-puff-laughing" transform="translate(560, 520)">
    <path d="M 40,30 Q 10,-30 -30,-20 Q 0,20 10,60 Z" class="thick-line" />
    <!-- Head -->
    <circle cx="60" cy="50" r="45" class="thick-line" />
    <!-- Snout & Huge Smile -->
    <path d="M 45,70 Q 70,105 95,70 Z" class="thick-line" />
    <circle cx="45" cy="40" r="8" fill="#000000" />
    <circle cx="75" cy="40" r="8" fill="#000000" />
    <!-- Little wings flapping with joy -->
    <path d="M 100,80 Q 150,40 140,0 Q 110,40 100,70" class="thick-line" />
    <path d="M 20,80 Q -30,40 -20,0 Q 10,40 20,70" class="thick-line" />
    <!-- Body -->
    <ellipse cx="60" cy="130" rx="40" ry="50" class="thick-line" />
    <!-- Laughing sparkles -->
    <polygon points="120,30 123,40 133,40 125,48 128,58 120,52 112,58 115,48 107,40 117,40" class="thick-line" />
    <polygon points="0,20 3,28 11,28 5,34 7,42 0,37 -7,42 -5,34 -11,28 -3,28" class="thick-line" />
  </g>

  <!-- Bottom Rhyme Box -->
  <rect x="50" y="830" width="700" height="115" rx="15" fill="#f8f8f8" stroke="#000000" stroke-width="4" />
  <text x="400" y="865" text-anchor="middle" font-size="20" class="label">"Say what you think, say what is true, your sovereign voice belongs to you!"</text>
  <text x="400" y="895" text-anchor="middle" font-size="18" class="label">Super Puff laughs: "Speak loud and clear, truth is the greatest sound to hear!"</text>
  <text x="400" y="930" text-anchor="middle" font-size="14" font-family="monospace" fill="#555555">★ Sovereign Ledger ID: 0x3e1a90c58d2f • Free Speech Node #09 ★</text>
</svg>`;

    case 3:
      // Page 3: Molecular Machine & Sacred Geometry Mandala (Directly echoing user video: Overlapping circles, energy pulses, Clecx cassette)
      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="100%" height="100%">
  <rect width="800" height="1000" fill="#ffffff" />
  <style>
    .thick-line { stroke: #000000; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; fill: #ffffff; }
    .bold-border { stroke: #000000; stroke-width: 8; fill: none; }
    .mandala-line { stroke: #000000; stroke-width: 4.5; fill: none; }
    .node-circle { stroke: #000000; stroke-width: 4; fill: #ffffff; }
    .label { font-family: 'Fredoka', 'Comic Sans MS', sans-serif; font-weight: bold; fill: #000000; }
  </style>

  <!-- Border -->
  <rect x="25" y="25" width="750" height="950" rx="20" class="bold-border" />
  <rect x="35" y="35" width="730" height="930" rx="14" stroke="#000000" stroke-width="2" stroke-dasharray="10,8" fill="none" />

  <!-- Header -->
  <text x="400" y="85" text-anchor="middle" font-size="34" class="label">PAGE 3: THE MOLECULAR MACHINE</text>
  <text x="400" y="120" text-anchor="middle" font-size="20" class="label">"Sacred Geometry & Quantum Mechanics for Young Geniuses!"</text>

  <!-- Sacred Geometry Molecular Mandala (Concentric, Intersecting circles matching video) -->
  <g id="sacred-geometry" transform="translate(400, 450)">
    <!-- Outer boundary coordinate circles -->
    <circle cx="0" cy="0" r="280" stroke="#000000" stroke-width="3" stroke-dasharray="12,8" fill="none" />
    <circle cx="0" cy="0" r="260" class="thick-line" />
    <circle cx="0" cy="0" r="230" stroke="#000000" stroke-width="2" fill="none" />

    <!-- 6 Intersecting Flower of Life Petal Rings -->
    <!-- Ring 0: Center -->
    <circle cx="0" cy="0" r="100" class="mandala-line" />
    <!-- 6 Surrounding Rings radius 100 -->
    <circle cx="100" cy="0" r="100" class="mandala-line" />
    <circle cx="50" cy="86.6" r="100" class="mandala-line" />
    <circle cx="-50" cy="86.6" r="100" class="mandala-line" />
    <circle cx="-100" cy="0" r="100" class="mandala-line" />
    <circle cx="-50" cy="-86.6" r="100" class="mandala-line" />
    <circle cx="50" cy="-86.6" r="100" class="mandala-line" />

    <!-- 6 Outer Rings radius 130 -->
    <circle cx="140" cy="0" r="90" stroke="#000000" stroke-width="3.5" fill="none" stroke-dasharray="6,4" />
    <circle cx="70" cy="121.2" r="90" stroke="#000000" stroke-width="3.5" fill="none" stroke-dasharray="6,4" />
    <circle cx="-70" cy="121.2" r="90" stroke="#000000" stroke-width="3.5" fill="none" stroke-dasharray="6,4" />
    <circle cx="-140" cy="0" r="90" stroke="#000000" stroke-width="3.5" fill="none" stroke-dasharray="6,4" />
    <circle cx="-70" cy="-121.2" r="90" stroke="#000000" stroke-width="3.5" fill="none" stroke-dasharray="6,4" />
    <circle cx="70" cy="-121.2" r="90" stroke="#000000" stroke-width="3.5" fill="none" stroke-dasharray="6,4" />

    <!-- Central Glowing Core Orb -->
    <circle cx="0" cy="0" r="35" class="thick-line" />
    <circle cx="0" cy="0" r="20" fill="#000000" />
    <circle cx="0" cy="0" r="8" fill="#ffffff" />

    <!-- Node Junction Orbs (Ready to be colored like glowing gems!) -->
    <!-- 6 Inner Nodes -->
    <circle cx="100" cy="0" r="14" class="node-circle" />
    <circle cx="50" cy="86.6" r="14" class="node-circle" />
    <circle cx="-50" cy="86.6" r="14" class="node-circle" />
    <circle cx="-100" cy="0" r="14" class="node-circle" />
    <circle cx="-50" cy="-86.6" r="14" class="node-circle" />
    <circle cx="50" cy="-86.6" r="14" class="node-circle" />

    <!-- 6 Outer Nodes -->
    <circle cx="173.2" cy="100" r="18" class="node-circle" />
    <circle cx="0" cy="200" r="18" class="node-circle" />
    <circle cx="-173.2" cy="100" r="18" class="node-circle" />
    <circle cx="-173.2" cy="-100" r="18" class="node-circle" />
    <circle cx="0" cy="-200" r="18" class="node-circle" />
    <circle cx="173.2" cy="-100" r="18" class="node-circle" />

    <!-- Molecular Axis Crosshairs -->
    <line x1="-250" y1="0" x2="250" y2="0" stroke="#000000" stroke-width="2" stroke-dasharray="8,6" />
    <line x1="0" y1="-250" x2="0" y2="250" stroke="#000000" stroke-width="2" stroke-dasharray="8,6" />

    <!-- Technical Callout Boxes (Whimsical Science for Kids) -->
    <g transform="translate(-230, -210)">
      <rect x="0" y="0" width="110" height="40" rx="6" class="thick-line" />
      <text x="55" y="25" text-anchor="middle" font-size="14" class="label">NODE: ATOM-1</text>
    </g>
    <g transform="translate(120, -210)">
      <rect x="0" y="0" width="110" height="40" rx="6" class="thick-line" />
      <text x="55" y="25" text-anchor="middle" font-size="14" class="label">ENERGY: 528 Hz</text>
    </g>
    <g transform="translate(-230, 180)">
      <rect x="0" y="0" width="110" height="40" rx="6" class="thick-line" />
      <text x="55" y="25" text-anchor="middle" font-size="14" class="label">ORBIT: CLEAN</text>
    </g>
    <g transform="translate(120, 180)">
      <rect x="0" y="0" width="110" height="40" rx="6" class="thick-line" />
      <text x="55" y="25" text-anchor="middle" font-size="14" class="label">DRAGON 9 SYNC</text>
    </g>
  </g>

  <!-- Little Super Puff Mascot holding a magnifying glass -->
  <g id="dragon-inspector" transform="translate(620, 680)">
    <circle cx="40" cy="40" r="30" class="thick-line" />
    <circle cx="30" cy="35" r="5" fill="#000000" />
    <circle cx="50" cy="35" r="5" fill="#000000" />
    <path d="M 32,50 Q 40,60 48,50" stroke="#000000" stroke-width="3" fill="none" />
    <!-- Magnifying glass -->
    <circle cx="-10" cy="20" r="22" class="thick-line" />
    <line x1="5" y1="35" x2="25" y2="55" stroke="#000000" stroke-width="8" stroke-linecap="round" />
  </g>

  <!-- Bottom Rhyme Box -->
  <rect x="50" y="830" width="700" height="115" rx="15" fill="#f8f8f8" stroke="#000000" stroke-width="4" />
  <text x="400" y="865" text-anchor="middle" font-size="20" class="label">"Circles in circles, spinning so bright, atoms and molecules dancing in light!"</text>
  <text x="400" y="895" text-anchor="middle" font-size="18" class="label">Sacred geometry, nature's design, the molecular engine of Dragon 9!</text>
  <text x="400" y="930" text-anchor="middle" font-size="14" font-family="monospace" fill="#555555">★ Sovereign Ledger ID: 0x77c2e0b514a3 • Quantum Blueprint #03 ★</text>
</svg>`;

    case 4:
      // Page 4: Sovereign Mesh ISP Rocket Node connecting creators
      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="100%" height="100%">
  <rect width="800" height="1000" fill="#ffffff" />
  <style>
    .thick-line { stroke: #000000; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; fill: #ffffff; }
    .bold-border { stroke: #000000; stroke-width: 8; fill: none; }
    .label { font-family: 'Fredoka', 'Comic Sans MS', sans-serif; font-weight: bold; fill: #000000; }
  </style>

  <!-- Border -->
  <rect x="25" y="25" width="750" height="950" rx="20" class="bold-border" />
  <rect x="35" y="35" width="730" height="930" rx="14" stroke="#000000" stroke-width="2" stroke-dasharray="10,8" fill="none" />

  <!-- Header -->
  <text x="400" y="85" text-anchor="middle" font-size="34" class="label">PAGE 4: THE SOVEREIGN MESH ROCKET</text>
  <text x="400" y="120" text-anchor="middle" font-size="20" class="label">"Peer-to-Peer, No Middleman, Freedom in Every Node!"</text>

  <!-- Big Futuristic Rocket Ship in Flight -->
  <g id="mesh-rocket" transform="translate(340, 220)">
    <!-- Rocket Nose Cone -->
    <path d="M 60,0 Q 20,80 0,160 L 120,160 Q 100,80 60,0 Z" class="thick-line" />
    <!-- Main Fuselage -->
    <rect x="0" y="160" width="120" height="200" rx="10" class="thick-line" />
    <!-- Big Porthole Window with Super Puff waving inside -->
    <circle cx="60" cy="220" r="42" class="thick-line" />
    <circle cx="60" cy="220" r="32" stroke="#000000" stroke-width="3" fill="none" />
    <circle cx="52" cy="215" r="4" fill="#000000" />
    <circle cx="68" cy="215" r="4" fill="#000000" />
    <path d="M 52,228 Q 60,236 68,228" stroke="#000000" stroke-width="3" fill="none" />

    <!-- Rocket Fins -->
    <path d="M 0,260 L -60,340 L 0,330 Z" class="thick-line" />
    <path d="M 120,260 L 180,340 L 120,330 Z" class="thick-line" />
    <!-- Center Fin -->
    <path d="M 50,280 L 70,280 L 60,350 Z" class="thick-line" />

    <!-- Thruster Nozzle & Plasma Exhaust Flames to Color -->
    <path d="M 20,360 L 100,360 L 110,390 L 10,390 Z" class="thick-line" />
    <!-- Big Flames -->
    <path d="M 15,390 Q -10,480 30,550 Q 60,490 60,420 Q 60,500 90,550 Q 130,480 105,390 Z" class="thick-line" />
    <path d="M 35,400 Q 60,480 75,440 Q 85,480 85,400 Z" class="thick-line" stroke-dasharray="6,4" />

    <!-- Antenna beaming WiFi / Mesh Waves -->
    <line x1="60" y1="0" x2="60" y2="-50" stroke="#000000" stroke-width="6" stroke-linecap="round" />
    <circle cx="60" cy="-55" r="10" class="thick-line" />
    <path d="M 35,-65 Q 60,-85 85,-65" stroke="#000000" stroke-width="4" fill="none" />
    <path d="M 20,-80 Q 60,-110 100,-80" stroke="#000000" stroke-width="5" fill="none" />
    <path d="M 5,-95 Q 60,-135 115,-95" stroke="#000000" stroke-width="6" fill="none" />
  </g>

  <!-- Mesh Nodes (Floating Satellites connecting creators) -->
  <!-- Node A (Left) -->
  <g transform="translate(100, 320)">
    <circle cx="40" cy="40" r="32" class="thick-line" />
    <text x="40" y="47" text-anchor="middle" font-size="14" class="label">NODE 1</text>
    <!-- Solar Panels -->
    <rect x="-30" y="25" width="30" height="30" class="thick-line" />
    <line x1="-15" y1="25" x2="-15" y2="55" stroke="#000000" stroke-width="2" />
    <rect x="72" y="25" width="30" height="30" class="thick-line" />
    <line x1="87" y1="25" x2="87" y2="55" stroke="#000000" stroke-width="2" />
    <!-- Connecting dashed beam to rocket -->
    <line x1="105" y1="50" x2="240" y2="150" stroke="#000000" stroke-width="3" stroke-dasharray="8,6" />
  </g>

  <!-- Node B (Right) -->
  <g transform="translate(600, 320)">
    <circle cx="40" cy="40" r="32" class="thick-line" />
    <text x="40" y="47" text-anchor="middle" font-size="14" class="label">NODE 9</text>
    <!-- Solar Panels -->
    <rect x="-30" y="25" width="30" height="30" class="thick-line" />
    <rect x="72" y="25" width="30" height="30" class="thick-line" />
    <!-- Connecting dashed beam -->
    <line x1="-30" y1="50" x2="-140" y2="150" stroke="#000000" stroke-width="3" stroke-dasharray="8,6" />
  </g>

  <!-- ${safeTheme} Floating Astronaut on the moon below -->
  <g transform="translate(120, 640)">
    <!-- Moon Crater Ground -->
    <path d="M -50,150 Q 200,90 400,140 Q 600,80 800,130" stroke="#000000" stroke-width="6" fill="none" />
    <ellipse cx="150" cy="140" rx="35" ry="12" class="thick-line" />
    <ellipse cx="380" cy="120" rx="55" ry="16" class="thick-line" />

    <!-- Cute Dino in Spacesuit holding a Flag with ${safeName} -->
    <g transform="translate(80, -20)">
      <circle cx="50" cy="50" r="35" class="thick-line" />
      <circle cx="42" cy="45" r="5" fill="#000000" />
      <circle cx="58" cy="45" r="5" fill="#000000" />
      <path d="M 40,75 L 20,130 L 80,130 L 60,75 Z" class="thick-line" />
      <!-- Flagpole -->
      <line x1="85" y1="30" x2="85" y2="140" stroke="#000000" stroke-width="5" />
      <path d="M 85,30 L 160,50 L 85,75 Z" class="thick-line" />
      <text x="110" y="56" text-anchor="middle" font-size="12" class="label">${safeName}</text>
    </g>
  </g>

  <!-- Bottom Rhyme Box -->
  <rect x="50" y="830" width="700" height="115" rx="15" fill="#f8f8f8" stroke="#000000" stroke-width="4" />
  <text x="400" y="865" text-anchor="middle" font-size="20" class="label">"No middleman controls our skies, peer-to-peer our signal flies!"</text>
  <text x="400" y="895" text-anchor="middle" font-size="18" class="label">From node to node the packets stream, together we build the sovereign dream!</text>
  <text x="400" y="930" text-anchor="middle" font-size="14" font-family="monospace" fill="#555555">★ Sovereign Ledger ID: 0x44bf91d2a890 • Mesh Block #4092 ★</text>
</svg>`;

    case 5:
      // Page 5: Lotus Nexus & Flower Piano with 432Hz / 528Hz Healer
      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="100%" height="100%">
  <rect width="800" height="1000" fill="#ffffff" />
  <style>
    .thick-line { stroke: #000000; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; fill: #ffffff; }
    .bold-border { stroke: #000000; stroke-width: 8; fill: none; }
    .label { font-family: 'Fredoka', 'Comic Sans MS', sans-serif; font-weight: bold; fill: #000000; }
  </style>

  <!-- Border -->
  <rect x="25" y="25" width="750" height="950" rx="20" class="bold-border" />
  <rect x="35" y="35" width="730" height="930" rx="14" stroke="#000000" stroke-width="2" stroke-dasharray="10,8" fill="none" />

  <!-- Header -->
  <text x="400" y="85" text-anchor="middle" font-size="34" class="label">PAGE 5: THE LOTUS NEXUS PIANO</text>
  <text x="400" y="120" text-anchor="middle" font-size="20" class="label">"Play the Flower Piano & Feel the 528Hz Harmonic Healing!"</text>

  <!-- Blooming Lotus Flower Piano (Centerpiece) -->
  <g id="lotus-piano" transform="translate(400, 470)">
    <!-- Concentric Healing Harmonic Resonance Waves -->
    <ellipse cx="0" cy="0" rx="280" ry="220" stroke="#000000" stroke-width="3" stroke-dasharray="14,10" fill="none" />
    <ellipse cx="0" cy="0" rx="240" ry="180" stroke="#000000" stroke-width="4" fill="none" />
    <ellipse cx="0" cy="0" rx="190" ry="140" stroke="#000000" stroke-width="3" stroke-dasharray="8,6" fill="none" />

    <!-- Lotus Petals as Piano Keys (8 Major Petals with Note Labels) -->
    <!-- Top Petal (528 Hz - Miracle Tone) -->
    <g transform="translate(0, -110)">
      <path d="M 0,-100 Q 50,-40 30,30 Q 0,40 -30,30 Q -50,-40 0,-100 Z" class="thick-line" />
      <text x="0" y="-30" text-anchor="middle" font-size="16" class="label">528 Hz</text>
      <text x="0" y="-10" text-anchor="middle" font-size="12" class="label">DO</text>
    </g>

    <!-- Top-Right Petal (639 Hz - Harmony) -->
    <g transform="rotate(45) translate(0, -110)">
      <path d="M 0,-100 Q 50,-40 30,30 Q 0,40 -30,30 Q -50,-40 0,-100 Z" class="thick-line" />
      <text x="0" y="-30" text-anchor="middle" font-size="16" class="label">639 Hz</text>
      <text x="0" y="-10" text-anchor="middle" font-size="12" class="label">RE</text>
    </g>

    <!-- Right Petal (741 Hz - Awakening) -->
    <g transform="rotate(90) translate(0, -110)">
      <path d="M 0,-100 Q 50,-40 30,30 Q 0,40 -30,30 Q -50,-40 0,-100 Z" class="thick-line" />
      <text x="0" y="-30" text-anchor="middle" font-size="16" class="label">741 Hz</text>
      <text x="0" y="-10" text-anchor="middle" font-size="12" class="label">MI</text>
    </g>

    <!-- Bottom-Right Petal (852 Hz) -->
    <g transform="rotate(135) translate(0, -110)">
      <path d="M 0,-100 Q 50,-40 30,30 Q 0,40 -30,30 Q -50,-40 0,-100 Z" class="thick-line" />
      <text x="0" y="-30" text-anchor="middle" font-size="16" class="label">852 Hz</text>
      <text x="0" y="-10" text-anchor="middle" font-size="12" class="label">FA</text>
    </g>

    <!-- Bottom Petal (963 Hz - Crown) -->
    <g transform="rotate(180) translate(0, -110)">
      <path d="M 0,-100 Q 50,-40 30,30 Q 0,40 -30,30 Q -50,-40 0,-100 Z" class="thick-line" />
      <text x="0" y="-30" text-anchor="middle" font-size="16" class="label">963 Hz</text>
      <text x="0" y="-10" text-anchor="middle" font-size="12" class="label">SOL</text>
    </g>

    <!-- Bottom-Left Petal (174 Hz - Foundation) -->
    <g transform="rotate(225) translate(0, -110)">
      <path d="M 0,-100 Q 50,-40 30,30 Q 0,40 -30,30 Q -50,-40 0,-100 Z" class="thick-line" />
      <text x="0" y="-30" text-anchor="middle" font-size="16" class="label">174 Hz</text>
      <text x="0" y="-10" text-anchor="middle" font-size="12" class="label">LA</text>
    </g>

    <!-- Left Petal (285 Hz) -->
    <g transform="rotate(270) translate(0, -110)">
      <path d="M 0,-100 Q 50,-40 30,30 Q 0,40 -30,30 Q -50,-40 0,-100 Z" class="thick-line" />
      <text x="0" y="-30" text-anchor="middle" font-size="16" class="label">285 Hz</text>
      <text x="0" y="-10" text-anchor="middle" font-size="12" class="label">TI</text>
    </g>

    <!-- Top-Left Petal (432 Hz - Universal Baseline) -->
    <g transform="rotate(315) translate(0, -110)">
      <path d="M 0,-100 Q 50,-40 30,30 Q 0,40 -30,30 Q -50,-40 0,-100 Z" class="thick-line" />
      <text x="0" y="-30" text-anchor="middle" font-size="16" class="label">432 Hz</text>
      <text x="0" y="-10" text-anchor="middle" font-size="12" class="label">HIGH DO</text>
    </g>

    <!-- Lotus Center Pod / Kinetic Fidget Spinner Element -->
    <circle cx="0" cy="0" r="55" class="thick-line" />
    <circle cx="0" cy="0" r="42" stroke="#000000" stroke-width="3" stroke-dasharray="6,4" fill="none" />
    <!-- 3 Spinner lobes in center -->
    <g transform="rotate(0)">
      <ellipse cx="0" cy="-22" rx="12" ry="16" class="thick-line" />
    </g>
    <g transform="rotate(120)">
      <ellipse cx="0" cy="-22" rx="12" ry="16" class="thick-line" />
    </g>
    <g transform="rotate(240)">
      <ellipse cx="0" cy="-22" rx="12" ry="16" class="thick-line" />
    </g>
    <circle cx="0" cy="0" r="14" fill="#000000" />
    <circle cx="0" cy="0" r="6" fill="#ffffff" />
  </g>

  <!-- Dancing Little Super Puff & ${safeName} with Musical Clef -->
  <g transform="translate(100, 660)">
    <!-- Treble Clef to color -->
    <path d="M 60,120 Q 30,90 50,60 Q 70,30 50,0 Q 35,-20 50,-40 Q 60,-50 50,-60 Q 40,-50 45,-30 L 45,140 Q 30,160 15,140" stroke="#000000" stroke-width="7" stroke-linecap="round" fill="none" />
    <circle cx="15" cy="140" r="8" fill="#000000" />
  </g>

  <!-- Bottom Rhyme Box -->
  <rect x="50" y="830" width="700" height="115" rx="15" fill="#f8f8f8" stroke="#000000" stroke-width="4" />
  <text x="400" y="865" text-anchor="middle" font-size="20" class="label">"Play on the petals of Flower Piano keys, 432 Hertz floats upon the breeze!"</text>
  <text x="400" y="895" text-anchor="middle" font-size="18" class="label">Healing harmonic tones ring all around, love and creator joy in every sound!</text>
  <text x="400" y="930" text-anchor="middle" font-size="14" font-family="monospace" fill="#555555">★ Sovereign Ledger ID: 0x99e4f20817b3 • Lotus Harmonic Station #528 ★</text>
</svg>`;

    case 6:
      // Page 6 / Month 6: The 528Hz Lotus Nexus Flower & Cosmic Bells
      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="100%" height="100%">
  <rect width="800" height="1000" fill="#ffffff" />
  <style>
    .thick-line { stroke: #000000; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; fill: #ffffff; }
    .bold-border { stroke: #000000; stroke-width: 8; fill: none; }
    .label { font-family: 'Fredoka', 'Comic Sans MS', sans-serif; font-weight: bold; fill: #000000; }
  </style>
  <rect x="25" y="25" width="750" height="950" rx="20" class="bold-border" />
  <rect x="35" y="35" width="730" height="930" rx="14" stroke="#000000" stroke-width="2" stroke-dasharray="10,8" fill="none" />
  <text x="400" y="85" text-anchor="middle" font-size="34" class="label">PAGE 6: 528Hz LOTUS FLOWER NEXUS</text>
  <text x="400" y="120" text-anchor="middle" font-size="20" class="label">"Harmonic Healing Frequencies for ${safeName}"</text>
  <g transform="translate(400, 460)">
    <circle cx="0" cy="0" r="180" class="thick-line" stroke-dasharray="20,12" stroke-width="8" />
    <circle cx="0" cy="0" r="130" class="thick-line" />
    <!-- Giant Lotus Petals around center -->
    <path d="M 0,0 C -50,-120 50,-120 0,0" class="thick-line" />
    <path d="M 0,0 C 120,-50 120,50 0,0" class="thick-line" />
    <path d="M 0,0 C 50,120 -50,120 0,0" class="thick-line" />
    <path d="M 0,0 C -120,50 -120,-50 0,0" class="thick-line" />
    <path d="M 0,0 C -80,-80 -20,-110 0,0" class="thick-line" />
    <path d="M 0,0 C 80,-80 110,-20 0,0" class="thick-line" />
    <path d="M 0,0 C 80,80 20,110 0,0" class="thick-line" />
    <path d="M 0,0 C -80,80 -110,20 0,0" class="thick-line" />
    <circle cx="0" cy="0" r="40" class="thick-line" />
    <text x="0" y="8" text-anchor="middle" font-size="16" class="label">528 Hz</text>
  </g>
  <rect x="50" y="830" width="700" height="115" rx="15" fill="#f8f8f8" stroke="#000000" stroke-width="4" />
  <text x="400" y="870" text-anchor="middle" font-size="19" class="label">"Play upon the petals of the flower keys, 528Hz floats upon the breeze!"</text>
  <text x="400" y="905" text-anchor="middle" font-size="16" class="label">Simple Science: Acoustic sound waves levitate water and soothe active minds.</text>
</svg>`;

    case 7:
      // Page 7 / Month 7: Solar Safari Brontosaurus
      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="100%" height="100%">
  <rect width="800" height="1000" fill="#ffffff" />
  <style>
    .thick-line { stroke: #000000; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; fill: #ffffff; }
    .bold-border { stroke: #000000; stroke-width: 8; fill: none; }
    .label { font-family: 'Fredoka', 'Comic Sans MS', sans-serif; font-weight: bold; fill: #000000; }
  </style>
  <rect x="25" y="25" width="750" height="950" rx="20" class="bold-border" />
  <rect x="35" y="35" width="730" height="930" rx="14" stroke="#000000" stroke-width="2" stroke-dasharray="10,8" fill="none" />
  <text x="400" y="85" text-anchor="middle" font-size="34" class="label">PAGE 7: SOLAR SAFARI DINOSAUR</text>
  <text x="400" y="120" text-anchor="middle" font-size="20" class="label">"Cruising Past The Sun With Solar Sails"</text>
  <!-- Smiling Long-Neck Dinosaur with Solar Wings -->
  <g transform="translate(400, 480)">
    <!-- Giant Sun in background -->
    <circle cx="-160" cy="-180" r="80" class="thick-line" />
    <path d="M -160,-280 L -160,-265 M -60,-180 L -75,-180 M -160,-80 L -160,-95 M -260,-180 L -245,-180" stroke="#000000" stroke-width="6" />
    <!-- Brontosaurus Body -->
    <ellipse cx="20" cy="80" rx="160" ry="100" class="thick-line" />
    <!-- Neck and Head -->
    <path d="M -100,60 Q -140,-80 -120,-160 Q -110,-200 -70,-190 Q -40,-180 -50,-150 Q -70,-90 -40,40" class="thick-line" />
    <circle cx="-85" cy="-175" r="8" fill="#000000" />
    <path d="M -90,-160 Q -75,-150 -60,-160" stroke="#000000" stroke-width="4" fill="none" />
    <!-- 4 Sturdy Legs -->
    <rect x="-100" y="150" width="45" height="110" rx="12" class="thick-line" />
    <rect x="-30" y="150" width="45" height="110" rx="12" class="thick-line" />
    <rect x="50" y="150" width="45" height="110" rx="12" class="thick-line" />
    <rect x="120" y="150" width="45" height="110" rx="12" class="thick-line" />
    <!-- Tail -->
    <path d="M 160,80 Q 260,100 280,30" stroke="#000000" stroke-width="14" stroke-linecap="round" fill="none" />
    <!-- Solar Sail Wings on back -->
    <polygon points="-40,0 20,-110 80,0" class="thick-line" />
    <polygon points="40,0 100,-100 140,0" class="thick-line" />
  </g>
  <rect x="50" y="830" width="700" height="115" rx="15" fill="#f8f8f8" stroke="#000000" stroke-width="4" />
  <text x="400" y="870" text-anchor="middle" font-size="19" class="label">"Catching solar rays upon his back, the friendly dino stays on track!"</text>
  <text x="400" y="905" text-anchor="middle" font-size="16" class="label">Simple Science: Solar light particles travel 300,000 km per second!</text>
</svg>`;

    case 8:
      // Page 8 / Month 8: Quantum Cloud Castle & Rainbow Bridge
      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="100%" height="100%">
  <rect width="800" height="1000" fill="#ffffff" />
  <style>
    .thick-line { stroke: #000000; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; fill: #ffffff; }
    .bold-border { stroke: #000000; stroke-width: 8; fill: none; }
    .label { font-family: 'Fredoka', 'Comic Sans MS', sans-serif; font-weight: bold; fill: #000000; }
  </style>
  <rect x="25" y="25" width="750" height="950" rx="20" class="bold-border" />
  <rect x="35" y="35" width="730" height="930" rx="14" stroke="#000000" stroke-width="2" stroke-dasharray="10,8" fill="none" />
  <text x="400" y="85" text-anchor="middle" font-size="34" class="label">PAGE 8: RAINBOW CLOUD REALM</text>
  <text x="400" y="120" text-anchor="middle" font-size="20" class="label">"Flying High Across the Lavender Sky"</text>
  <!-- Cloud Castle & Rainbow Arch -->
  <g transform="translate(400, 480)">
    <!-- Big Rainbow Arch -->
    <path d="M -280,200 A 280,240 0 0,1 280,200" stroke="#000000" stroke-width="18" fill="none" />
    <path d="M -250,200 A 250,210 0 0,1 250,200" stroke="#000000" stroke-width="14" fill="none" />
    <path d="M -220,200 A 220,180 0 0,1 220,200" stroke="#000000" stroke-width="12" fill="none" />
    <!-- Fluffy Clouds below -->
    <circle cx="-160" cy="180" r="60" class="thick-line" />
    <circle cx="-90" cy="150" r="70" class="thick-line" />
    <circle cx="0" cy="170" r="80" class="thick-line" />
    <circle cx="100" cy="150" r="70" class="thick-line" />
    <circle cx="170" cy="180" r="60" class="thick-line" />
    <!-- Cloud Castle on Top -->
    <rect x="-80" y="-80" width="160" height="120" rx="10" class="thick-line" />
    <polygon points="-80,-80 -40,-150 0,-80" class="thick-line" />
    <polygon points="0,-80 40,-150 80,-80" class="thick-line" />
    <circle cx="0" cy="-20" r="24" class="thick-line" />
  </g>
  <rect x="50" y="830" width="700" height="115" rx="15" fill="#f8f8f8" stroke="#000000" stroke-width="4" />
  <text x="400" y="870" text-anchor="middle" font-size="19" class="label">"Bouncing on the fluff of a lavender cloud, singing our dreams out loud!"</text>
  <text x="400" y="905" text-anchor="middle" font-size="16" class="label">Simple Science: Rainbows are 360-degree circles hidden by the earth horizon.</text>
</svg>`;

    case 9:
      // Page 9 / Month 9: Dragon 9 Synchrony Hour & Plasma Festival
      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="100%" height="100%">
  <rect width="800" height="1000" fill="#ffffff" />
  <style>
    .thick-line { stroke: #000000; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; fill: #ffffff; }
    .bold-border { stroke: #000000; stroke-width: 8; fill: none; }
    .label { font-family: 'Fredoka', 'Comic Sans MS', sans-serif; font-weight: bold; fill: #000000; }
  </style>
  <rect x="25" y="25" width="750" height="950" rx="20" class="bold-border" />
  <rect x="35" y="35" width="730" height="930" rx="14" stroke="#000000" stroke-width="2" stroke-dasharray="10,8" fill="none" />
  <text x="400" y="85" text-anchor="middle" font-size="34" class="label">PAGE 9: DRAGON 9 SYNCHRONISE HOUR</text>
  <text x="400" y="120" text-anchor="middle" font-size="20" class="label">"Nine Dragons Celebrate With Plasma Fireworks!"</text>
  <!-- Big 9 with Dragon Wings & Sparklers -->
  <g transform="translate(400, 460)">
    <!-- Gigantic Stylized 9 -->
    <circle cx="0" cy="-60" r="100" class="thick-line" stroke-width="16" />
    <path d="M 90,-40 Q 110,120 0,160 Q -70,180 -100,120" stroke="#000000" stroke-width="20" stroke-linecap="round" fill="none" />
    <!-- Dragon Crown on 9 -->
    <polygon points="-60,-150 0,-210 60,-150" class="thick-line" />
    <circle cx="0" cy="-210" r="14" class="thick-line" />
    <!-- Sparkler stars shooting outwards -->
    <polygon points="-180,-140 -160,-130 -150,-110 -140,-130 -120,-140 -140,-150 -150,-170 -160,-150" class="thick-line" />
    <polygon points="180,-140 160,-130 150,-110 140,-130 120,-140 140,-150 150,-170 160,-150" class="thick-line" />
    <polygon points="-160,80 -140,90 -130,110 -120,90 -100,80 -120,70 -130,50 -140,70" class="thick-line" />
    <polygon points="160,80 140,90 130,110 120,90 100,80 120,70 130,50 140,70" class="thick-line" />
  </g>
  <rect x="50" y="830" width="700" height="115" rx="15" fill="#f8f8f8" stroke="#000000" stroke-width="4" />
  <text x="400" y="870" text-anchor="middle" font-size="19" class="label">"Nine dragons gather at the turning of the year, spreading sovereign cheer!"</text>
  <text x="400" y="905" text-anchor="middle" font-size="16" class="label">Simple Science: The number 9 has cosmic symmetry—its multiples always sum to 9!</text>
</svg>`;

    case 10:
      // Page 10 / Month 10: Oceanic Starflight Bioluminescent Whale
      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="100%" height="100%">
  <rect width="800" height="1000" fill="#ffffff" />
  <style>
    .thick-line { stroke: #000000; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; fill: #ffffff; }
    .bold-border { stroke: #000000; stroke-width: 8; fill: none; }
    .label { font-family: 'Fredoka', 'Comic Sans MS', sans-serif; font-weight: bold; fill: #000000; }
  </style>
  <rect x="25" y="25" width="750" height="950" rx="20" class="bold-border" />
  <rect x="35" y="35" width="730" height="930" rx="14" stroke="#000000" stroke-width="2" stroke-dasharray="10,8" fill="none" />
  <text x="400" y="85" text-anchor="middle" font-size="34" class="label">PAGE 10: OCEANIC STARFLIGHT</text>
  <text x="400" y="120" text-anchor="middle" font-size="20" class="label">"The Bioluminescent Whale In Deep Velvet Waters"</text>
  <g transform="translate(400, 480)">
    <!-- Giant Whale Body -->
    <path d="M -220,20 Q -100,-120 120,-60 Q 200,-20 240,40 Q 180,100 80,120 Q -120,140 -220,20 Z" class="thick-line" />
    <!-- Whale Fin -->
    <path d="M -40,40 Q -70,120 -10,140 Q 10,80 -10,40" class="thick-line" />
    <!-- Whale Tail Flukes -->
    <path d="M 230,40 Q 280,0 270,-40 Q 240,-10 220,30 Q 240,70 270,100 Q 280,60 230,40" class="thick-line" />
    <circle cx="-160" cy="0" r="10" fill="#000000" />
    <!-- Water / Starlight Spout -->
    <path d="M -110,-90 Q -120,-160 -160,-200 M -100,-90 Q -90,-180 -70,-220 M -90,-90 Q -60,-160 0,-200" stroke="#000000" stroke-width="6" stroke-linecap="round" fill="none" />
    <!-- Little Floating Jellies -->
    <circle cx="-160" cy="180" r="20" class="thick-line" />
    <circle cx="160" cy="-140" r="18" class="thick-line" />
  </g>
  <rect x="50" y="830" width="700" height="115" rx="15" fill="#f8f8f8" stroke="#000000" stroke-width="4" />
  <text x="400" y="870" text-anchor="middle" font-size="19" class="label">"Deep beneath the ocean where the bioluminescents glow, a cosmic whale swims slow!"</text>
  <text x="400" y="905" text-anchor="middle" font-size="16" class="label">Simple Science: Bioluminescence produces cold light with 90% direct efficiency.</text>
</svg>`;

    case 11:
      // Page 11 / Month 11: Galactic Greenhouse & Cosmic Strawberries
      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="100%" height="100%">
  <rect width="800" height="1000" fill="#ffffff" />
  <style>
    .thick-line { stroke: #000000; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; fill: #ffffff; }
    .bold-border { stroke: #000000; stroke-width: 8; fill: none; }
    .label { font-family: 'Fredoka', 'Comic Sans MS', sans-serif; font-weight: bold; fill: #000000; }
  </style>
  <rect x="25" y="25" width="750" height="950" rx="20" class="bold-border" />
  <rect x="35" y="35" width="730" height="930" rx="14" stroke="#000000" stroke-width="2" stroke-dasharray="10,8" fill="none" />
  <text x="400" y="85" text-anchor="middle" font-size="34" class="label">PAGE 11: GALACTIC GREENHOUSE</text>
  <text x="400" y="120" text-anchor="middle" font-size="20" class="label">"Growing Star Strawberries in Zero Gravity"</text>
  <g transform="translate(400, 480)">
    <!-- Big Geodesic Greenhouse Dome -->
    <path d="M -220,180 A 220,200 0 0,1 220,180 Z" class="thick-line" />
    <path d="M 0,-20 L 0,180 M -120,40 L -120,180 M 120,40 L 120,180" stroke="#000000" stroke-width="4" stroke-dasharray="8,8" />
    <!-- Giant Star Strawberry -->
    <path d="M -60,40 C -80,-30 80,-30 60,40 C 40,110 -40,110 -60,40 Z" class="thick-line" />
    <!-- Strawberry Leaves -->
    <polygon points="-30,-40 0,-15 30,-40 15,-5 0,-10 -15,-5" class="thick-line" />
    <!-- Little Seeds -->
    <circle cx="-25" cy="20" r="4" fill="#000000" />
    <circle cx="0" cy="30" r="4" fill="#000000" />
    <circle cx="25" cy="20" r="4" fill="#000000" />
    <circle cx="-15" cy="60" r="4" fill="#000000" />
    <circle cx="15" cy="60" r="4" fill="#000000" />
  </g>
  <rect x="50" y="830" width="700" height="115" rx="15" fill="#f8f8f8" stroke="#000000" stroke-width="4" />
  <text x="400" y="870" text-anchor="middle" font-size="19" class="label">"Watering seedlings in the zero-gravity dome, delicious sweet star fruits for home!"</text>
  <text x="400" y="905" text-anchor="middle" font-size="16" class="label">Simple Science: Plants sense water in space through hydrotropism sensors.</text>
</svg>`;

    case 12:
      // Page 12 / Month 12: Mechanical Dragon Airship
      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="100%" height="100%">
  <rect width="800" height="1000" fill="#ffffff" />
  <style>
    .thick-line { stroke: #000000; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; fill: #ffffff; }
    .bold-border { stroke: #000000; stroke-width: 8; fill: none; }
    .label { font-family: 'Fredoka', 'Comic Sans MS', sans-serif; font-weight: bold; fill: #000000; }
  </style>
  <rect x="25" y="25" width="750" height="950" rx="20" class="bold-border" />
  <rect x="35" y="35" width="730" height="930" rx="14" stroke="#000000" stroke-width="2" stroke-dasharray="10,8" fill="none" />
  <text x="400" y="85" text-anchor="middle" font-size="34" class="label">PAGE 12: MECHANICAL DRAGON AIRSHIP</text>
  <text x="400" y="120" text-anchor="middle" font-size="20" class="label">"Steering By The Star Compass With Super Puff"</text>
  <g transform="translate(400, 460)">
    <!-- Giant Airship Dirigible Envelope -->
    <ellipse cx="0" cy="-60" rx="240" ry="110" class="thick-line" />
    <path d="M -240,-60 L 240,-60" stroke="#000000" stroke-width="4" stroke-dasharray="12,12" />
    <!-- Airship Gondola Basket -->
    <rect x="-100" y="90" width="200" height="70" rx="15" class="thick-line" />
    <circle cx="-50" cy="125" r="16" class="thick-line" />
    <circle cx="0" cy="125" r="16" class="thick-line" />
    <circle cx="50" cy="125" r="16" class="thick-line" />
    <!-- Suspension cables -->
    <line x1="-80" y1="50" x2="-80" y2="90" stroke="#000000" stroke-width="6" />
    <line x1="80" y1="50" x2="80" y2="90" stroke="#000000" stroke-width="6" />
    <!-- Rear Propeller -->
    <ellipse cx="250" cy="-60" rx="15" ry="50" class="thick-line" />
  </g>
  <rect x="50" y="830" width="700" height="115" rx="15" fill="#f8f8f8" stroke="#000000" stroke-width="4" />
  <text x="400" y="870" text-anchor="middle" font-size="19" class="label">"Turn the wooden wheel and set the compass true, flying across the velvet blue!"</text>
  <text x="400" y="905" text-anchor="middle" font-size="16" class="label">Simple Science: Compasses align with Earth's molten iron core magnetic field.</text>
</svg>`;

    case 13:
      // Page 13 / Month 13: Day Out of Time & Golden Crown of Peace
      return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="100%" height="100%">
  <rect width="800" height="1000" fill="#ffffff" />
  <style>
    .thick-line { stroke: #000000; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; fill: #ffffff; }
    .bold-border { stroke: #000000; stroke-width: 8; fill: none; }
    .label { font-family: 'Fredoka', 'Comic Sans MS', sans-serif; font-weight: bold; fill: #000000; }
  </style>
  <rect x="25" y="25" width="750" height="950" rx="20" class="bold-border" />
  <rect x="35" y="35" width="730" height="930" rx="14" stroke="#000000" stroke-width="2" stroke-dasharray="10,8" fill="none" />
  <text x="400" y="85" text-anchor="middle" font-size="34" class="label">PAGE 13: DAY OUT OF TIME CELEBRATION</text>
  <text x="400" y="120" text-anchor="middle" font-size="20" class="label">"The Great Harmonic Mandala & Crown of Peace"</text>
  <!-- Sacred 13-Cycle Mandala of Universal Peace -->
  <g transform="translate(400, 460)">
    <!-- 13 Outer Planetary Nodes -->
    <circle cx="0" cy="0" r="190" class="thick-line" stroke-dasharray="14,14" stroke-width="8" />
    <circle cx="0" cy="0" r="140" class="thick-line" />
    <circle cx="0" cy="0" r="80" class="thick-line" />
    <!-- Sovereign Crown in Center -->
    <polygon points="-50,20 -70,-30 -30,-10 0,-50 30,-10 70,-30 50,20" class="thick-line" stroke-width="8" />
    <circle cx="-70" cy="-30" r="8" fill="#000000" />
    <circle cx="0" cy="-50" r="10" fill="#000000" />
    <circle cx="70" cy="-30" r="8" fill="#000000" />
    <!-- 4 Cardinal Peace Rays -->
    <line x1="-140" y1="0" x2="-80" y2="0" stroke="#000000" stroke-width="8" />
    <line x1="80" y1="0" x2="140" y2="0" stroke="#000000" stroke-width="8" />
    <line x1="0" y1="-140" x2="0" y2="-80" stroke="#000000" stroke-width="8" />
    <line x1="0" y1="80" x2="0" y2="140" stroke="#000000" stroke-width="8" />
  </g>
  <rect x="50" y="830" width="700" height="115" rx="15" fill="#f8f8f8" stroke="#000000" stroke-width="4" />
  <text x="400" y="870" text-anchor="middle" font-size="19" class="label">"The thirteenth cycle closes round the sun, celebrating every victory we have won!"</text>
  <text x="400" y="905" text-anchor="middle" font-size="16" class="label">Simple Science: 13 lunar cycles of 28 days = 364 days + 1 Day Out of Time!</text>
</svg>`;

    default:
      return '';
  }
}

// Custom Cover SVG featuring Child's Name and "Super Puff tells the TIME: It's Dragon 9"
export function generateCoverSVG(childName: string, theme: string): string {
  const safeName = childName || 'Leo';
  const safeTheme = theme || 'Space Dinosaurs';

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="100%" height="100%">
  <!-- Vibrant Sovereign Cover Background with Decorative Frame -->
  <defs>
    <linearGradient id="cover-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a" />
      <stop offset="40%" stop-color="#1e1b4b" />
      <stop offset="80%" stop-color="#311042" />
      <stop offset="100%" stop-color="#090d16" />
    </linearGradient>
    <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f59e0b" />
      <stop offset="50%" stop-color="#fbbf24" />
      <stop offset="100%" stop-color="#d97706" />
    </linearGradient>
    <linearGradient id="cyan-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#06b6d4" />
      <stop offset="50%" stop-color="#22d3ee" />
      <stop offset="100%" stop-color="#3b82f6" />
    </linearGradient>
    <linearGradient id="plasma-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ec4899" />
      <stop offset="50%" stop-color="#8b5cf6" />
      <stop offset="100%" stop-color="#06b6d4" />
    </linearGradient>
  </defs>

  <rect width="800" height="1000" fill="url(#cover-bg)" />

  <!-- Outer Golden Border -->
  <rect x="25" y="25" width="750" height="950" rx="24" fill="none" stroke="url(#gold-grad)" stroke-width="8" />
  <rect x="38" y="38" width="724" height="924" rx="18" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="12,8" opacity="0.8" />

  <!-- Corner Ornaments (Sacred Geometry Nodes) -->
  <circle cx="50" cy="50" r="16" fill="#fbbf24" />
  <circle cx="750" cy="50" r="16" fill="#fbbf24" />
  <circle cx="50" cy="950" r="16" fill="#fbbf24" />
  <circle cx="750" cy="950" r="16" fill="#fbbf24" />

  <!-- Title Badge Top -->
  <g transform="translate(400, 110)">
    <!-- Glowing Banner Ribbons -->
    <path d="M -320,-45 L 320,-45 L 300,35 L -300,35 Z" fill="#0284c7" opacity="0.4" />
    <path d="M -300,-35 L 300,-35 L 280,25 L -280,25 Z" fill="#0f172a" stroke="url(#cyan-grad)" stroke-width="3" />
    <text x="0" y="0" text-anchor="middle" font-family="'Fredoka', sans-serif" font-size="28" font-weight="bold" fill="#38bdf8" letter-spacing="4">
      THE OFFICIAL SOVEREIGN CHILDREN'S BOOK
    </text>
  </g>

  <!-- MAIN TITLE: SUPER PUFF TELLS THE TIME: IT'S DRAGON 9 -->
  <g transform="translate(400, 210)">
    <text x="0" y="0" text-anchor="middle" font-family="'Fredoka', cursive, sans-serif" font-size="46" font-weight="900" fill="#facc15" stroke="#78350f" stroke-width="4">
      SUPER PUFF TELLS THE TIME
    </text>
    <text x="0" y="60" text-anchor="middle" font-family="'Space Grotesk', sans-serif" font-size="52" font-weight="900" fill="#ffffff" letter-spacing="3">
      IT'S <tspan fill="#f43f5e">DRAGON 9</tspan>!
    </text>
  </g>

  <!-- Child Custom Ribbon -->
  <g transform="translate(400, 330)">
    <rect x="-260" y="-30" width="520" height="60" rx="30" fill="url(#plasma-grad)" />
    <rect x="-255" y="-25" width="510" height="50" rx="25" fill="#0f172a" />
    <text x="0" y="8" text-anchor="middle" font-family="'Fredoka', sans-serif" font-size="28" font-weight="bold" fill="#fef08a">
      CREATED SPECIALLY FOR: <tspan fill="#38bdf8">${safeName.toUpperCase()}</tspan>
    </text>
  </g>

  <!-- Central Cover Art: Glowing Dragon Super Puff + Sacred Geometry Clockwork + Theme -->
  <g id="cover-centerpiece" transform="translate(400, 560)">
    <!-- Glowing Halo -->
    <circle cx="0" cy="0" r="180" fill="url(#cyan-grad)" opacity="0.15" />
    <circle cx="0" cy="0" r="150" stroke="#f59e0b" stroke-width="4" stroke-dasharray="15,10" fill="none" />

    <!-- Dragon 9 Clock with luminous roman / arabic time -->
    <circle cx="0" cy="0" r="120" fill="#1e1b4b" stroke="#38bdf8" stroke-width="4" />
    <!-- Clock Hands at 9 O'Clock (Dragon 9!) -->
    <line x1="0" y1="0" x2="-80" y2="0" stroke="#f59e0b" stroke-width="8" stroke-linecap="round" />
    <polygon points="-80,-12 -105,0 -80,12" fill="#f59e0b" />
    <line x1="0" y1="0" x2="0" y2="-90" stroke="#38bdf8" stroke-width="6" stroke-linecap="round" />
    <circle cx="0" cy="0" r="14" fill="#f43f5e" />

    <!-- Friendly Flying Super Puff Dragon -->
    <g transform="translate(-40, -40)">
      <!-- Dragon Body -->
      <ellipse cx="60" cy="30" rx="55" ry="42" fill="#22c55e" stroke="#15803d" stroke-width="4" />
      <ellipse cx="70" cy="35" rx="35" ry="25" fill="#fef08a" />
      <!-- Dragon Head -->
      <circle cx="110" cy="-10" r="32" fill="#22c55e" stroke="#15803d" stroke-width="4" />
      <ellipse cx="130" cy="-5" rx="18" ry="14" fill="#86efac" />
      <circle cx="125" cy="-8" r="3" fill="#000000" />
      <circle cx="105" cy="-18" r="8" fill="#ffffff" stroke="#000000" stroke-width="2" />
      <circle cx="107" cy="-18" r="4" fill="#000000" />
      <circle cx="120" cy="-18" r="8" fill="#ffffff" stroke="#000000" stroke-width="2" />
      <circle cx="122" cy="-18" r="4" fill="#000000" />
      <!-- Horns -->
      <path d="M 100,-35 Q 90,-60 110,-55 Z" fill="#fbbf24" stroke="#d97706" stroke-width="2" />
      <!-- Wings -->
      <path d="M 40,-10 Q 30,-70 80,-50 Q 60,-20 50,10 Z" fill="#a855f7" stroke="#7e22ce" stroke-width="3" />
      <!-- Plasma Puff Puffs of Smoke -->
      <circle cx="145" cy="0" r="10" fill="#38bdf8" opacity="0.8" />
      <circle cx="165" cy="-10" r="14" fill="#f43f5e" opacity="0.8" />
      <circle cx="190" cy="-15" r="18" fill="#fbbf24" opacity="0.9" />
    </g>

    <!-- Theme Tag Banner -->
    <g transform="translate(0, 150)">
      <rect x="-180" y="-20" width="360" height="40" rx="20" fill="#090d16" stroke="#f43f5e" stroke-width="2" />
      <text x="0" y="6" text-anchor="middle" font-family="'Space Grotesk', sans-serif" font-size="18" font-weight="bold" fill="#f472b6">
        THEME: ${safeTheme.toUpperCase()}
      </text>
    </g>
  </g>

  <!-- Feature Callout Pills (Free Speech, Advanced Science, Sovereign Ledger) -->
  <g transform="translate(400, 810)">
    <g transform="translate(-230, 0)">
      <rect x="-100" y="-18" width="200" height="36" rx="18" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />
      <text x="0" y="5" text-anchor="middle" font-family="'Fredoka', sans-serif" font-size="14" font-weight="bold" fill="#bae6fd">
        ★ FREE SPEECH HUMOR
      </text>
    </g>
    <g transform="translate(0, 0)">
      <rect x="-110" y="-18" width="220" height="36" rx="18" fill="#1e293b" stroke="#a855f7" stroke-width="2" />
      <text x="0" y="5" text-anchor="middle" font-family="'Fredoka', sans-serif" font-size="14" font-weight="bold" fill="#e9d5ff">
        ⚡ SIMPLE ADVANCED SCIENCE
      </text>
    </g>
    <g transform="translate(230, 0)">
      <rect x="-100" y="-18" width="200" height="36" rx="18" fill="#1e293b" stroke="#fbbf24" stroke-width="2" />
      <text x="0" y="5" text-anchor="middle" font-family="'Fredoka', sans-serif" font-size="14" font-weight="bold" fill="#fef08a">
        🔒 VERIFIABLE LEDGER ASSET
      </text>
    </g>
  </g>

  <!-- Blockchain Ledger Verification Stamp at Bottom -->
  <g transform="translate(400, 900)">
    <rect x="-300" y="-25" width="600" height="48" rx="12" fill="#050811" stroke="#334155" stroke-width="2" />
    <text x="0" y="-3" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="12" fill="#94a3b8">
      SOVEREIGN ASSET FINGERPRINT: 0x9D4E2...7B1A (BLOCK #9904)
    </text>
    <text x="0" y="15" text-anchor="middle" font-family="'Space Grotesk', sans-serif" font-size="11" fill="#38bdf8">
      Fluid Motion Mesh Network • Decentralized Dragon 9 Ecosystem • Verified 100% Unique
    </text>
  </g>
</svg>`;
}
