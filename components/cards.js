// Card data and deck helpers for the matching game.

// Points awarded / taken away. Kept in one place so balancing is easy.
export const MATCH_POINTS = 150 // two matching Final Fantasy cards
// Matching two Kingdom Hearts cards costs exactly what a good match earns.
// Flipping a single Kingdom Hearts card costs nothing.
export const BAD_MATCH_PENALTY = MATCH_POINTS
export const PASSING_GRADE = 400 // minimum score needed to pass

// How long a mismatched good pair, or a matched bad pair, stays visible
// before flipping back over (ms).
export const MISMATCH_DELAY = 1000

// Final Fantasy characters: each one appears twice in the deck.
const GOOD_IMAGES = [
  '/Images/cloudstrife.jpg',
  '/Images/Yuna.jpg',
  '/Images/noctis.jpg',
  '/Images/Tidus.jpg',
  '/Images/Jecht.jpg',
]

// Kingdom Hearts imposters: also appear twice each, but matching them costs points.
const BAD_IMAGES = ['/Images/bad2.jpg', '/Images/bad3.jpg', '/Images/bad4.jpg']

// Fisher-Yates shuffle: returns a new array in a uniformly random order.
const shuffle = (items) => {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

// Builds a fresh, shuffled 16-card deck. Called each time a game starts,
// so the card order is different every session.
export const createDeck = () => {
  const toCards = (images, isBad) =>
    images.flatMap((image) => [
      { image, isBad },
      { image, isBad },
    ])

  return shuffle([...toCards(GOOD_IMAGES, false), ...toCards(BAD_IMAGES, true)]).map(
    (card, index) => ({
      ...card,
      id: index, // unique id used as the React key and for lookups
      faceUp: false, // currently showing the character image
      matched: false, // permanently paired with its twin
    })
  )
}

// Number of good pairs; the round is complete once all of them are found.
export const GOOD_PAIR_COUNT = GOOD_IMAGES.length
