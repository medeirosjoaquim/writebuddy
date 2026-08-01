import Link from 'next/link';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col gap-6 p-6">
      <header>
        <h1 className="text-4xl font-bold tracking-tight">WriteBuddy</h1>
        <p className="mt-1 text-lg text-[var(--rule-strong)]">
          Pick a letter to trace.
        </p>
      </header>

      <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-8">
        {LETTERS.map((l) => (
          <Link
            key={l}
            href={`/trace/${l}`}
            className="grid aspect-square place-items-center rounded-2xl bg-[var(--surface)] text-3xl font-bold text-[var(--text)] shadow transition hover:scale-105 hover:bg-[var(--ghost)]"
          >
            {l}
          </Link>
        ))}
      </div>
    </main>
  );
}
