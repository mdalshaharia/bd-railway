import { SearchForm } from "./search-form";

// Hint: landing hero. Replace copy/visuals with design specs (SCR-001).
export function Hero() {
  return (
    <section className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-20">
        <div className="max-w-2xl space-y-4">
          <p className="text-sm font-medium uppercase tracking-widest text-zinc-500">
            Bangladesh Railway
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Book train tickets without the queue.
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            Search schedules, compare fares, and confirm your seat in one flow.
          </p>
        </div>
        <SearchForm />
      </div>
    </section>
  );
}
