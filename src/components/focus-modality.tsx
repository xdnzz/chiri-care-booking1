"use client";

import { useEffect } from "react";

export function FocusModality() {
  useEffect(() => {
    const root = document.documentElement;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Tab" || event.key?.startsWith("Arrow")) {
        root.dataset.modality = "keyboard";
      }
    }
    function onPointer() {
      root.dataset.modality = "pointer";
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer, true);
    };
  }, []);
  return null;
}
