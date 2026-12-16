/**
 * 日常訂單的資料型別：菜單、客製化選項、參與者與訂購明細。金額單位都是「分」。
 */

import type { Group, GroupStatus, Member, OrderItem } from "./group";

/** 一個客製化選項，例如「微糖」，extraPrice 為加價。 */
export interface OptionValue {
  id: string;
  name: string;
  extraPrice: number;
}

/** 一組客製化選項，例如「甜度」；可設定單選或多選、是否必填與預設值。 */
export interface OptionGroup {
  id: string;
  name: string;
  selection: "single" | "multiple";
  required: boolean;
  defaultValueIds: string[];
  values: OptionValue[];
}

/** 菜單上的一個品項。 */
export interface MenuProduct {
  id: string;
  name: string;
  price: number;
  optionGroups: OptionGroup[];
}

export type DailyCategory = "drink" | "lunch" | "tea" | "other";

/** 建立日常訂單時填寫的內容。 */
export interface DailyOrderInput {
  name: string;
  storeName: string;
  category: DailyCategory;
  deadline: string;
  note: string;
  products: MenuProduct[];
  /** 發起人的名字；選填是為了相容沒有這個欄位的舊訂單。 */
  hostName?: string;
  /** 菜單照片（data URL，最多 3 張）；讓同事對照實體菜單。 */
  menuImages?: string[];
}

/** 建立後仍可由發起人修改的基本資料。 */
export type DailyOrderInfo = Pick<
  DailyOrderInput,
  "name" | "storeName" | "note" | "hostName" | "deadline"
>;

/** 參與者點一個品項時送出的內容；selections 以群組 id 對應選到的選項 id。 */
export interface DailyLineInput extends OrderItem {
  selections: Record<string, string[]>;
  note: string;
}

export interface DailyLine extends DailyLineInput {
  id: string;
  memberId: string;
  productName: string;
  basePrice: number;
  selectedOptions: { groupId: string; valueId: string; name: string; extraPrice: number }[];
  unitPrice: number;
  status: "active" | "cancelled";
}

/** 參與者與付款狀態。 */
export interface DailyParticipant extends Member {
  paymentStatus: "unpaid" | "paid";
}

export interface DailyOrder extends DailyOrderInput {
  id: string;
  mode: "daily";
  visibility: "private";
  hostId: string;
  status: GroupStatus;
  participants: DailyParticipant[];
  lines: DailyLine[];
}
/** 團購沿用既有容量與優惠模型，日常訂購不引入這些門檻。 */
export type OrderingActivity = DailyOrder | (Group & { mode: "group-buy" });
