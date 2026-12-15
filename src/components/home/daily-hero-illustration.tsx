/**
 * 首頁主視覺插畫：一張母圖，加上星星與裝飾線的小動畫。
 */

import Image from "next/image";
import layout from "../../../public/images/daily-hero/layout.json";
import styles from "./daily-hero-illustration.module.css";

const { heroCrop } = layout;
/** 只取星星與裝飾線做動畫；角色、卡片與便當互相遮擋，維持在同一張母圖。 */
const accentLayers = layout.layers.filter((layer) => /^(star|accent)-/.test(layer.name));

const toPercent = (value: number, total: number) => `${(value / total) * 100}%`;

export default function DailyHeroIllustration() {
  return (
    <div
      className={styles.illustration}
      aria-hidden="true"
      style={{ aspectRatio: `${heroCrop.width} / ${heroCrop.height}` }}
    >
      <Image
        src="/images/daily-hero/hero-right-clipped.png"
        width={heroCrop.width}
        height={heroCrop.height}
        alt=""
        draggable={false}
        loading="eager"
        unoptimized
        className={styles.artwork}
      />
      {accentLayers.map((layer) => (
        <Image
          key={layer.name}
          src={`/images/daily-hero/${layer.file}`}
          width={layer.width}
          height={layer.height}
          alt=""
          draggable={false}
          loading="eager"
          unoptimized
          className={`${styles.accent} ${layer.name.startsWith("star") ? styles.star : styles.line} ${styles[layer.name] ?? ""}`}
          style={{
            left: toPercent(layer.heroX, heroCrop.width),
            top: toPercent(layer.heroY, heroCrop.height),
            width: toPercent(layer.width, heroCrop.width),
          }}
        />
      ))}
    </div>
  );
}
