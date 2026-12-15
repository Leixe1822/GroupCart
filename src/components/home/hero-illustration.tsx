/**
 * 團購頁主視覺插畫：十個圖層疊在一起，各自有不同的漂浮動畫。
 */

import Image from "next/image";
import styles from "./hero-illustration.module.css";

// 順序即圖層堆疊順序；原始圖片比例由各自的寬高保留。
const layers = [
  { name: "background", width: 527, height: 449 },
  { name: "shadow", width: 672, height: 83 },
  { name: "milk", width: 258, height: 241 },
  { name: "snack", width: 238, height: 230 },
  { name: "shopping-bag", width: 419, height: 452 },
  { name: "group-card", width: 619, height: 453 },
  { name: "tomato", width: 222, height: 199 },
  { name: "saving-badge", width: 278, height: 241 },
  { name: "members", width: 590, height: 196 },
  { name: "sparkles", width: 496, height: 96 },
];

/** 素材只負責裝飾，圖片內的團購按鈕與數字均非可操作的商業功能。 */
export default function HeroIllustration() {
  return (
    <div className={styles.illustration} aria-hidden="true">
      {layers.map(({ name, width, height }) => (
        <div key={name} className={`${styles.layer} ${styles[name]}`}>
          <Image
            src={`/images/hero/${name}.png`}
            width={width}
            height={height}
            alt=""
            draggable={false}
            loading="eager"
            unoptimized
            className={styles.artwork}
          />
        </div>
      ))}
    </div>
  );
}
