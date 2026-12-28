'use client';

import React from 'react';

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-2xl font-bold">Error</h1>
      <p className="text-lg">Oops! Something went wrong</p>
      <button onClick={reset} className="bg-blue-500 text-white px-4 py-2 rounded-md">
        Try again
      </button>
    </main>
  );
}
