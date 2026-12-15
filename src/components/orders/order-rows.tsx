import { Alert, Button, Typography } from "@mui/material";
import Panel from "@/components/shared/panel";
import type { DailyOrder } from "@/types/dailyOrder";
import OrderRow from "./order-row";

interface OrderRowsProps {
  orders: DailyOrder[];
  currentMemberId: string;
  isHistory?: boolean;
  isLoading: boolean;
  error: string | null;
  emptyMessage: string;
  onRetry: () => void;
}

/** 將載入、失敗、空白與清單狀態集中，讓各頁呈現一致。 */
export default function OrderRows({
  orders,
  currentMemberId,
  isHistory = false,
  isLoading,
  error,
  emptyMessage,
  onRetry,
}: OrderRowsProps) {
  if (error)
    return (
      <Alert
        severity="error"
        action={
          <Button size="small" onClick={onRetry}>
            重新載入
          </Button>
        }
      >
        {error}
      </Alert>
    );

  return (
    <Panel sx={{ py: "4px", px: "18px" }}>
      {isLoading && (
        <Typography role="status" color="textSecondary" sx={{ py: "16px" }}>
          載入訂單中……
        </Typography>
      )}
      {!isLoading && orders.length === 0 && (
        <Typography color="textSecondary" sx={{ py: "16px" }}>
          {emptyMessage}
        </Typography>
      )}
      {!isLoading &&
        orders.map((order) => (
          <OrderRow
            key={order.id}
            order={order}
            currentMemberId={currentMemberId}
            isHistory={isHistory}
          />
        ))}
    </Panel>
  );
}
