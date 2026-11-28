import { env } from "../../config/env";
import type { EmailPayload, EmailType } from "./types";
import { tampleteId } from "./constant";
function getTemplateId(type: EmailType): number {
    return tampleteId[type]; // Return 0 if the type is not found
}
 class EmailProviderImpl {
    async sendEmail(payload: EmailPayload): Promise<void> {
        try {
            const response = await fetch("https://api.smtp2go.com/v3/email/send", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-Smtp2go-Api-Key": `api-${env.SMTP2G0_API_KEY}`,
                    "accept": "application/json",
                },
                body: JSON.stringify({
                    "sender": `${env.EMAIL_FROM_NAME} <${env.EMAIL_FROM}>`,
                    "to": [
                        payload.to
                    ],
                    "version": 1,
                    "template_id": getTemplateId(payload.type),
                    "template_data": payload.data
                }),
            });
            if (!response.ok) {
                throw new Error(`Failed to send email. Status: ${response.status}`);
            }
            return;
        } catch (error) {
            console.error("[EmailProvider] Error sending email:", error);
            throw error;
        }
    }
}
export const smtp2goProvider = new EmailProviderImpl();