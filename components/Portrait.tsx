"use client";

import Image from "next/image";
import { useState } from "react";

const SILHOUETTE = "/silhouette.svg";

type PortraitProps = {
  src?: string;
  size: number;
};

export default function Portrait({ src, size }: PortraitProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const current = src && src !== failedSrc ? src : SILHOUETTE;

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
