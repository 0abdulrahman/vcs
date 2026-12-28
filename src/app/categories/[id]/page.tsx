import { Metadata } from 'next';
import React from 'react';

interface CategoryPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { id } = await params;
  throw new Error('Unexpected error');

  return {
    title: `Category ${id} | NEXT.js`,
    description: 'Category page of the NEXT.js application',
    keywords: ['NEXT.js', 'React', 'JavaScript'],
    authors: [{ name: 'John Doe', url: 'https://www.google.com' }],
    robots: 'index, follow',
    icons: {
      icon: '/favicon.ico',
    },
  };
}

// export const metadata: Metadata = {
//   title: "Category | NEXT.js",
//   description: "Category page of the NEXT.js application",
//   keywords: ["NEXT.js", "React", "JavaScript"],
//   authors: [{ name: "John Doe", url: "https://www.google.com" }],
//   robots: "index, follow",
//   icons: {
//     icon: "/favicon.ico",
//   },
// };

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { id } = await params;
  return <div>CategoryPage {id}</div>;
}
