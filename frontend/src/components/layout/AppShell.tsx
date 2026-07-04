import React from 'react';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        margin: 0,
        fontFamily: 'Inter, system-ui, sans-serif',
        background:
          'radial-gradient(circle at top left, rgba(15, 23, 42, 0.96), rgba(2, 6, 23, 1) 55%)',
        color: '#e2e8f0'
      }}
    >
      <div style={{ display: 'grid', gridTemplateColumns: '260px minmax(0, 1fr)', minHeight: '100vh' }}>
        <aside
          style={{
            borderRight: '1px solid rgba(148, 163, 184, 0.18)',
            padding: '1.25rem',
            background: 'rgba(15, 23, 42, 0.88)'
          }}
        >
          <div style={{ marginBottom: '2rem' }}>
            <p style={{ margin: 0, color: '#38bdf8', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
              OctoCAT
            </p>
            <h1 style={{ margin: '0.25rem 0 0', fontSize: '1.4rem' }}>Purchase Orders</h1>
          </div>
          <nav style={{ display: 'grid', gap: '0.75rem', color: '#cbd5e1' }}>
            <NavItem active>Orders</NavItem>
            <NavItem>Approvals</NavItem>
            <NavItem>Lifecycle</NavItem>
          </nav>
        </aside>
        <main style={{ padding: '1.5rem', display: 'grid', gap: '1rem' }}>
          {children}
        </main>
      </div>
    </div>
  );
}

function NavItem({ children, active = false }: { children: React.ReactNode; active?: boolean }) {
  return (
    <div
      style={{
        padding: '0.8rem 0.95rem',
        borderRadius: '0.85rem',
        background: active ? 'rgba(56, 189, 248, 0.14)' : 'transparent',
        border: active ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid transparent',
        color: active ? '#e0f2fe' : '#cbd5e1'
      }}
    >
      {children}
    </div>
  );
}
