import { Paper, type PaperProps } from "@mui/material";

/** V2.2 的白色細框區塊；手機內距縮小以保留內容寬度。 */
export default function Panel({ sx, ...props }: PaperProps) {
  const styles = Array.isArray(sx) ? sx : [sx];
  // 以 CSS 變數切換斷點，讓呼叫端的 p、px、py 能直接覆寫，不會被 media query 蓋過。
  return (
    <Paper
      variant="outlined"
      {...props}
      sx={[
        {
          "--panel-padding": "20px",
          "@media (max-width: 440px)": { "--panel-padding": "14px" },
          p: "var(--panel-padding)",
          minWidth: 0,
        },
        ...styles,
      ]}
    />
  );
}
