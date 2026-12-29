'use client';

import type { ComponentProps } from 'react';
import dynamic from 'next/dynamic';

const AiAdvisorWidget = dynamic(() => import('@/components/AiAdvisorWidget'), {
  ssr: false,
  loading: () => (
    <div className="h-44 rounded-2xl border border-stone-200 bg-white animate-pulse" />
  ),
});

export default function AiAdvisorLazy(
  props: ComponentProps<typeof AiAdvisorWidget>
) {
  return <AiAdvisorWidget {...props} />;
}