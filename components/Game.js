import Head from 'next/head'
import { useEffect, useState } from 'react'
import Introduction from './Introduction.js'
import Menu from './MainMenu.js'
import Instructions from './Instructions.js'
import Matching from './Matching.js'

// Key used to keep the high score in sessionStorage, so it survives a page
// refresh but resets when the browser tab is closed.
const HIGH_SCORE_KEY = 'ff-matching-high-score'

// Top-level controller: decides which screen is shown and owns the
// session high score.
const Game = () => {
  // 'intro' | 'menu' | 'instructions' | 'playing'
  const [screen, setScreen] = useState('intro')
  const [highScore, setHighScore] = useState(null) // null = no game played yet
  const [lastScore, setLastScore] = useState(null)
  // Bumped every game so <Matching> remounts with a freshly shuffled deck.
  const [gameNumber, setGameNumber] = useState(0)

  // Load the saved high score once on the client (sessionStorage does not
  // exist during server-side rendering).
  useEffect(() => {
    const saved = window.sessionStorage.getItem(HIGH_SCORE_KEY)
    if (saved !== null) setHighScore(Number(saved))
  }, [])

  const startGame = () => {
    setGameNumber((n) => n + 1)
    setScreen('playing')
  }

  // Called by the board with the final score; updates the session best.
  const gameOver = (score) => {
    setLastScore(score)
    if (highScore === null || score > highScore) {
      setHighScore(score)
      window.sessionStorage.setItem(HIGH_SCORE_KEY, String(score))
    }
    setScreen('menu')
  }

  const renderScreen = () => {
    switch (screen) {
      case 'intro':
        return <Introduction onContinue={() => setScreen('menu')} />
      case 'instructions':
        return <Instructions onBack={() => setScreen('menu')} onStart={startGame} />
      case 'playing':
        return <Matching key={gameNumber} highScore={highScore} onGameOver={gameOver} />
      default:
        return (
          <Menu
            onStart={startGame}
            onInstruct={() => setScreen('instructions')}
            highScore={highScore}
            lastScore={lastScore}
          />
        )
    }
  }

  return (
    // Shared background for every screen: blue fading into blue-green.
    // Every screen is centered both ways inside it.
    <div className="flex items-center justify-center min-h-screen w-full bg-gradient-to-br from-blue-900 via-blue-700 to-teal-600 text-white">
      <Head>
        <title>Final Fantasy Matching Game</title>
      </Head>
      {renderScreen()}
    </div>
  )
}

export default Game
