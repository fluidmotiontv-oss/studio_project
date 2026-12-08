// 13-Month Sovereign Calendar & 18-Minute Flow Session Data Model
// Aligned with the Dragon 9 framework: 13 Lunar Synchronise Cycles (28 days x 13 + Day Out of Time)

import { ColoringPageData, FlowSessionConfig } from '../types';
import { generatePageSVG } from './lineArtTemplates';

export interface MonthDataDefinition {
  monthIndex: number; // 1 to 13
  defaultMonthName: string;
  seasonLabel: string;
  title: string;
  rhyme: string;
  scienceFact: string;
  visualTheme: string;
}

export const DEFAULT_13_MONTHS: MonthDataDefinition[] = [
  {
    monthIndex: 1,
    defaultMonthName: 'Dragon Awakening',
    seasonLabel: 'Cycle of Primordial Dawn',
    title: 'Super Puff Tells the Time: It is Dragon 9!',
    rhyme: 'Tick-tock, tick-tock, hear the cosmic bell,\nNine O\'Clock strikes where the dragons dwell!\nPack your crayons, hold your head up high,\nWe are painting rainbows in the morning sky!',
    scienceFact: 'Atomic clocks measure time using the precise microwave vibrations of cesium atoms vibrating 9,192,631,770 times each second!',
    visualTheme: 'Cosmic Clockwork & Gear Wheels',
  },
  {
    monthIndex: 2,
    defaultMonthName: 'Hatchling Blossom',
    seasonLabel: 'Cycle of Gentle Beginnings',
    title: 'Little Star Hatchling & The Golden Shell',
    rhyme: 'Crack, peek, flutter, a little snout appears,\nWiping away all shadows and all fears!\nWarm golden scales beneath the glowing sun,\nA brand new life of wonder has begun!',
    scienceFact: 'Dinosaur eggshells had microscopic pores allowing fresh oxygen to pass inside while the baby grew safely in the nest.',
    visualTheme: 'Golden Egg & Baby Dinosaur Hatchling',
  },
  {
    monthIndex: 3,
    defaultMonthName: 'Clockwork Moon',
    seasonLabel: 'Cycle of Celestial Gears',
    title: 'The Lunar Gear Machine & Star Rover',
    rhyme: 'Beep-boop goes the rover rolling on the moon,\nSinging to the stars a sweet mechanical tune!\nGears turn smoothly, wheels spin round and round,\nLeaving little tracks on dusty lunar ground!',
    scienceFact: 'Because the Moon has no atmosphere or wind, astronaut footprints made over 50 years ago remain untouched forever.',
    visualTheme: 'Lunar Craters, Rovers & Clockwork Spheres',
  },
  {
    monthIndex: 4,
    defaultMonthName: 'Molecular Harmony',
    seasonLabel: 'Cycle of Microscopic Wonder',
    title: 'The Nanobot Dance & DNA Double Helix',
    rhyme: 'Tiny, shiny atoms holding hands so tight,\nSpinning in a spiral of pure geometric light!\nLittle nano-helpers cleaning up the space,\nBuilding healthy cells with molecular grace!',
    scienceFact: 'If you unraveled all the DNA inside your body, it would stretch from the Earth to the Sun and back over 60 times!',
    visualTheme: 'DNA Helix Spiral & Friendly Nanobots',
  },
  {
    monthIndex: 5,
    defaultMonthName: 'Sovereign Castle',
    seasonLabel: 'Cycle of Sanctuary & Strength',
    title: 'The Dragon Treehouse & Spiral Slide',
    rhyme: 'Up the windy branches of the ancient tree,\nA sovereign fortress built for you and me!\nNo corporate cages, no locks upon the door,\nJust open imagination and dreams that soar!',
    scienceFact: 'Trees communicate with each other underground through an interconnected fungal mycorrhizal web called the "Wood Wide Web".',
    visualTheme: 'Castle Turrets, Treehouse & Spiral Slide',
  },
  {
    monthIndex: 6,
    defaultMonthName: 'Lotus Solfeggio',
    seasonLabel: 'Cycle of Harmonic Healing',
    title: 'The 528Hz Lotus Flower Piano',
    rhyme: 'Play upon the petals of the flower keys,\nFive hundred twenty-eight Hertz floats upon the breeze!\nHealing harmonic tones ring all around,\nLove and creator joy in every single sound!',
    scienceFact: 'Acoustic sound frequencies can levitate droplets of water through acoustic levitation using standing pressure waves.',
    visualTheme: 'Lotus Nexus Piano & Frequency Rings',
  },
  {
    monthIndex: 7,
    defaultMonthName: 'Solar Safari',
    seasonLabel: 'Cycle of Radiant Light',
    title: 'The Solar Sail Brontosaurus & Sunbeams',
    rhyme: 'Catching rays of light upon his giant back,\nThe gentle solar dino stays on track!\nCruising through the cosmos with a peaceful grin,\nWhere endless sunny adventures begin!',
    scienceFact: 'Photons from the sun travel at 300,000 km per second, taking just 8 minutes and 20 seconds to reach our eyes on Earth.',
    visualTheme: 'Solar Sail Wings & Star Dinosaur',
  },
  {
    monthIndex: 8,
    defaultMonthName: 'Rainbow Cloud Realm',
    seasonLabel: 'Cycle of Fluid Imagination',
    title: 'Cloud Castles & The Flying Pegasus Bridge',
    rhyme: 'Bouncing on the fluff of a lavender cloud,\nLaughing and singing our dreams out loud!\nA rainbow bridge between the earth and stars,\nCarrying our hearts past Jupiter and Mars!',
    scienceFact: 'Rainbows are actually complete 360-degree circles of light, but from the ground the horizon hides the bottom half.',
    visualTheme: 'Cumulus Cloud Bridges & Flying Pegasus',
  },
  {
    monthIndex: 9,
    defaultMonthName: 'Dragon 9 Synchrony',
    seasonLabel: 'Cycle of Cosmic Master Resonance',
    title: 'Dragon 9 Hour & Plasma Firework Festival',
    rhyme: 'Nine dragons gather at the turning of the year,\nSpitting friendly sparks of sovereign good cheer!\nSynchronising clocks to the beat of love and peace,\nWhere creator spark and freedom never cease!',
    scienceFact: 'The number 9 has unique mathematical symmetry: any number multiplied by 9 has digits that always add back up to 9!',
    visualTheme: 'Plasma Sparkles, Lanterns & Celestial Bells',
  },
  {
    monthIndex: 10,
    defaultMonthName: 'Oceanic Starflight',
    seasonLabel: 'Cycle of Deep Waters & Cosmic Depths',
    title: 'The Bioluminescent Whale & Coral Constellation',
    rhyme: 'Deep beneath the ocean where the bioluminescents glow,\nA cosmic starry whale swims calm and slow!\nLighting up the waters with an emerald beam,\nGuiding every child through their sweetest dream!',
    scienceFact: 'Deep sea bioluminescence is a chemical reaction that creates "cold light" where 90% of energy is turned directly into visible light.',
    visualTheme: 'Glowing Whale, Coral Reef & Jellies',
  },
  {
    monthIndex: 11,
    defaultMonthName: 'Galactic Garden',
    seasonLabel: 'Cycle of Abundance & Nurture',
    title: 'The Floating Greenhouse & Cosmic Strawberries',
    rhyme: 'Watering the seedlings in the zero-gravity dome,\nA cozy greenhouse garden we can call our home!\nStrawberries that sparkle like little red suns,\nHarvesting delicious joy for everyone!',
    scienceFact: 'Plants in zero gravity grow their roots toward nutrients and water using a specialized sensory mechanism called hydrotropism.',
    visualTheme: 'Glass Greenhouse Dome & Star Strawberries',
  },
  {
    monthIndex: 12,
    defaultMonthName: 'Cosmic Airship',
    seasonLabel: 'Cycle of Exploration & Courage',
    title: 'The Mechanical Dragon Airship & Star Compass',
    rhyme: 'Turn the wooden wheel and set the compass true,\nFlying through the starlight across the velvet blue!\nBrass propellers spinning with a gentle hum,\nReady for whatever wondrous times may come!',
    scienceFact: 'Magnetic compasses align with Earth\'s magnetic field created by molten iron churning deep within the planetary outer core.',
    visualTheme: 'Airship Dirigible, Propellers & Compass',
  },
  {
    monthIndex: 13,
    defaultMonthName: 'Day Out of Time',
    seasonLabel: 'Cycle of Transcendence & Renewal',
    title: 'The Great Harmonic Mandala & Crown of Peace',
    rhyme: 'The thirteenth lunar cycle closes round the sun,\nCelebrating every victory we have won!\nA day of timeless laughter, of dancing and of art,\nA sovereign creator crown in every little heart!',
    scienceFact: 'The Maya 13-moon calendar uses 13 months of exactly 28 days (364 days), with the 365th day dedicated to universal creative celebration.',
    visualTheme: 'Golden Mandala of Peace & Star Crown',
  },
];

