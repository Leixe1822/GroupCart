import { renderToStaticMarkup } from "react-dom/server";
import { LinearProgress } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import { expect, test } from "vitest";
import theme from "@/theme/theme";
import HeroIllustration from "@/components/home/hero-illustration";

test.each([0, 60, 100])("進度為 %s 時保留語意數值與共用純色過渡樣式", (value) => {
  const html = renderToStaticMarkup(
    <ThemeProvider theme={theme}>
      <LinearProgress variant="determinate" value={value} aria-label="認購進度" />
    </ThemeProvider>,
  );
  expect(html).toContain(`aria-valuenow="${value}"`);
  expect(html).toContain("background-color:#75B9E3");
  expect(html).toContain("background-color:#C5E3F5");
  expect(html).toContain("transform 350ms ease");
  expect(html).toContain("prefers-reduced-motion: reduce");
  expect(html).not.toContain("border-right:");
  expect(html).not.toContain("gradient(");
});

test("動畫插畫僅使用十個裝飾圖層，不產生可操作的團購控制項", () => {
  const html = renderToStaticMarkup(<HeroIllustration />);
  const images = html.match(/<img\b[^>]*>/g) ?? [];
  expect(images).toHaveLength(10);
  expect(html).toContain('aria-hidden="true"');
  for (const image of images) {
    expect(image).toContain('alt=""');
    expect(image).toContain('draggable="false"');
    expect(image).toContain('src="/images/hero/');
  }
  expect(html).not.toContain("<svg");
  expect(html).not.toContain("<button");
  expect(html).not.toContain('src="/images/hero/original.png"');
});
