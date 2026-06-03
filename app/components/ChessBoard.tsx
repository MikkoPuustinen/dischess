'use client';

import { useState, useEffect } from 'react';
import { Chess } from 'chess.js';
import Image from 'next/image';
import DiscGolfScoring from './DiscGolfScoring';
import CourseSelection from './CourseSelection';
import { DEFAULT_COURSE, initializeScores, PlayerScores, Course } from '@/app/lib/courseData';

const PIECE_IMAGES: Record<string, string> = {
  'K': '/pieces/white-king.svg',
  'Q': '/pieces/white-queen.svg',
  'B': '/pieces/white-bishop.svg',
  'N': '/pieces/white-knight.svg',
  'R': '/pieces/white-rook.svg',
  'P': '/pieces/white-pawn.svg',
  'k': '/pieces/black-king.svg',
  'q': '/pieces/black-queen.svg',
  'b': '/pieces/black-bishop.svg',
  'n': '/pieces/black-knight.svg',
  'r': '/pieces/black-rook.svg',
  'p': '/pieces/black-pawn.svg',
};

const PIECE_NAMES: Record<string, string> = {
  'K': 'King',
  'Q': 'Queen',
  'B': 'Bishop',
  'N': 'Knight',
  'R': 'Rook',
  'P': 'Pawn',
};

type PieceType = 'K' | 'Q' | 'B' | 'N' | 'R' | 'P';

