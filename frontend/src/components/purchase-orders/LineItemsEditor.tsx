import React from 'react';
import type { PurchaseOrderLineItem } from '../../types/purchase-order';

export function LineItemsEditor({
  lineItems,
  onChange,
  disabled
}: {
  lineItems: PurchaseOrderLineItem[];
  onChange: (next: PurchaseOrderLineItem[]) => void;
  disabled?: boolean;
}) {
  function updateAt(index: number, field: keyof PurchaseOrderLineItem, value: string) {
    const next = [...lineItems];
    const current = { ...next[index] };
    if (field === 'quantity' || field === 'expectedUnitPrice') {
      (current as any)[field] = Number(value);
    } else {
      (current as any)[field] = value;
    }
    next[index] = current;
    onChange(next);
  }

  return (
    <div>
      {lineItems.map((item, index) => (
        <div key={index} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
          <input
            disabled={disabled}
            placeholder="Product ID"
            value={item.productId}
            onChange={(e) => updateAt(index, 'productId', e.target.value)}
          />
          <input
            disabled={disabled}
            type="number"
            min={1}
            value={item.quantity}
            onChange={(e) => updateAt(index, 'quantity', e.target.value)}
          />
          <input
            disabled={disabled}
            type="number"
            min={0}
            step="0.01"
            value={item.expectedUnitPrice}
            onChange={(e) => updateAt(index, 'expectedUnitPrice', e.target.value)}
          />
        </div>
      ))}
      {!disabled && (
        <button type="button" onClick={() => onChange([...lineItems, { productId: '', quantity: 1, expectedUnitPrice: 0 }])}>
          Add line item
        </button>
      )}
    </div>
  );
}
