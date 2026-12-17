"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";

const SILHOUETTE = "/silhouette.svg";

type PortraitProps = {
  src?: string;
  size: number;
  fallback?: ReactNode;
};

export default function Portrait({ src, size, fallback }: PortraitProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const hasPhoto = src !== undefined && src !== failedSrc;

  if (!hasPhoto && fallback) {
    return fallback;
  }

  const current = hasPhoto ? src : SILHOUETTE;

  return (
    <Image
      ref={(image) => {
        if (image?.complete && image.naturalWidth === 0 && current !== SILHOUETTE) {
          setFailedSrc(src);
        }
      }}
      src={current}
      alt=""
      width={size}
      height={size}
      onError={() => setFailedSrc(src)}
    />
  );
}
