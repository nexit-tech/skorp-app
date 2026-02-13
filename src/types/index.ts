export interface WebhookResponse {
  redirectUrl: string;
  message?: string;
}

export interface WebhookError {
  error: string;
}

export interface Member {
  id: string;
  full_name: string | null;
  email: string | null;
  phone_number: string | null;
  youtube_channel_name: string | null;
  status: string;
  last_payment_date: string | null;
  next_billing_date: string | null;
  created_at: string;
  youtube_email: string | null;
  expiration_date: string | null;
}

export interface VerificationToken {
  token: string;
  status: string;
  created_at: string;
  used_by: string | null;
}

export interface CsvRow {
  email: string;
  [key: string]: string;
}