"use client";

/**
 * 訂單清單上方的搜尋列與角色、狀態篩選。
 */

import { useState } from "react";
import FilterList from "@mui/icons-material/FilterList";
import { Box, TextField, Button, Popover } from "@mui/material";
import NativeSelect from "@/components/shared/native-select";
import { orderStatusLabels } from "@/lib/dailyOrderPresentation";
import type { GroupStatus } from "@/types/group";

export interface OrderFilters {
  query: string;
  role: "all" | "host" | "participant";
  status: "all" | GroupStatus;
}

export const emptyOrderFilters: OrderFilters = { query: "", role: "all", status: "all" };

const roleOptions = [
  ["all", "全部角色"],
  ["host", "我發起的"],
  ["participant", "我參與的"],
] as const;

const statusOptions: [OrderFilters["status"], string][] = [
  ["all", "全部狀態"],
  ["open", orderStatusLabels.open],
  ["closed", orderStatusLabels.closed],
  ["completed", orderStatusLabels.completed],
  ["cancelled", orderStatusLabels.cancelled],
];

/** 日常與團購共用的篩選規則。 */
export function matchesOrderFilters(
  filters: OrderFilters,
  item: {
    text: string;
    isHost: boolean;
    isParticipant: boolean;
    status: GroupStatus;
  },
): boolean {
  const hasRole =
    filters.role === "all" || (filters.role === "host" ? item.isHost : item.isParticipant);
  const hasStatus = filters.status === "all" || filters.status === item.status;

  return (
    hasRole && hasStatus && item.text.toLowerCase().includes(filters.query.trim().toLowerCase())
  );
}

export default function OrderToolbar({
  filters,
  onChange,
  compactMobile = false,
}: {
  filters: OrderFilters;
  compactMobile?: boolean;
  onChange: (filters: OrderFilters) => void;
}) {
  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null);
  const filterControls = (
    <>
      <NativeSelect
        label="我的角色"
        value={filters.role}
        options={roleOptions}
        onChange={(role) => onChange({ ...filters, role })}
        sx={{ width: 130 }}
      />
      <NativeSelect
        label="訂單狀態"
        value={filters.status}
        options={statusOptions}
        onChange={(status) => onChange({ ...filters, status })}
        sx={{ width: 130 }}
      />
    </>
  );

  return (
    <Box
      role="search"
      sx={{
        display: "flex",
        flexWrap: compactMobile ? { xs: "nowrap", md: "wrap" } : "wrap",
        gap: "10px",
        mb: "12px",
      }}
    >
      <TextField
        type="search"
        placeholder="搜尋訂單或店家"
        value={filters.query}
        onChange={(event) => onChange({ ...filters, query: event.target.value })}
        slotProps={{ htmlInput: { "aria-label": "搜尋訂單或店家" } }}
        sx={{ flex: "1 1 200px", minWidth: 0, maxWidth: { md: 320 } }}
      />
      <Box sx={{ display: compactMobile ? { xs: "none", md: "contents" } : "contents" }}>
        {filterControls}
      </Box>
      {compactMobile && (
        <>
          <Button
            variant="outlined"
            startIcon={<FilterList />}
            aria-haspopup="dialog"
            aria-expanded={Boolean(filterAnchor)}
            aria-controls={filterAnchor ? "order-filters" : undefined}
            onClick={(event) => setFilterAnchor(event.currentTarget)}
            sx={{ display: { xs: "inline-flex", md: "none" }, flexShrink: 0, minHeight: 44 }}
          >
            篩選
          </Button>
          <Popover
            id="order-filters"
            open={Boolean(filterAnchor)}
            anchorEl={filterAnchor}
            onClose={() => setFilterAnchor(null)}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
            sx={{ display: { xs: "block", md: "none" } }}
          >
            <Box
              role="dialog"
              aria-label="訂單篩選"
              sx={{ p: "16px", display: "flex", flexDirection: "column", gap: "12px" }}
            >
              {filterControls}
              <Button onClick={() => setFilterAnchor(null)} sx={{ minHeight: 44 }}>
                完成
              </Button>
            </Box>
          </Popover>
        </>
      )}
    </Box>
  );
}
