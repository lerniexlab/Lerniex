import { resendProvider } from "./resend.provider"
import { smtp2goProvider } from "./smtp2go.provider"
import type { EmailPayload } from "./types"
export class MailImp {
    async checkMailRanck(mail: string): Promise<boolean> {

        return true; // Placeholder
    }
    async sendEmail(payload: EmailPayload): Promise<void> {
        try {
            await resendProvider.sendEmail(payload);
        } catch (error) {
            if (error instanceof Error && error.message.includes("429")) {
                return await smtp2goProvider.sendEmail(payload);
            }
            throw error;
        }
    }
}