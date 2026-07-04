import React, { useEffect, useMemo, useState } from 'react';
import { PurchaseOrderCreateModal } from '../../components/purchase-orders/PurchaseOrderCreateModal';
import { StatusBadge } from '../../components/purchase-orders/StatusBadge';
import { usePurchaseOrderContext } from '../../context/PurchaseOrderContext';
import { createPurchaseOrder, listPurchaseOrders } from '../../services/purchase-ordersApi';
import type { PurchaseOrder } from '../../types/purchase-order';

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2
  }).format(value);
}

export function OrdersDashboardPage() {
  const { refreshOrder } = usePurchaseOrderContext();
  const [search, setSearch] = useState('');
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    listPurchaseOrders(search)
      .then((next) => {
        if (active) {
          setOrders(next);
        }
      })
      .catch(() => {
        if (active) {
          setError('Unable to load purchase orders right now.');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [search]);

  const totals = useMemo(() => {
    return {
      open: orders.filter((order) => order.status === 'Draft' || order.status === 'Submitted').length,
      approved: orders.filter((order) => order.status === 'Approved').length,
      fulfilled: orders.filter((order) => order.status === 'Fulfilled').length
    };
  }, [orders]);

  async function handleSaveDraft(input: {
    branchId: string;
    buyerId: string;
    supplierId: string;
    lineItems: { productId: string; quantity: number; expectedUnitPrice: number }[];
  }) {
    setSaving(true);
    try {
      const created = await createPurchaseOrder(input);
      setCreateOpen(false);
      await refreshOrder(created.id);
      const next = await listPurchaseOrders(search);
      setOrders(next);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '1rem'
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem'
        }}
      >
        <div>
          <p style={{ margin: 0, color: '#94a3b8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Orders</p>
          <h2 style={{ margin: '0.25rem 0 0' }}>Search purchase orders</h2>
        </div>
        <button type="button" onClick={() => setCreateOpen(true)} style={{ padding: '0.8rem 1rem' }}>
          Create Purchase Order
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.75rem' }}>
        <Metric label="Open" value={totals.open} />
        <Metric label="Approved" value={totals.approved} />
        <Metric label="Fulfilled" value={totals.fulfilled} />
      </div>

      <div
        style={{
          display: 'flex',
          gap: '0.75rem',
          alignItems: 'center',
          padding: '0.9rem 1rem',
          border: '1px solid #334155',
          borderRadius: '0.9rem',
          background: '#0f172a'
        }}
      >
        <input
          aria-label="Search purchase orders"
          placeholder="Search by order, supplier, buyer, or status"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1 }}
        />
        {search && (
          <button type="button" onClick={() => setSearch('')}>
            Clear
          </button>
        )}
      </div>

      <div
        style={{
          border: '1px solid #334155',
          borderRadius: '1rem',
          overflow: 'hidden',
          background: '#0f172a'
        }}
      >
        <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #1e293b', color: '#cbd5e1' }}>
          {loading ? 'Loading orders...' : `${orders.length} order${orders.length === 1 ? '' : 's'} found`}
        </div>
        {error ? (
          <div style={{ padding: '1rem', color: '#fca5a5' }}>{error}</div>
        ) : orders.length === 0 ? (
          <div style={{ padding: '1rem', color: '#94a3b8' }}>No purchase orders match this search.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#94a3b8' }}>
                  <th style={headerCell}>Order</th>
                  <th style={headerCell}>Supplier</th>
                  <th style={headerCell}>Buyer</th>
                  <th style={headerCell}>Amount</th>
                  <th style={headerCell}>Status</th>
                  <th style={headerCell}>Created</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => refreshOrder(order.id)}
                    style={{ cursor: 'pointer', borderTop: '1px solid #1e293b' }}
                  >
                    <td style={bodyCell}>{order.id.slice(0, 8)}</td>
                    <td style={bodyCell}>{order.supplierId}</td>
                    <td style={bodyCell}>{order.buyerId}</td>
                    <td style={bodyCell}>{formatCurrency(order.totalExpectedAmount, order.currency)}</td>
                    <td style={bodyCell}>
                      <StatusBadge status={order.status} />
                    </td>
                    <td style={bodyCell}>{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <PurchaseOrderCreateModal
        open={createOpen}
        loading={saving}
        onClose={() => setCreateOpen(false)}
        onSave={handleSaveDraft}
      />
    </section>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div
      style={{
        padding: '1rem',
        border: '1px solid #334155',
        borderRadius: '1rem',
        background: 'linear-gradient(180deg, #111827 0%, #0f172a 100%)'
      }}
    >
      <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>{label}</div>
      <div style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.35rem' }}>{value}</div>
    </div>
  );
}

const headerCell = {
  padding: '0.8rem 1rem',
  fontSize: '0.85rem',
  borderBottom: '1px solid #1e293b'
} as const;

const bodyCell = {
  padding: '0.85rem 1rem',
  verticalAlign: 'middle'
} as const;