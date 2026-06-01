export interface Hole {
  number: number;
  par: number;
  name?: string;
}

export interface Course {
  name: string;
  holes: Hole[];
}

export interface PlayerScores {
  white: number[];
  black: number[];
}

// Sample 9-hole course
export const DEFAULT_COURSE: Course = {
  name: 'Beginner Course',
  holes: [
    { number: 1, par: 3, name: 'The Ace Run' },
    { number: 2, par: 4, name: 'Birdie Valley' },
    { number: 3, par: 3, name: 'Short Basket' },
    { number: 4, par: 4, name: 'Long Stretch' },
    { number: 5, par: 5, name: 'Monster' },
    { number: 6, par: 3, name: 'Quick One' },
    { number: 7, par: 4, name: 'Wind Hill' },
    { number: 8, par: 3, name: 'Tricky Spot' },
    { number: 9, par: 4, name: 'Finish Strong' },
  ],
};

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
