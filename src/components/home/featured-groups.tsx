"use client";

/**
 * 團購清單：可用關鍵字搜尋、依分類篩選，並處理載入、空白與錯誤狀態。
 */

import { useEffect, useState } from "react";
import { Alert, AlertTitle, Box, Button, Skeleton, TextField, Typography } from "@mui/material";
import NativeSelect from "@/components/shared/native-select";
import Panel from "@/components/shared/panel";
import GroupCard from "@/components/groups/group-card";
import { isGroupAcceptingOrders } from "@/lib/groupPresentation";
import { useGroupStore } from "@/store/groupStore";
import type { Group, Order } from "@/types/group";

type ProductCategory = "all" | "daily" | "beauty" | "food" | "other";

const categoryOptions: [ProductCategory, string][] = [
  ["all", "全部"],
  ["daily", "生活用品"],
  ["beauty", "保養品"],
  ["food", "零食"],
  ["other", "其他"],
];

/** 團購資料沒有分類欄位，因此以商品名稱判別。 */
function getProductCategory(names: string): ProductCategory {
  if (/洗髮|清潔|衛生/.test(names)) return "daily";
  if (/保養|保濕|面膜/.test(names)) return "beauty";
  if (/餅|堅果|零食|食品/.test(names)) return "food";

  return "other";
}

const FEATURED_GROUP_LIMIT = 3;

const groupGridStyle = {
  display: "grid",
  gridTemplateColumns: {
    xs: "minmax(0, 1fr)",
    sm: "repeat(2, minmax(0, 1fr))",
    md: "repeat(3, minmax(0, 1fr))",
  },
  gap: "14px",
};

export default function FeaturedGroups() {
  const groups = useGroupStore((state) => state.groups);
  const orders = useGroupStore((state) => state.orders);
  const isLoading = useGroupStore((state) => state.isLoading);
  const error = useGroupStore((state) => state.error);
  const fetchGroups = useGroupStore((state) => state.fetchGroups);
  const [query, setQuery] = useState("");

  const [category, setCategory] = useState<ProductCategory>("all");
  const [checkedAt, setCheckedAt] = useState<Date | null>(null);

  // 僅於客戶端取得快照；初次回應前維持載入畫面，避免先閃現空白狀態。
  useEffect(() => {
    let isMounted = true;
    void fetchGroups().then(() => {
      if (isMounted) setCheckedAt(new Date());
    });

    return () => {
      isMounted = false;
    };
  }, [fetchGroups]);

  async function refreshGroups() {
    await fetchGroups();
    setCheckedAt(new Date());
  }

  return (
    <Box
      component="section"
      aria-labelledby="featured-title"
      sx={{ my: "30px", scrollMarginTop: 16 }}
    >
      <Box
        role="search"
        sx={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "12px" }}
      >
        <TextField
          type="search"
          placeholder="搜尋團購或商品"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          slotProps={{ htmlInput: { "aria-label": "搜尋團購或商品" } }}
        />
        <NativeSelect
          label="商品分類（依名稱）"
          value={category}
          options={categoryOptions}
          onChange={setCategory}
        />
      </Box>
      <Typography variant="h2" id="featured-title" sx={{ mt: "25px", mb: "14px" }}>
        進行中的團購
      </Typography>
      <FeaturedGroupsContent
        limit={Infinity}
        groups={groups.filter((group) => {
          const names = group.products.map((product) => product.name).join(" ");

          return (
            (category === "all" || category === getProductCategory(names)) &&
            `${group.name} ${names}`.includes(query.trim())
          );
        })}
        orders={orders}
        isLoading={isLoading || checkedAt === null}
        error={error}
        checkedAt={checkedAt}
        onRetry={refreshGroups}
      />
    </Box>
  );
}

interface FeaturedGroupsContentProps {
  limit?: number;
  groups: Group[];
  orders: Order[];
  isLoading: boolean;
  error: string | null;
  checkedAt: Date | null;
  onRetry: () => void;
}

// 資料載入與呈現分開，讓空白、失敗及重試狀態能以同一份 UI 驗證。
export function FeaturedGroupsContent({
  groups,
  orders,
  isLoading,
  error,
  checkedAt,
  onRetry,
  limit = FEATURED_GROUP_LIMIT,
}: FeaturedGroupsContentProps) {
  if (error) {
    return (
      <Alert severity="error">
        <AlertTitle>團購載入失敗</AlertTitle>
        {error}
        <Box sx={{ mt: 2 }}>
          <Button variant="outlined" onClick={onRetry}>
            重新載入團購
          </Button>
        </Box>
      </Alert>
    );
  }
  if (isLoading || !checkedAt) {
    return (
      <Box role="status" aria-label="正在載入團購" aria-busy="true">
        <Typography sx={{ mb: 2 }}>正在找找有哪些好物可以分享……</Typography>
        <Box aria-hidden="true" sx={groupGridStyle}>
          {Array.from({ length: FEATURED_GROUP_LIMIT }, (_, index) => (
            <Skeleton key={index} variant="rounded" height={340} />
          ))}
        </Box>
      </Box>
    );
  }
  const featuredGroups = groups
    .filter((group) => isGroupAcceptingOrders(group, checkedAt))
    .slice(0, limit);

  if (featuredGroups.length === 0) {
    return (
      <Panel role="status" sx={{ textAlign: "center" }}>
        <Typography variant="h3">目前沒有開放中的團購</Typography>
        <Typography color="textSecondary" sx={{ mt: "4px", mb: "14px" }}>
          好物值得等待，稍後再來看看。
        </Typography>
        <Button variant="outlined" onClick={onRetry}>
          重新整理
        </Button>
      </Panel>
    );
  }

  return (
    <Box sx={groupGridStyle}>
      {featuredGroups.map((group) => (
        <GroupCard key={group.id} group={group} orders={orders} now={checkedAt} />
      ))}
    </Box>
  );
}
