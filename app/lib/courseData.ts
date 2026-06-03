export interface Hole {
  number: number;
  par: number;
  name?: string;
}

export interface Course {
  name: string;
  holes: Hole[];
  id: string;
}

export interface PlayerScores {
  white: number[];
  black: number[];
}

// Sample 9-hole course
export const DEFAULT_COURSE: Course = {
  id: 'meilahti',
  name: 'Meilahden kiekkogolfrata',
  holes: [
    { number: 1, par: 3, name: 'Baltic Breeze' },
    { number: 2, par: 3, name: 'Pine Island' },
    { number: 3, par: 3, name: 'Sunny Clearing' },
    { number: 4, par: 3, name: 'Beach Shot' },
    { number: 5, par: 3, name: 'Hidden Trail' },
    { number: 6, par: 3, name: 'Tree Tango' },
    { number: 7, par: 3, name: 'Open Meadow' },
    { number: 8, par: 3, name: 'Shore Challenge' },
    { number: 9, par: 3, name: 'Meilahti Victory' },
    { number: 10, par: 3, name: 'Forest Gateway' },
    { number: 11, par: 3, name: 'Parkland Twist' },
    { number: 12, par: 3, name: 'Bush Bash' },
    { number: 13, par: 3, name: 'Open Lane' },
    { number: 14, par: 3, name: 'Birch Bend' },
    { number: 15, par: 3, name: 'Final Sprint' },
    { number: 16, par: 3, name: 'Hero\'s Finale' },
  ],
};

export const ADVANCED_COURSE: Course = {
  id: 'munkka',
  name: 'Munkkiniemen frisbeegolfrata',
  holes: [
    { number: 1, par: 3, name: 'Peninsula Gateway' },
    { number: 2, par: 3, name: 'Sacred Grove' },
    { number: 3, par: 3, name: 'Narrow Ridge' },
    { number: 4, par: 3, name: 'Steep Challenge' },
    { number: 5, par: 3, name: 'Dragon\'s Domain' },
    { number: 6, par: 3, name: 'Island Hop' },
    { number: 7, par: 3, name: 'Cliff Leap' },
    { number: 8, par: 3, name: 'Long Escape' },
    { number: 9, par: 3, name: 'Munkka Triumph' },
  ],
};

export const QUICK_COURSE: Course = {
  id: 'tali',
  name: 'Talin frisbeegolfpuisto',
  holes: [
    { number: 1, par: 5, name: 'The Long Opener' },
    { number: 2, par: 3, name: 'Quick Shot' },
    { number: 3, par: 3, name: 'Tree Slalom' },
    { number: 4, par: 3, name: 'Park Loop' },
    { number: 5, par: 3, name: 'Garden Path' },
    { number: 6, par: 3, name: 'Shaded Crossing' },
    { number: 7, par: 3, name: 'Open Field' },
    { number: 8, par: 3, name: 'Basket Run' },
    { number: 9, par: 3, name: 'Picnic Area Play' },
    { number: 10, par: 4, name: 'Hill Climber' },
    { number: 11, par: 3, name: 'Wooded Section' },
    { number: 12, par: 3, name: 'Stream Hop' },
    { number: 13, par: 3, name: 'Final Push' },
    { number: 14, par: 3, name: 'Descender' },
    { number: 15, par: 3, name: 'Wide Open' },
    { number: 16, par: 3, name: 'Brush Alley' },
    { number: 17, par: 4, name: 'Championship Close' },
    { number: 18, par: 3, name: 'Tali Victory Lap' },
  ],
};

export const COURSES = [DEFAULT_COURSE, ADVANCED_COURSE, QUICK_COURSE];

/**
 * Calculate number of dice rolls based on score vs par
 * Better performance (birdie/eagle) = more dice
 */
export function calculateDiceFromScore(score: number, par: number): number {
  const differential = score - par;
  
  if (differential <= -2) return 5; // Double birdie or better
  if (differential === -1) return 4; // Birdie
  if (differential === 0) return 3;  // Par
  if (differential === 1) return 2;  // Bogey
  return 1;                          // Double bogey or worse
}

/**
 * Initialize empty scores for both players
 */
export function initializeScores(course: Course): PlayerScores {
  return {
    white: Array(course.holes.length).fill(0),
    black: Array(course.holes.length).fill(0),
  };
}
