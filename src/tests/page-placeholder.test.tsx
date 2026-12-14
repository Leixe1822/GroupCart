import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import PagePlaceholder from "@/components/page-placeholder";

test("placeholder renders the supplied heading and description", () => {
  const html = renderToStaticMarkup(
    <PagePlaceholder title="團購列表" description="此處將顯示可參與的團購。" />,
  );

  expect(html).toContain("<h1>團購列表</h1>");
  expect(html).toContain("<p>此處將顯示可參與的團購。</p>");
});
