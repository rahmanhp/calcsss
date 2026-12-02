import Image from "next/image";
import styles from "./LogoWordmark.module.css";

export function LogoWordmark() {
  return (
    <Image
      src="/logo/logo-wordmark-neutral-inverse.svg"
      alt="Calcsss"
      width={122}
      height={24}
      className={styles.logoWordmark}
      priority
    />
  );
}
