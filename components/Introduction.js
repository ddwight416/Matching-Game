// Introduction screen: the first thing a player sees each session.
// Sets up the premise before the main menu.
const Introduction = ({ onContinue }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center max-w-3xl w-full px-6 py-10">
      <h1 className="text-4xl sm:text-6xl font-bold mb-6">Welcome, Challenger</h1>

      <img
        src="/Images/lightning.jpg"
        alt="Lightning"
        className="w-48 sm:w-64 rounded-xl border-4 border-teal-300 shadow-xl mb-8"
      />

      <p className="text-lg sm:text-2xl leading-relaxed mb-4">
        Heroes from across the Final Fantasy series are hidden behind these cards. Find each
        hero&apos;s twin to raise your grade.
      </p>
      <p className="text-lg sm:text-2xl leading-relaxed mb-10 text-teal-200">
        But beware: a few Kingdom Hearts imposters have slipped into the deck. Match two of them
        and it will cost you.
      </p>

      <button className="btn-primary" onClick={onContinue}>
        Begin
      </button>
    </div>
  )
}

export default Introduction
