import { notFound, redirect } from 'next/navigation';

// Compatibility redirects only: the former service pages no longer render.
const previousTools = [
  'short-stay', 'construction-cost', 'home-loan', 'area-guide',
  'plot-finder', 'property-trends', 'smart-property-search',
];

export function generateStaticParams() {
  return previousTools.map(tool => ({ tool }));
}

export default async function FormerPropertyTool({ params }) {
  const { tool } = await params;
  if (!previousTools.includes(tool)) notFound();
  redirect('/property/coming-soon');
}
