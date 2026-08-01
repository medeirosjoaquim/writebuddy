import { AlphabetGrid } from '@/components/AlphabetGrid';

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col gap-6 p-6">
      <header>
        <h1 className="text-4xl font-bold tracking-tight">WriteBuddy</h1>
        <p className="mt-1 text-lg text-[var(--rule-strong)]">
          Pick a letter to trace.
        </p>
      </header>

      <AlphabetGrid />
    </main>
  );
}
