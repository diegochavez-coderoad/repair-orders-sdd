import nodemailer from 'nodemailer';
import { SupplierNotificationRepository } from '../../repositories/notifications/SupplierNotificationRepository.js';

export class SupplierNotificationService {
  constructor(private readonly notifications = new SupplierNotificationRepository()) {}

  async notifySubmission(purchaseOrderId: string, supplierId: string): Promise<void> {
    this.notifications.enqueueSubmission(purchaseOrderId, supplierId);

    const transporter = nodemailer.createTransport({
      streamTransport: true,
      newline: 'unix',
      buffer: true
    });

    try {
      await transporter.sendMail({
        from: 'no-reply@octocat.local',
        to: `${supplierId}@supplier.local`,
        subject: `PO ${purchaseOrderId} submitted`,
        text: 'A purchase order has been submitted.'
      });
      this.notifications.markSent(purchaseOrderId);
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'unknown error';
      this.notifications.markFailed(purchaseOrderId, reason);
    }
  }
}
