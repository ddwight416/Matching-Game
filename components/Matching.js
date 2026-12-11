import { useEffect, useRef, useState } from 'react'
import {
  createDeck,
  MATCH_POINTS,
  BAD_MATCH_PENALTY,
  PASSING_GRADE,
  MISMATCH_DELAY,
  GOOD_PAIR_COUNT,
} from './cards.js'

// The game board.
//
// Rules:
//  - Good (Final Fantasy) cards: flip two. If they match they stay face up and
//    earn points. If they don't match, both flip back over after a short delay.
//  - Bad (Kingdom Hearts) cards: flipping one is free and it stays face up.
//    Matching it with its twin loses as many points as a good match earns,
//    and then both flip back over (back into play, so they can be matched
//    again for another loss).
//  - Good and bad cards are tracked independently: flipping a bad card never
//    cancels or completes a pending good card, and vice versa.
//
// Props:
//  - highScore:  best score so far this session (or null if none yet)
//  - onGameOver: called with the final score when the player leaves the board
const Matching = ({ highScore, onGameOver }) => {
  // A new shuffled deck is built once, when this board mounts (each new game).
  const [cards, setCards] = useState(createDeck)
  const [score, setScore] = useState(0)
  // id of a face-up good card still waiting for its partner (or null)
  const [pendingGood, setPendingGood] = useState(null)
  // true while a pair is shown before flipping back, to block extra clicks
  const [locked, setLocked] = useState(false)

  // Keep a handle on the flip-back timer so it can be cleared on unmount.
  const timerRef = useRef(null)
  useEffect(() => () => clearTimeout(timerRef.current), [])

  const goodPairsFound = cards.filter((c) => !c.isBad && c.matched).length / 2
  const allFound = goodPairsFound === GOOD_PAIR_COUNT
  const passed = score >= PASSING_GRADE

  // Returns a copy of the deck with the given ids changed by `changes`.
  const update = (deck, ids, changes) =>
    deck.map((c) => (ids.includes(c.id) ? { ...c, ...changes } : c))

  // Shows two cards briefly, then turns them back face down.
  // Used for mismatched good pairs and for matched bad pairs.
  const flipBackLater = (ids) => {
    setLocked(true)
    timerRef.current = setTimeout(() => {
      setCards((deck) => update(deck, ids, { faceUp: false }))
      setLocked(false)
    }, MISMATCH_DELAY)
  }

  const handleBadCard = (card) => {
    // Flipping a bad card is free; it stays face up until its twin is found.
    setCards(update(cards, [card.id], { faceUp: true }))

    // Look for an already flipped twin of this bad card.
    const twin = cards.find(
      (c) => c.isBad && c.faceUp && c.id !== card.id && c.image === card.image
    )
    if (twin) {
      // Matching two bad cards loses the value of a match, then both
      // cards flip back over.
      setScore((s) => s - BAD_MATCH_PENALTY)
      flipBackLater([card.id, twin.id])
    }
  }

  const handleGoodCard = (card) => {
    const flipped = update(cards, [card.id], { faceUp: true })

    // First good card of a pair: just remember it.
    if (pendingGood === null) {
      setCards(flipped)
      setPendingGood(card.id)
      return
    }

    const first = cards.find((c) => c.id === pendingGood)
    setPendingGood(null)

    if (first.image === card.image) {
      // Match: both stay face up for the rest of the game.
      setCards(update(flipped, [first.id, card.id], { matched: true }))
      setScore((s) => s + MATCH_POINTS)
    } else {
      // No match: show both briefly, then turn them back over.
      setCards(flipped)
      flipBackLater([first.id, card.id])
    }
  }

  const handleClick = (card) => {
    // Ignore clicks while a pair is about to flip back, or on face-up cards.
    if (locked || card.faceUp) return
    if (card.isBad) handleBadCard(card)
    else handleGoodCard(card)
  }

  return (
    // Full-screen column: score bar on top, card grid fills the rest.
    <div className="flex flex-col h-screen w-full">
      {/* ---------- Score bar ---------- */}
      <header className="flex items-center justify-between gap-4 px-4 py-3 bg-blue-900 bg-opacity-80 text-white shadow-lg">
        <div className="flex-1 text-left">
          <span className="text-xl sm:text-3xl font-bold">Grade: </span>
          <span className="text-xl sm:text-3xl font-bold text-teal-300">{score}</span>
        </div>

        <div className="flex-1 text-center text-sm sm:text-lg">
          Pairs: {goodPairsFound}/{GOOD_PAIR_COUNT}
          <div className="text-xs sm:text-sm text-blue-200">
            Session best: {highScore === null ? '—' : highScore}
          </div>
        </div>

        <div className="flex-1 text-right">
          <button
            className={`px-4 py-2 rounded-lg font-bold text-sm sm:text-lg transition-colors ${
              passed
                ? 'bg-teal-400 text-blue-900 hover:bg-teal-300'
                : 'bg-white text-blue-900 hover:bg-blue-100'
            }`}
            onClick={() => onGameOver(score)}
          >
            {passed ? 'Finish Game – You Pass' : 'Quit Game – You Fail'}
          </button>
        </div>
      </header>

      {/* Completion banner once every Final Fantasy pair is found. */}
      {allFound && (
        <div className="text-center py-2 bg-teal-500 text-white font-bold text-lg">
          All Final Fantasy pairs found! {passed ? 'You passed!' : 'But your grade is too low.'}
        </div>
      )}

      {/* ---------- Card grid ----------
          4 x 4 grid that stretches to fill the remaining screen height and
          width, with every cell the same size. min-h-0 lets the grid shrink
          inside the flex column instead of overflowing. */}
      <main className="flex-1 min-h-0 grid grid-cols-4 grid-rows-4 gap-2 sm:gap-3 p-2 sm:p-4">
        {cards.map((card) => (
          <button
            key={card.id}
            onClick={() => handleClick(card)}
            className="relative w-full h-full min-h-0 focus:outline-none"
            style={{ perspective: '1000px' }}
            aria-label={card.faceUp ? 'Face-up card' : 'Face-down card'}
          >
            <div className={`card-inner ${card.faceUp ? 'is-flipped' : ''}`}>
              {/* Back of the card (shown while face down). object-contain keeps
                  the whole picture visible whatever shape the grid cell is. */}
              <img
                src="/Images/cardback.jpg"
                alt="Card back"
                className="card-face w-full h-full object-contain bg-white rounded-lg border-4 border-white shadow-md hover:border-teal-300"
              />
              {/* Front of the card (the character). Matched good cards get a
                  teal border. */}
              <img
                src={card.image}
                alt="Card face"
                className={`card-face card-front w-full h-full object-contain bg-white rounded-lg border-4 shadow-md ${
                  card.matched ? 'border-teal-400' : 'border-white'
                }`}
              />
            </div>
          </button>
        ))}
      </main>
    </div>
  )
}

export default Matching
