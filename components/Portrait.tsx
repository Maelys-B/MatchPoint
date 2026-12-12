import Image from "next/image";

type PortraitProps = {
  src?: string;
  taille: number;
};

export default function Portrait({ src, taille }: PortraitProps) {
  return (
    <Image
      src={src ?? "/silhouette.svg"}
      alt=""
      width={taille}
      height={taille}
    />
  );
}
