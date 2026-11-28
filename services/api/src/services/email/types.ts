export type EmailPayload =
     {
        type: "verify-email";
        to: string;
        data: { verificationLink: URL | string };
    }
    | {
        type: "welcome";
        to: string;
        data: { name: string };
    }
    | {
        type: "reset-password";
        to: string;
        data: { resetLink: string };
    }
    | {
        type: "notification";
        to: string;
        data: { message: string };
    }
    | {
        type: "alert";
        to: string;
        data: { alertMessage: string };
    };

export type EmailQueuePayload = EmailPayload;
export type EmailType = EmailPayload["type"];