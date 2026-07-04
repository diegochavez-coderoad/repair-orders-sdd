import React, { createContext, useContext, useMemo, useState } from 'react';
import type { PurchaseOrder, PurchaseOrderLineItem } from '../types/purchase-order';
import {
  cancelPurchaseOrder,
  createPurchaseOrder,
  fulfillPurchaseOrder,
  getPurchaseOrder,
  submitPurchaseOrder
} from '../services/purchase-ordersApi';

interface PurchaseOrderContextValue {
  activeOrder: PurchaseOrder | null;
  loading: boolean;
  createDraft: (input: {
    branchId: string;
    buyerId: string;
    supplierId: string;
    lineItems: PurchaseOrderLineItem[];
  }) => Promise<void>;
  submitActive: () => Promise<void>;
  refreshOrder: (id: string) => Promise<void>;
  fulfillActive: () => Promise<void>;
  cancelActive: (reason: string) => Promise<void>;
}

const PurchaseOrderContext = createContext<PurchaseOrderContextValue | undefined>(undefined);

export function PurchaseOrderProvider({ children }: { children: React.ReactNode }) {
  const [activeOrder, setActiveOrder] = useState<PurchaseOrder | null>(null);
  const [loading, setLoading] = useState(false);

  const value = useMemo<PurchaseOrderContextValue>(
    () => ({
      activeOrder,
      loading,
      async createDraft(input) {
        setLoading(true);
        try {
          const created = await createPurchaseOrder(input);
          setActiveOrder(created);
        } finally {
          setLoading(false);
        }
      },
      async submitActive() {
        if (!activeOrder) {
          return;
        }
        setLoading(true);
        try {
          const updated = await submitPurchaseOrder(activeOrder.id);
          setActiveOrder(updated);
        } finally {
          setLoading(false);
        }
      },
      async refreshOrder(id: string) {
        setLoading(true);
        try {
          const order = await getPurchaseOrder(id);
          setActiveOrder(order);
        } finally {
          setLoading(false);
        }
      },
      async fulfillActive() {
        if (!activeOrder) {
          return;
        }
        setLoading(true);
        try {
          const updated = await fulfillPurchaseOrder(activeOrder.id);
          setActiveOrder(updated);
        } finally {
          setLoading(false);
        }
      },
      async cancelActive(reason: string) {
        if (!activeOrder) {
          return;
        }
        setLoading(true);
        try {
          const updated = await cancelPurchaseOrder(activeOrder.id, reason);
          setActiveOrder(updated);
        } finally {
          setLoading(false);
        }
      }
    }),
    [activeOrder, loading]
  );

  return <PurchaseOrderContext.Provider value={value}>{children}</PurchaseOrderContext.Provider>;
}

export function usePurchaseOrderContext() {
  const ctx = useContext(PurchaseOrderContext);
  if (!ctx) {
    throw new Error('usePurchaseOrderContext must be used within PurchaseOrderProvider');
  }
  return ctx;
}
