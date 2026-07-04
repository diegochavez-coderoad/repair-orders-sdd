import React from 'react';
import { AppShell } from './components/layout/AppShell';
import { PurchaseOrderProvider } from './context/PurchaseOrderContext';
import { OrdersDashboardPage } from './pages/purchase-orders/OrdersDashboardPage';
import { PurchaseOrderDetailPage } from './pages/purchase-orders/PurchaseOrderDetailPage';
import { ApprovalQueuePage } from './pages/approvals/ApprovalQueuePage';

export default function App() {
  return (
    <PurchaseOrderProvider>
      <AppShell>
        <OrdersDashboardPage />
        <ApprovalQueuePage />
        <PurchaseOrderDetailPage />
      </AppShell>
    </PurchaseOrderProvider>
  );
}
