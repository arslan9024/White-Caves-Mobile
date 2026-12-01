/**
 * WhatsApp Share-Sheet / Quick-Reply Bridge (Fix 96)
 */
export class WhatsAppShareBridgeService {
  buildQuickReplyDeepLink(phone: string, message: string): string {
    const cleanPhone = phone.replace(/\D/g, '');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  }
}
