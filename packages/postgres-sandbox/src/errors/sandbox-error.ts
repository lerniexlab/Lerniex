export class PostgresSandboxError extends Error {
  public code: string;
  public detail?: string;
  public hint?: string;
  public position?: number;
  public severity?: string;
  public sqlState?: string;

  constructor(
    message: string,
    code: string,
    options?: {
      detail?: string;
      hint?: string;
      position?: number;
      severity?: string;
      sqlState?: string;
    },
  ) {
    super(message);
    this.name = "PostgresSandboxError";
    this.code = code;
    this.detail = options?.detail;
    this.hint = options?.hint;
    this.position = options?.position;
    this.severity = options?.severity;
    this.sqlState = options?.sqlState;
  }
}
