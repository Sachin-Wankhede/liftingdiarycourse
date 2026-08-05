import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex-1 bg-white text-gray-900">
      {/* Hero */}
      <section className="flex flex-col items-center justify-center text-center px-6 py-24 sm:py-32">
        <span className="mb-4 inline-block rounded-full bg-gray-100 px-4 py-1 text-sm font-medium text-gray-600 tracking-wide uppercase">
          Your personal strength tracker
        </span>
        <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight text-gray-900 leading-tight max-w-3xl">
          Track Every Rep.{" "}
          <span className="text-gray-500">Own Every PR.</span>
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-gray-500 max-w-xl">
          Lifting Diary makes it effortless to log your workouts, visualise
          your progress, and hit new personal records — one session at a time.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
          <Link
            href="/sign-up"
            className="px-6 py-3 rounded-md bg-gray-900 text-white text-sm font-semibold hover:bg-gray-700 transition-colors"
          >
            Get Started — it&apos;s free
          </Link>
          <Link
            href="/sign-in"
            className="px-6 py-3 rounded-md border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </section>

      {/* Divider */}
      <div className="border-t border-gray-100" />

      {/* Features */}
      <section className="px-6 py-20 max-w-5xl mx-auto">
        <h2 className="text-center text-2xl sm:text-3xl font-bold text-gray-900 mb-12">
          Everything you need to get stronger
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="rounded-xl border border-gray-200 p-8 flex flex-col gap-4 hover:shadow-md transition-shadow">
            <div className="text-3xl" aria-hidden="true">🏋️</div>
            <h3 className="text-lg font-semibold text-gray-900">Log Workouts</h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              Quickly record sets, reps, and weights for any exercise. Build
              custom routines or freestyle — your choice.
            </p>
          </div>

          {/* Card 2 */}
          <div className="rounded-xl border border-gray-200 p-8 flex flex-col gap-4 hover:shadow-md transition-shadow">
            <div className="text-3xl" aria-hidden="true">📈</div>
            <h3 className="text-lg font-semibold text-gray-900">Track Progress</h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              See your volume, frequency, and strength trends over time. Know
              exactly where you&apos;re improving and what needs work.
            </p>
          </div>

          {/* Card 3 */}
          <div className="rounded-xl border border-gray-200 p-8 flex flex-col gap-4 hover:shadow-md transition-shadow">
            <div className="text-3xl" aria-hidden="true">🏆</div>
            <h3 className="text-lg font-semibold text-gray-900">Crush PRs</h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              Automatically detect and celebrate personal records so you stay
              motivated and keep pushing your limits.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} Lifting Diary. All rights reserved.
      </footer>
    </main>
  );
}
