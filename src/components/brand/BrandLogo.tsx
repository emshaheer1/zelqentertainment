import Image from "next/image";
import { BRAND_LOGO_ALT, BRAND_LOGO_PATH } from "@/lib/brand";

const LOGO_WIDTH = 6250;
const LOGO_HEIGHT = 6250;
const ARTWORK = {
  left: 719,
  top: 2103,
  width: 4771,
  height: 2064,
};

type BrandLogoProps = {
  className?: string;
  preload?: boolean;
};

export function BrandLogo({
  className = "h-10",
  preload = false,
}: BrandLogoProps) {
  return (
    <span
      className={`relative block overflow-hidden ${className}`}
      style={{ aspectRatio: `${ARTWORK.width} / ${ARTWORK.height}` }}
    >
      <Image
        src={BRAND_LOGO_PATH}
        alt={BRAND_LOGO_ALT}
        width={LOGO_WIDTH}
        height={LOGO_HEIGHT}
        unoptimized
        preload={preload}
        className="absolute max-w-none"
        style={{
          width: `${(LOGO_WIDTH / ARTWORK.width) * 100}%`,
          height: "auto",
          left: `${-(ARTWORK.left / ARTWORK.width) * 100}%`,
          top: `${-(ARTWORK.top / ARTWORK.height) * 100}%`,
        }}
      />
    </span>
  );
}
