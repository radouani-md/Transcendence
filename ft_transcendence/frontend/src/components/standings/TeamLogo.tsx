import { useState } from "react";

// Logo of a club, or its first two letters when there is no image.
export default function TeamLogo({
  name,
  crest,
  className,
}: {
  // Name of the club.
  name: string;
  // Address of the logo.
  crest: string | null;
  // Size of the logo.
  className: string;
}) {
  // Becomes true when the image cannot be loaded.
  const [broken, setBroken] = useState(false);

  // No usable image: show the letters.
  if (!crest || broken) {
    return (
      <span
        // The name is written next to it, so screen readers skip this.
        aria-hidden="true"
        className={`flex shrink-0 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-xs font-extrabold text-blue-700 ${className}`}
      >
        {name.slice(0, 2).toUpperCase()}
      </span>
    );
  }

  return (
    <img
      src={crest}
      // Empty because the name is written next to the logo.
      alt=""
      // Load the logo only when it is near the screen.
      loading="lazy"
      onError={() => setBroken(true)}
      // object-contain keeps the shape of the logo.
      className={`shrink-0 object-contain ${className}`}
    />
  );
}