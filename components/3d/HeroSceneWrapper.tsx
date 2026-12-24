"use client";

import dynamic from "next/dynamic";

const HeroScene = dynamic(() => import("./HeroScene"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 hero-fallback-bg" />,
});

export default function HeroSceneWrapper() {
  return <HeroScene />;
}