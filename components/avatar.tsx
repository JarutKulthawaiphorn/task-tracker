'use client';

import { useState } from 'react';
import Image from 'next/image';

const PALETTE = ["#5B5BD6", "#16A34A", "#D97706", "#DC2626", "#7C3AED", "#0891B2", "#BE185D"];

// Derive a consistent color from a name string
function nameToColor(name: string): string {
  let hash = 0;
  for (const c of name) hash = c.charCodeAt(0) + ((hash << 5) - hash);
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

// Generate two-letter initials from a full name
function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

interface AvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: number;
}

/* Renders a user avatar — photo if available and loadable, otherwise initials circle */
export default function Avatar({ name, avatarUrl, size = 28 }: AvatarProps) {
  const initials = getInitials(name);
  const color = nameToColor(name);
  // Reset the failure flag when the URL changes — a previously-broken URL may have been replaced.
  // The render-time setState pattern is React 19's idiomatic way to derive state from props.
  const [failed, setFailed] = useState(false);
  const [trackedUrl, setTrackedUrl] = useState(avatarUrl ?? null);
  if ((avatarUrl ?? null) !== trackedUrl) {
    setTrackedUrl(avatarUrl ?? null);
    setFailed(false);
  }

  const sharedStyle: React.CSSProperties = {
    width: size,
    height: size,
    borderRadius: size,
    flexShrink: 0,
    userSelect: "none",
    border: "2px solid #fff",
    overflow: "hidden",
  };

  if (avatarUrl && !failed) {
    return (
      <Image
        src={avatarUrl}
        alt={name}
        title={name}
        width={size}
        height={size}
        unoptimized
        onError={() => setFailed(true)}
        style={{ ...sharedStyle, objectFit: "cover" }}
      />
    );
  }

  return (
    <div
      title={name}
      style={{
        ...sharedStyle,
        background: color,
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.36,
        fontWeight: 600,
      }}
    >
      {initials}
    </div>
  );
}
