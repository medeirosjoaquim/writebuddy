import Link from 'next/link';
import { AlphabetGrid } from '@/components/AlphabetGrid';

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col gap-6 p-6">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">WriteBuddy</h1>
          <p className="mt-1 text-lg text-[var(--rule-strong)]">
            Pick a letter to trace.
          </p>
        </div>
        <nav className="flex gap-2 text-sm font-semibold text-[var(--rule-strong)]">
          <Link href="/read" className="rounded-xl px-3 py-2 hover:text-[var(--ink)]">Sounds</Link>
          <Link href="/progress" className="rounded-xl px-3 py-2 hover:text-[var(--ink)]">Progress</Link>
          <Link href="/fonts" className="rounded-xl px-3 py-2 hover:text-[var(--ink)]">Fonts</Link>
        </nav>
      </header>

      <AlphabetGrid />
    </main>
  );
}
