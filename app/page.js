"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Background from "@/components/Background";
import CursorTrail from "@/components/CursorTrail";
import BubbleUniverse from "@/components/BubbleUniverse";
import ThemeToggle from "@/components/ThemeToggle";
import LoadingScreen from "@/components/LoadingScreen";

export default function Home() {
  const [loaded, setLoaded] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted || !loaded) {
    return (
      <>
        <Background />
        <LoadingScreen onComplete={() => setLoaded(true)} />
      </>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      <Background />
      <CursorTrail />
      <div className="fixed right-4 top-4 z-50 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>
      <BubbleUniverse />
    </motion.div>
  );
}
