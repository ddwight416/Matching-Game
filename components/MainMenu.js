// Main menu: title art, navigation buttons and the session scores.
//
// Props:
//  - onStart:    start a new game
//  - onInstruct: open the instructions screen
//  - highScore:  best score this session (null if none yet)
//  - lastScore:  score of the most recent game (null if none yet)
const MainMenu = ({ onStart, onInstruct, highScore, lastScore }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center w-full max-w-4xl px-6 py-6 min-h-screen">
      <img
        src="/Images/Tifa.jpg"
        alt="Tifa"
        className="h-40 sm:h-56 w-auto rounded-xl border-4 border-white shadow-xl"
      />

      <h1 className="text-4xl sm:text-5xl font-bold italic my-6">Final Fantasy Matching Game</h1>

      {/* Session scores */}
      <div className="flex justify-center gap-6 mb-6">
        <div className="bg-white bg-opacity-10 rounded-lg px-6 py-3">
          <div className="text-sm uppercase tracking-wide text-blue-200">Session High Score</div>
          <div className="text-3xl font-bold text-teal-300">{highScore === null ? '—' : highScore}</div>
        </div>
        {lastScore !== null && (
          <div className="bg-white bg-opacity-10 rounded-lg px-6 py-3">
            <div className="text-sm uppercase tracking-wide text-blue-200">Last Game</div>
            <div className="text-3xl font-bold">{lastScore}</div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
        <button className="btn-secondary" onClick={onInstruct}>
          Instructions
        </button>
        <button className="btn-primary" onClick={onStart}>
          Start Game
        </button>
      </div>

      {/* Decorative character art */}
      <div className="flex justify-center gap-8 mb-8">
        <img src="/Images/Yuna.jpg" alt="Yuna" className="h-24 sm:h-32 w-auto rounded-lg border-2 border-teal-300 shadow-lg" />
        <img src="/Images/Vanille.jpg" alt="Vanille" className="h-24 sm:h-32 w-auto rounded-lg border-2 border-teal-300 shadow-lg" />
      </div>

      <footer className="text-sm font-bold text-blue-100">
        &copy; Copyright 2021, Dont&apos;e Dwight. All Rights Reserved
      </footer>
    </div>
  )
}

export default MainMenu
