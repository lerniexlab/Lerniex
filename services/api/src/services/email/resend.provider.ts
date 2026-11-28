import { env } from "../../config/env"
import type { EmailPayload } from "./types"
 class ResendImp {
    private getTemplateName(type: EmailPayload["type"]): string {
        switch (type) {
            case "welcome":
                return "welcome";
            case "reset-password":
                return "password-reset";
            default:
                throw new Error(`Unknown email type: ${type}`);
        }
    }
    async sendEmail(payload: EmailPayload): Promise<void> {
        const response = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${env.RESEND_API_KEY}`,
            },
            body: JSON.stringify({
                from: `${env.EMAIL_FROM_NAME} <${env.EMAIL_FROM}>`,
                to: [payload.to],
                template: this.getTemplateName(payload.type),
                variables: payload.data,
            }),
        });
        if (!response.ok) {
            throw new Error(`Failed to send email. Status: ${response.status}`);
        }
    }
}
export const resendProvider = new ResendImp();