// Build initial 13 coloring pages for a book
export function build13Pages(childName: string, theme: string): ColoringPageData[] {
  return DEFAULT_13_MONTHS.map((month) => ({
    pageNumber: month.monthIndex,
    monthName: month.defaultMonthName,
    title: month.title,
    storyRhyme: month.rhyme,
    scienceFact: month.scienceFact,
    visualDescription: `${month.visualTheme} customized for ${childName}'s ${theme}`,
    ledgerHash: `0x${(100000000000 + month.monthIndex * 89271635).toString(16)}...`,
    svgTemplate: generatePageSVG(month.monthIndex, childName, theme),
  }));
}

// Default 18-minute session configuration
export const DEFAULT_18_MINUTE_FLOW: FlowSessionConfig = {
  totalMinutes: 18,
  sessionTitle: '18-Minute Sovereign Creator Flow',
  backgroundFreq: 528,
  phases: [
    {
      id: 'phase-1',
      name: 'Grounding & Month Blessing',
      durationMinutes: 4,
      description: 'Tune into 528Hz, name your month, and breathe together as sovereign creators.',
      recommendedActivity: 'Choose your month name & listen to the Solfeggio bell chime.',
      color: 'from-amber-400 to-yellow-500',
    },
    {
      id: 'phase-2',
      name: 'Deep Creative Coloring Flow',
      durationMinutes: 8,
      description: 'Immersion in thick-line coloring with neon markers, buckets, and crayons.',
      recommendedActivity: 'Color the page with high contrast bright colors and plasma fills.',
      color: 'from-cyan-400 to-blue-500',
    },
    {
      id: 'phase-3',
      name: 'Storytime & Rhyme Reading',
      durationMinutes: 4,
      description: 'Read the rhyming story aloud together and explore the simple science fact.',
      recommendedActivity: 'Have mum or child read the story rhyme with Super Puff voices.',
      color: 'from-pink-400 to-rose-500',
    },
    {
      id: 'phase-4',
      name: 'Sovereign Affirmation & Sparks Mint',
      durationMinutes: 2,
      description: 'Affirm child\'s creative autonomy, mint +180 Creator Sparks, and celebrate!',
      recommendedActivity: 'Say the Sovereign Affirmation and claim free gifting sparks.',
      color: 'from-emerald-400 to-teal-500',
    },
  ],
};
