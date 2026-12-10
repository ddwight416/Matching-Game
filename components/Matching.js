import { useEffect, useRef, useState } from 'react'
import {
  createDeck,
  MATCH_POINTS,
  BAD_FLIP_PENALTY,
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
//  - Bad (Kingdom Hearts) cards: every flip costs points and the card stays
//    face up, so it can later be matched with its twin (which costs even more).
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
  // true while two mismatched good cards are shown, to block extra clicks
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

  const handleBadCard = (card) => {
    let next = update(cards, [card.id], { faceUp: true })
    let delta = -BAD_FLIP_PENALTY

    // Look for an already flipped, unmatched twin of this bad card.
    const twin = next.find(
      (c) => c.isBad && c.faceUp && !c.matched && c.id !== card.id && c.image === card.image
    )
    if (twin) {
      next = update(next, [card.id, twin.id], { matched: true })
      delta -= BAD_MATCH_PENALTY
    }

    setCards(next)
    setScore((s) => s + delta)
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
      setLocked(true)
      timerRef.current = setTimeout(() => {
        setCards((deck) => update(deck, [first.id, card.id], { faceUp: false }))
        setLocked(false)
      }, MISMATCH_DELAY)
    }
  }

  const handleClick = (card) => {
    // Ignore clicks while a mismatch is showing, or on cards already face up.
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
                  teal border, matched bad cards a dark blue one. */}
              <img
                src={card.image}
                alt="Card face"
                className={`card-face card-front w-full h-full object-contain bg-white rounded-lg border-4 shadow-md ${
                  card.matched ? (card.isBad ? 'border-blue-900' : 'border-teal-400') : 'border-white'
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
