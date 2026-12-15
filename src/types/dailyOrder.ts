import type { Group, GroupStatus, Member, OrderItem } from "./group";

export interface OptionValue { id: string; name: string; extraPrice: number }
export interface OptionGroup {
  id: string; name: string; selection: "single" | "multiple";
  required: boolean; defaultValueIds: string[]; values: OptionValue[];
}
export interface MenuProduct { id: string; name: string; price: number; optionGroups: OptionGroup[] }
export type DailyCategory = "drink" | "lunch" | "tea" | "other";
export interface DailyOrderInput {
  name: string; storeName: string; category: DailyCategory; deadline: string;
  note: string; products: MenuProduct[];
}
export interface DailyLineInput extends OrderItem {
  selections: Record<string, string[]>; note: string;
}
export interface DailyLine extends DailyLineInput {
  id: string; memberId: string; productName: string; basePrice: number;
  selectedOptions: { groupId: string; valueId: string; name: string; extraPrice: number }[];
  unitPrice: number; status: "active" | "cancelled";
}
export interface DailyParticipant extends Member { paymentStatus: "unpaid" | "paid" }
export interface DailyOrder extends DailyOrderInput {
  id: string; mode: "daily"; visibility: "private"; hostId: string;
  status: GroupStatus; participants: DailyParticipant[]; lines: DailyLine[];
}
/** 團購沿用既有容量與優惠模型，日常訂購不引入這些門檻。 */
export type OrderingActivity = DailyOrder | (Group & { mode: "group-buy" });
