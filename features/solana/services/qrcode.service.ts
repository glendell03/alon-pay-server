import { Injectable } from "@shared/di";
import { encodeURL } from "@solana/pay";
import { QRCodeCanvas } from "@loskir/styled-qr-code-node";
import { ENV_CONFIG } from "@shared/constants";

@Injectable()
export class QRCodeService {
  generatePaymentLink(
    receiver: string,
    amount: string,
    label?: string,
    icon?: string,
  ): string {
    const baseUrl = ENV_CONFIG.BASE_URL;
    const params = new URLSearchParams({
      receiver,
      amount,
    });

    if (label) params.append("label", label);
    if (icon) params.append("icon", icon);

    return `${baseUrl}/blinks?${params.toString()}`;
  }

  generateSolanaPayUrl(
    receiver: string,
    amount: string,
    label?: string,
    icon?: string,
  ): string {
    const paymentLink = this.generatePaymentLink(receiver, amount, label, icon);

    const url = encodeURL({
      link: new URL(paymentLink),
    });

    return url.toString();
  }

  async generateQRCode(
    receiver: string,
    amount: string,
    label?: string,
    icon?: string,
  ): Promise<Uint8Array> {
    const solanaPayUrl = this.generateSolanaPayUrl(
      receiver,
      amount,
      label,
      icon,
    );

    // Create QR code options
    const options: Record<string, unknown> = {
      data: solanaPayUrl,
      width: 400,
      height: 400,
      margin: 0,
      dotsOptions: { type: "rounded", color: "#000000" },
      backgroundOptions: { color: "#ffffff" },
      cornersSquareOptions: { type: "dot", color: "#000000" },
      cornersDotOptions: { type: "dot", color: "#000000" },
    };

    const qrCode = new QRCodeCanvas(options);
    const buffer = await qrCode.toBuffer("svg");
    return new Uint8Array(buffer);
  }
}
