import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import App from '../src/App';

describe('frontend smoke', () => {
  test('dashboard shell renders searchable orders UI', () => {
    const markup = renderToString(React.createElement(App));

    expect(markup).toContain('Search purchase orders');
    expect(markup).toContain('Create Purchase Order');
  });
});
