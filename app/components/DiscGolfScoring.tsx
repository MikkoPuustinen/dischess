'use client';

import { useState } from 'react';
import { Hole, calculateDiceFromScore } from '@/app/lib/courseData';

interface DiscGolfScoringProps {
  hole: Hole;
  playerColor: 'w' | 'b';
  onScoreSubmit: (score: number, diceCount: number) => void;
}

export default function DiscGolfScoring({ hole, playerColor, onScoreSubmit }: DiscGolfScoringProps) {
  const [score, setScore] = useState<string>('');
  const diceCount = score ? calculateDiceFromScore(parseInt(score), hole.par) : null;
  const playerName = playerColor === 'w' ? 'White' : 'Black';

  const handleSubmit = () => {
    if (score && !isNaN(parseInt(score))) {
      const parsedScore = parseInt(score);
      const dice = calculateDiceFromScore(parsedScore, hole.par);
      onScoreSubmit(parsedScore, dice);
      setScore('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="bg-slate-800 p-4 sm:p-6 rounded-lg w-full max-w-sm">
      <div className="text-white mb-4">
        <p className="text-lg sm:text-xl font-bold mb-2">Hole {hole.number}</p>
        <p className="text-xs sm:text-sm text-gray-300 mb-3 sm:mb-4">{hole.name} • Par {hole.par}</p>
        <p className="text-lg sm:text-xl font-bold text-purple-400 mb-4">{playerName}'s Turn</p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex gap-1 sm:gap-2 flex-wrap">
          {[...Array(hole.par + 3)].map((_, i) => {
            const strokeCount = hole.par - 2 + i;
            const isSelected = score === strokeCount.toString();
            return (
              <button
                key={strokeCount}
                onClick={() => setScore(strokeCount.toString())}
                className={`
                  flex-1 min-w-max py-2 px-2 sm:px-3 rounded font-bold transition-colors text-sm sm:text-base
                  ${isSelected
                    ? 'bg-purple-600 text-white'
                    : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                  }
                `}
              >
                {strokeCount}
              </button>
            );
          })}
        </div>

        <input
          type="number"
          value={score}
          onChange={(e) => setScore(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Or type score..."
          className="w-full px-3 py-2 bg-slate-700 text-white rounded border border-slate-600 focus:outline-none focus:border-purple-500 text-sm sm:text-base"
          min="1"
          max="20"
        />

        {diceCount !== null && (
          <div className="bg-purple-900 p-3 rounded text-center">
            <p className="text-purple-300 text-xs sm:text-sm mb-1">Score: {score}</p>
            <p className="text-white font-bold text-lg sm:text-xl">
              {diceCount} 🎲
            </p>
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={!score || isNaN(parseInt(score))}
          className={`
            w-full py-2 sm:py-3 px-4 rounded font-bold transition-colors text-sm sm:text-base
            ${score && !isNaN(parseInt(score))
              ? 'bg-green-600 hover:bg-green-700 text-white'
              : 'bg-gray-600 text-gray-400 cursor-not-allowed opacity-50'
            }
          `}
        >
          Submit & Play Chess
        </button>
      </div>
    </div>
  );
}
