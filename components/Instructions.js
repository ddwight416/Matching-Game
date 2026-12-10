import { MATCH_POINTS, BAD_FLIP_PENALTY, BAD_MATCH_PENALTY, PASSING_GRADE } from './cards.js'

// Instructions screen. Point values come from cards.js so the text always
// matches the real rules.
//
// Props:
//  - onBack:  return to the main menu
//  - onStart: jump straight into a game
const Instructions = ({ onBack, onStart }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center w-full max-w-3xl px-6 py-10">
      <h1 className="font-bold text-4xl sm:text-5xl mb-8">Instructions</h1>

      <ul className="text-lg sm:text-2xl space-y-5 mb-10 bg-white bg-opacity-10 rounded-xl p-6 sm:p-8 w-full">
        <li>Click a card to flip it. The cards are shuffled every game.</li>
        <li className="font-bold text-teal-300">
          Final Fantasy cards: flip two at a time. A matching pair stays face up and earns{' '}
          {MATCH_POINTS} points. If they don&apos;t match, they flip back over.
        </li>
        <li className="font-bold text-blue-200">
          Kingdom Hearts cards: each one you flip costs {BAD_FLIP_PENALTY} points and stays face
          up. Matching two of them costs an extra {BAD_MATCH_PENALTY}.
        </li>
        <li>Final Fantasy and Kingdom Hearts cards are tracked separately.</li>
        <li className="font-bold">Score {PASSING_GRADE} or more to pass. Any lower and you fail.</li>
        <li>Your best score is saved for this session.</li>
        <li className="text-base text-blue-100">
          I hope you know the difference between Kingdom Hearts and Final Fantasy :)
        </li>
      </ul>

      <div className="flex flex-col sm:flex-row justify-center gap-4">
        <button className="btn-secondary" onClick={onBack}>
          Back to Menu
        </button>
        <button className="btn-primary" onClick={onStart}>
          Start Game
        </button>
      </div>
    </div>
  )
}

export default Instructions
