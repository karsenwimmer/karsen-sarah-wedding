import Image from "next/image";
import { weddingConfig } from "@/config/wedding";

type SealMarkProps = {
  className?: string;
  priority?: boolean;
  size?: number;
  label?: string;
};

export function SealMark({ className = "", priority = false, size = 96, label = weddingConfig.couple.spokenName }: SealMarkProps) {
  return (
    <span className={`seal-mark ${className}`} aria-label={label}>
      <Image
        src="/images/seals/ks-flat-seal-transparent.png"
        alt=""
        width={size}
        height={size}
        priority={priority}
        sizes={`${size}px`}
      />
    </span>
  );
}
