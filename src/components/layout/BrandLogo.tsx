"use client";

import { useState } from "react";

// Shanya logo; falls back to a text wordmark if the image fails to load.
export default function BrandLogo() {
  const [errored, setErrored] = useState(false);
  if (errored) return <div className="logo-fb">Shanya</div>;
  return <img src="/theme/logo.webp" alt="Shanya" onError={() => setErrored(true)} />;
}
