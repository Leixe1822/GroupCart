"use client";

import Link from "next/link";
import Button, { type ButtonProps } from "@mui/material/Button";

type RouteButtonProps = Omit<ButtonProps<typeof Link>, "component" | "href"> & {
  href: string;
};

// 在客戶端邊界組合 MUI 與 Next.js Link，讓靜態區塊不必整個轉成客戶端元件。
export default function RouteButton(props: RouteButtonProps) {
  return <Button component={Link} {...props} />;
}