export default function ChessBoard() {
  const [game, setGame] = useState<Chess | null>(null);
  const [activePlayer, setActivePlayer] = useState<'w' | 'b'>('w');
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [validMoves, setValidMoves] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [rolledPieces, setRolledPieces] = useState<PieceType[]>([]);
  const [movedCounts, setMovedCounts] = useState<Record<string, number>>({});
  const [gameStarted, setGameStarted] = useState(false);
  const [piecesWithMoves, setPiecesWithMoves] = useState<Set<PieceType>>(new Set());
  const [currentHole, setCurrentHole] = useState(0);
  const [playerScores, setPlayerScores] = useState<PlayerScores | null>(null);
  const [awaitingDiscGolfScore, setAwaitingDiscGolfScore] = useState(false);
  const [holeScores, setHoleScores] = useState<{ white: number | null; black: number | null }>({ white: null, black: null });
  const [holeDiceCount, setHoleDiceCount] = useState<{ white: number | null; black: number | null }>({ white: null, black: null });
  const [currentPlayerScoring, setCurrentPlayerScoring] = useState<'w' | 'b'>('w');
  const [noValidMovesForRoll, setNoValidMovesForRoll] = useState(false);
  const [winner, setWinner] = useState<'w' | 'b' | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  const handleCourseSelect = (course: Course) => {
    setSelectedCourse(course);
    const c = new Chess();
    setGame(c);
    setActivePlayer(c.turn());
    setPlayerScores(initializeScores(course));
    setAwaitingDiscGolfScore(true);
  };

  useEffect(() => {
    // Don't initialize game until course is selected
  }, []);

  const countRolled = (t: PieceType) => rolledPieces.filter(p => p === t).length;
  const countMoved = (t: PieceType) => movedCounts[t] || 0;

  const getPiecesWithLegalMoves = (gameState: Chess, player: 'w' | 'b'): Set<PieceType> => {
    const pieces = new Set<PieceType>();
    const board = gameState.board();

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (!piece || piece.color !== player) continue;

        const square = (String.fromCharCode(97 + col) + (8 - row)) as any;
        const moves = gameState.moves({ square, verbose: true });
        if (moves.length > 0) pieces.add(piece.type.toUpperCase() as PieceType);
      }
    }
    return pieces;
  };

  const checkIfKingCaptured = (gameState: Chess): 'w' | 'b' | null => {
    const board = gameState.board();
    let whiteKingExists = false;
    let blackKingExists = false;

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (!piece) continue;
        if (piece.type === 'k' && piece.color === 'w') whiteKingExists = true;
        if (piece.type === 'k' && piece.color === 'b') blackKingExists = true;
      }
    }

    if (!whiteKingExists) return 'b'; // Black captured white's king
    if (!blackKingExists) return 'w'; // White captured black's king
    return null; // Both kings present
  };

  // Apply a move but keep active player the same (so player can move multiple times)
  const applyMovePreserveActive = (from: string, to: string) => {
    if (!game) return null;
    
    // Check what piece is at the destination before the move
    const targetPiece = game.get(to as any);
    const kingWillBeCaptured = targetPiece && targetPiece.type === 'k';
    
    const fen = game.fen();
    const parts = fen.split(' ');
    parts[1] = activePlayer; // set active color to our activePlayer
    const temp = new Chess(parts.join(' '));
    temp.move({ from, to });
    
    if (kingWillBeCaptured) {
      // King was captured - return temp game (FEN will be invalid but we don't need it)
      return temp;
    }
    
    // after move, set active color back to activePlayer so turn doesn't switch
    const newFenParts = temp.fen().split(' ');
    newFenParts[1] = activePlayer;
    try {
      const newGame = new Chess(newFenParts.join(' '));
      return newGame;
    } catch (e) {
      // If FEN is invalid (shouldn't happen in normal play), return the temp game
      return temp;
    }
  };

  const rollDice = (diceCount: number = 3) => {
    if (!game) return;

    const pieces: PieceType[] = ['K', 'Q', 'B', 'N', 'R', 'P'];
    const rolled: PieceType[] = [];
    for (let i = 0; i < diceCount; i++) rolled.push(pieces[Math.floor(Math.random() * pieces.length)]);

    // compute which piece types currently have legal moves for active player
    const availablePieces = getPiecesWithLegalMoves(game, activePlayer);
    setRolledPieces(rolled);
    setMovedCounts({});
    setPiecesWithMoves(availablePieces);
    setGameStarted(true);

    // if none of the rolled pieces currently have moves, show pass button instead of auto-passing
    const anyRollHasMove = rolled.some(p => availablePieces.has(p));
    if (!anyRollHasMove) {
      setNoValidMovesForRoll(true);
    }
  };

  const handleDiscGolfScore = (score: number, diceCount: number) => {
    if (!playerScores) return;

    // Record the score for the current player
    const updatedScores = { ...playerScores };
    if (currentPlayerScoring === 'w') {
      updatedScores.white[currentHole] = score;
    } else {
      updatedScores.black[currentHole] = score;
    }
    setPlayerScores(updatedScores);

    // Store this player's dice count for this hole
    const updatedDiceCount = { ...holeDiceCount };
    const playerKey = currentPlayerScoring === 'w' ? 'white' : 'black';
    updatedDiceCount[playerKey] = diceCount;
    setHoleDiceCount(updatedDiceCount);

    // Update hole scores
    const updatedHoleScores = { ...holeScores };
    updatedHoleScores[playerKey] = score;
    setHoleScores(updatedHoleScores);

    // If white just scored, switch to black. If black just scored, show chessboard
    if (currentPlayerScoring === 'w') {
      setCurrentPlayerScoring('b');
    } else {
      // Both players have now scored, show chess board
      setAwaitingDiscGolfScore(false);
      setActivePlayer('w');
    }
  };

  const getSquareColor = (row: number, col: number): string => {
    return (row + col) % 2 === 0 ? 'bg-amber-100' : 'bg-amber-700';
  };

  const canMovePiece = (piece: any): boolean => {
    console.log("can move? ", piece, activePlayer);
    if (!piece) return false;
    if (piece.color !== activePlayer) return false;
    const upperType = piece.type.toUpperCase() as PieceType;
    const rolledCount = countRolled(upperType);
    const movedCount = countMoved(upperType);
    console.log(rolledCount, movedCount);
    return rolledCount > movedCount; // allow multiple moves if rolled multiple times
  };

  const handleSquareClick = (square: string) => {
    if (!game || !gameStarted || rolledPieces.length === 0 || winner) return;

    const tempGame = new Chess(game.fen());
    const piece = tempGame.get(square as any);

    if (selectedSquare === square) {
      setSelectedSquare(null);
      setValidMoves([]);
      return;
    }

    if (selectedSquare) {
      const moves = tempGame.moves({ square: selectedSquare as any, verbose: true });
      const move = moves.find(m => m.to === square);

      if (move) {
        const fromPiece = tempGame.get(selectedSquare as any);
        if (fromPiece && canMovePiece(fromPiece)) {
          const newGame = applyMovePreserveActive(selectedSquare, square);
          if (newGame) {
            setGame(newGame);
            setHistory([...history, `${selectedSquare}${square}`]);

            const movedType = fromPiece.type.toUpperCase() as PieceType;
            setMovedCounts({ ...movedCounts, [movedType]: countMoved(movedType) + 1 });

            // Check if a king was captured
            const kingCapturedBy = checkIfKingCaptured(newGame);
            if (kingCapturedBy) {
              setWinner(kingCapturedBy);
              return;
            }

            // recalc pieces with moves (some may become available after this move)
            const nextPiecesWithMoves = getPiecesWithLegalMoves(newGame, activePlayer);
            setPiecesWithMoves(nextPiecesWithMoves);

            setSelectedSquare(null);
            setValidMoves([]);
          }
        }
      } else if (piece && canMovePiece(piece)) {
        setSelectedSquare(square);
        const moves = tempGame.moves({ square: square as any, verbose: true }).map(m => m.to);
        setValidMoves(moves);
      }
      return;
    }

    if (piece && canMovePiece(piece)) {
      setSelectedSquare(square);
      const moves = tempGame.moves({ square: square as any, verbose: true }).map(m => m.to);
      setValidMoves(moves);
    }
  };

  const endTurn = () => {
    if (!game) return;
    
    const next = activePlayer === 'w' ? 'b' : 'w';
    const fenParts = game.fen().split(' ');
    fenParts[1] = next;
    const newGame = new Chess(fenParts.join(' '));

    setGame(newGame);
    setSelectedSquare(null);
    setValidMoves([]);
    setRolledPieces([]);
    setMovedCounts({});
    setGameStarted(false);
    setPiecesWithMoves(new Set());
    setNoValidMovesForRoll(false);

    // Check if both players have had their turn in this hole
    if (activePlayer === 'w') {
      // White just finished, now it's Black's turn
      setActivePlayer('b');
    } else {
      // Black just finished, time for next hole - reset for white
      setActivePlayer('w');
      setCurrentHole(prev => Math.min(prev + 1, selectedCourse?.holes.length ?? 1 - 1));
      setHoleScores({ white: null, black: null });
      setHoleDiceCount({ white: null, black: null });
      setCurrentPlayerScoring('w');
      setAwaitingDiscGolfScore(true);
    }
  };

  const resetGame = () => {
    setSelectedCourse(null);
    setGame(null);
    setActivePlayer('w');
    setSelectedSquare(null);
    setValidMoves([]);
    setHistory([]);
    setRolledPieces([]);
    setMovedCounts({});
    setGameStarted(false);
    setPiecesWithMoves(new Set());
    setCurrentHole(0);
    setPlayerScores(null);
    setAwaitingDiscGolfScore(false);
    setHoleScores({ white: null, black: null });
    setHoleDiceCount({ white: null, black: null });
    setCurrentPlayerScoring('w');
    setNoValidMovesForRoll(false);
    setWinner(null);
  };

  // Show course selection screen if no course selected
  if (!selectedCourse) {
    return <CourseSelection onSelectCourse={handleCourseSelect} />;
  }

  if (!game || !playerScores) return <div className="text-white">Loading...</div>;

  // Show disc golf scoring UI if waiting for score
  if (awaitingDiscGolfScore && currentHole < selectedCourse.holes.length) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 p-4 sm:p-8">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-6 sm:mb-8">dischess</h1>
        <DiscGolfScoring
          hole={selectedCourse.holes[currentHole]}
          playerColor={currentPlayerScoring}
          onScoreSubmit={handleDiscGolfScore}
        />
      </div>
    );
  }

  // If all holes completed, show game over state
  if (currentHole >= selectedCourse.holes.length) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 p-4 sm:p-8">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-6 sm:mb-8">dischess</h1>
        <div className="bg-slate-800 p-6 sm:p-8 rounded-lg max-w-md text-white text-center w-full">
          <p className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">
            {winner ? 'Game Over!' : 'All Holes Completed!'}
          </p>
          <p className="text-gray-300 mb-4 sm:mb-6 text-sm sm:text-base">
            {winner 
              ? `King captured! ${winner === 'w' ? 'White' : 'Black'} wins!`
              : game.isGameOver() 
                ? game.isCheckmate() 
                  ? `Checkmate! ${game.turn() === 'w' ? 'Black' : 'White'} wins!`
                  : 'Game Over!'
                : 'Continue playing chess or start a new game.'}
          </p>
          <button
            onClick={resetGame}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 sm:py-3 px-4 sm:px-6 rounded transition-colors w-full text-sm sm:text-base"
          >
            New Game
          </button>
        </div>
      </div>
    );
  }

  const board = game.board();
  const moveableTypes = Array.from(piecesWithMoves).filter(p => rolledPieces.includes(p));
  const pendingMovesNeeded = moveableTypes.reduce((sum, t) => sum + Math.max(0, countRolled(t) - countMoved(t)), 0);
  const allPiecesMoved = pendingMovesNeeded === 0;

  return (
    <div className="flex flex-col items-center justify-start min-h-screen bg-slate-900 p-2 sm:p-4 md:p-8">
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-4 sm:mb-6">dischess</h1>
      
      <div className="flex flex-col md:flex-row gap-2 md:gap-8 mb-4 md:mb-8 w-full items-center md:items-start md:justify-center px-2 md:px-0">
        <div className="flex justify-center w-full md:w-auto max-w-full">
          <div className="bg-black p-1 sm:p-2 rounded-lg shadow-lg w-full md:w-auto max-w-full">
            <div className="inline-block border-2 sm:border-4 md:border-8 border-amber-900 w-full md:w-auto">
              {board.map((row, rowIdx) => (
                <div key={rowIdx} className="flex w-full md:w-auto">
                  {row.map((piece, colIdx) => {
                    const square = String.fromCharCode(97 + colIdx) + (8 - rowIdx);
                    const isValidMove = validMoves.includes(square);
                    const hasCapture = isValidMove && piece;
                    const isSelected = square === selectedSquare;
                    
                    return (
                      <button
                        key={square}
                        onClick={() => handleSquareClick(square)}
                        className={`
                          flex-1 aspect-square md:w-16 md:h-16 flex items-center justify-center
                          transition-all duration-100 cursor-pointer relative
                          ${getSquareColor(rowIdx, colIdx)}
                          ${isSelected ? 'opacity-60' : ''}
                          hover:opacity-80
                        `}
                      >
                        {piece && (
                          <Image
                            src={PIECE_IMAGES[piece.color === 'w' ? piece.type.toUpperCase() : piece.type.toLowerCase()]}
                            alt={`${piece.color === 'w' ? 'white' : 'black'}-${piece.type}`}
                            width={64}
                            height={64}
                            priority
                            className="w-full h-full object-contain p-1"
                          />
                        )}
                        {isValidMove && !hasCapture && (
                          <div className="absolute w-1 h-1 sm:w-2 sm:h-2 md:w-3 md:h-3 bg-green-400 rounded-full opacity-70 pointer-events-none"></div>
                        )}
                        {hasCapture && (
                          <div className="absolute inset-1 sm:inset-1.5 md:inset-2 border-2 md:border-4 border-red-500 rounded-full opacity-70 pointer-events-none"></div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:gap-4 text-white w-full md:w-64">
          <div className="bg-slate-800 p-3 sm:p-4 rounded-lg">
            <p className="text-xs sm:text-sm text-gray-400 mb-2">Hole {currentHole + 1}/{selectedCourse.holes.length}</p>
            <p className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">
              {activePlayer === 'w' ? 'White' : 'Black'}'s Turn
            </p>
            
            {!gameStarted ? (
              <button
                onClick={() => {
                  const diceCount = activePlayer === 'w' ? holeDiceCount.white : holeDiceCount.black;
                  rollDice(diceCount || 3);
                }}
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 sm:py-3 px-4 sm:px-6 rounded transition-colors w-full text-sm sm:text-base"
              >
                Roll Dice ({activePlayer === 'w' ? holeDiceCount.white : holeDiceCount.black || 3})
              </button>                                
            ) : noValidMovesForRoll ? (
              <>
                <div className="mb-3 sm:mb-4 p-3 bg-red-900 rounded">
                  <p className="text-sm text-red-200">No valid moves for any rolled pieces!</p>
                </div>
                <button
                  onClick={endTurn}
                  className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 sm:py-3 px-4 sm:px-6 rounded transition-colors w-full text-sm sm:text-base"
                >
                  Pass Turn
                </button>
              </>
            ) : (
              <>
                <div className="mb-3 sm:mb-4">
                  <p className="text-xs sm:text-sm mb-2">Rolled pieces:</p>
                  <div className="flex gap-2 mb-2 flex-wrap">
                    {rolledPieces.map((piece, idx) => {
                      const moved = countMoved(piece);
                      const rolledCount = countRolled(piece);
                      const hasMove = piecesWithMoves.has(piece);
                      const isSatisfied = moved >= rolledCount || !hasMove;
                      return (
                        <div
                          key={`${piece}-${idx}`}
                          className={`
                            flex flex-col items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded border-2 p-1
                            ${!hasMove
                              ? 'border-gray-500 bg-gray-800 opacity-50'
                              : isSatisfied
                              ? 'border-green-500 bg-green-900'
                              : 'border-yellow-400 bg-yellow-900'
                            }
                          `}
                          title={PIECE_NAMES[piece] + (hasMove ? '' : ' (no moves)')}
                        >
                          <Image
                            src={PIECE_IMAGES[piece]}
                            alt={piece}
                            width={28}
                            height={28}
                            className="w-6 h-6 sm:w-7 sm:h-7"
                          />
                          <div className="text-xs text-gray-300 mt-0.5">{moved}/{rolledCount}</div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-gray-300">
                    {pendingMovesNeeded} move(s) remaining
                  </p>
                </div>

                <button
                  onClick={endTurn}
                  disabled={!allPiecesMoved}
                  className={`
                    text-white font-bold py-2 px-3 sm:px-4 rounded transition-colors w-full text-sm sm:text-base
                    ${allPiecesMoved
                      ? 'bg-blue-600 hover:bg-blue-700'
                      : 'bg-gray-600 cursor-not-allowed opacity-50'
                    }
                  `}
                >
                  End Turn
                </button>
              </>
            )}
          </div>

          <div className="bg-slate-800 p-3 sm:p-4 rounded-lg w-full">
            <p className="text-lg sm:text-xl mb-3 sm:mb-4 font-bold">Status</p>
            {winner ? (
              <>
                <p className="text-base sm:text-lg mb-3 sm:mb-4 font-bold text-yellow-300">
                  King captured! {winner === 'w' ? 'White' : 'Black'} wins!
                </p>
              </>
            ) : game.isGameOver() ? (
              <>
                <p className="text-base sm:text-lg mb-3 sm:mb-4 font-bold">
                  {game.isCheckmate() 
                    ? `Checkmate! ${game.turn() === 'w' ? 'Black' : 'White'} wins!`
                    : game.isDraw()
                    ? 'Draw!'
                    : 'Game Over!'}
                </p>
              </>
            ) : (
              <>
                {game.inCheck() && <p className="text-red-400 font-bold mb-2">Check!</p>}
              </>
            )}

            <button
              onClick={resetGame}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition-colors w-full text-sm sm:text-base"
            >
              New Game
            </button>
          </div>
        </div>
      </div>

      {history.length > 0 && (
        <div className="mt-4 sm:mt-8 bg-slate-800 p-3 sm:p-4 rounded-lg w-full md:max-w-2xl">
          <h2 className="text-white font-bold mb-2 text-sm sm:text-base">Move History:</h2>
          <p className="text-gray-300 text-xs sm:text-sm break-words">
            {history.map((move, idx) => (
              <span key={idx}>
                {idx > 0 && ' '}
                {idx % 2 === 0 && `${idx / 2 + 1}. `}
                {move}
              </span>
            ))}
          </p>
        </div>
      )}
    </div>
  );
}
