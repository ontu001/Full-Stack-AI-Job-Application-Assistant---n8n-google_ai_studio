
export interface UserSession {
  name: string;
  email: string;
}

export interface GoogleSheetsUser {
  Name: string;
  Email: string;
  Password?: string;
}

export interface ApplicationRequest {
  job_text: string;
  resume_pdf: File | null;
  user_email: string;
  user_name: string;
}

export interface GeneratedMaterials {
  resume_url?: string;
  cover_letter_url?: string;
  zip_url?: string;
  resume_name?: string;
  cover_letter_name?: string;
  zip_name?: string;
}
