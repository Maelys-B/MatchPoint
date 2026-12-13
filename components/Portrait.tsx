import Image from "next/image";

type PortraitProps = {
  src?: string;
  size: number;
};

export default function Portrait({ src, size }: PortraitProps) {
  return (
    <Image
      src={src ?? "/silhouette.svg"}
      alt=""
      width={size}
      height={size}
    />
  );
}
