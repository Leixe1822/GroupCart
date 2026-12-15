import type { Metadata } from "next";
import DiscountCalculator from "@/components/groups/discount-calculator";

export const metadata: Metadata = { title: "智慧團購試算｜GroupCart" };
export default function CalculatorPage() { return <DiscountCalculator />; }
