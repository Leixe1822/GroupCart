import HistoryRounded from "@mui/icons-material/HistoryRounded";
import { Box } from "@mui/material";
import {
  countActiveUnits,
  effectiveDailyStatus,
  formatMoney,
  orderStatusLabels,
  totalDailyLines,
} from "@/lib/dailyOrderPresentation";
import { formatGroupDeadline } from "@/lib/groupPresentation";
import type { DailyOrder } from "@/types/dailyOrder";
import RouteButton from "@/components/route-button";
import ListRow from "@/components/shared/list-row";
import StatusTag from "@/components/shared/status-tag";
import CategoryIcon from "./category-icon";
import DeleteOrderButton from "./delete-order-button";
import ReopenOrderButton from "./reopen-order-button";

/** V2.2 的訂單清單列，首頁、Dashboard 與歷史紀錄共用。 */
export default function OrderRow({
  order,
  currentMemberId,
  isHistory = false,
}: {
  order: DailyOrder;
  currentMemberId: string;
  isHistory?: boolean;
}) {
  const status = effectiveDailyStatus(order);
  const isHost = order.hostId === currentMemberId;

  // 發起人進入管理頁，參與者進入點餐頁
  const href = isHost ? `/orders/${order.id}/manage` : `/orders/${order.id}`;

  return (
    <ListRow
      icon={
        isHistory ? (
          <HistoryRounded fontSize="inherit" />
        ) : (
          <CategoryIcon category={order.category} />
        )
      }
      title={`${order.name}｜${order.storeName}`}
      subtitle={`${order.participants.length} 人參與・${countActiveUnits(order.lines)} 件・${formatGroupDeadline(order.deadline)} 截單`}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          flex: { xs: "1 1 auto", sm: "0 0 auto" },
        }}
      >
        <StatusTag tone={status === "open" ? "success" : "neutral"}>
          {orderStatusLabels[status]}
        </StatusTag>
        <Box
          component="b"
          sx={{ minWidth: { xs: 0, sm: 72 }, textAlign: "right", whiteSpace: "nowrap" }}
        >
          {formatMoney(totalDailyLines(order.lines))}
        </Box>
      </Box>
      <Box sx={{ display: "flex", gap: "12px", justifyContent: "flex-end", ml: "auto" }}>
        <RouteButton
          href={href}
          variant="outlined"
          size="small"
          aria-label={`查看訂單：${order.name}`}
        >
          查看
        </RouteButton>
        {isHistory && isHost && (
          <>
            <ReopenOrderButton orderId={order.id} size="small" />
            <DeleteOrderButton orderId={order.id} orderName={order.name} />
          </>
        )}
      </Box>
    </ListRow>
  );
}
