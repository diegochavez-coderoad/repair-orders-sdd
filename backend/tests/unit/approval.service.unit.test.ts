import { describe, expect, test } from 'vitest';
import { approvalDecisionSchema } from '../../src/services/approvals/ApprovalService.js';

describe('approval schema', () => {
  test('requires reason', () => {
    const parsed = approvalDecisionSchema.safeParse({
      approverId: 'a1',
      outcome: 'Approved',
      reason: ''
    });
    expect(parsed.success).toBe(false);
  });
});
