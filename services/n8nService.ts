
import { N8N_WEBHOOK_URL } from '../constants';
import { ApplicationRequest, GeneratedMaterials } from '../types';

/**
 * Converts content to a Blob URL with specific error handling for base64.
 */
const contentToBlobUrl = (content: any, suggestedType: string = 'application/pdf'): string => {
  if (!content) return '';
  
  let strContent = String(content).trim();
  // Remove possible markdown formatting if AI returned base64 inside backticks
  strContent = strContent.replace(/^```[a-z]*\n/i, '').replace(/\n```$/g, '').trim();
  
  if (!strContent || strContent === 'undefined' || strContent === 'null') return '';

  try {
    if (strContent.startsWith('http')) return strContent;

    if (strContent.includes('base64,')) {
      const parts = strContent.split('base64,');
      const mime = parts[0].split(':')[1]?.split(';')[0] || suggestedType;
      const b64 = parts[1].trim();
      return base64ToBlobUrl(b64, mime);
    }

    const isBase64 = /^[A-Za-z0-9+/=]+$/.test(strContent.substring(0, 100).replace(/[\s\n\r]/g, ''));
    if (isBase64 && strContent.length > 50) {
      return base64ToBlobUrl(strContent, suggestedType);
    }

    const lower = strContent.toLowerCase();
    const type = (lower.includes('<html') || lower.includes('<!doctype')) ? 'text/html' : 'text/plain';
    return URL.createObjectURL(new Blob([strContent], { type }));
  } catch (e) {
    console.error("[n8n Debug] Conversion error:", e);
    return '';
  }
};

function base64ToBlobUrl(base64: string, mime: string): string {
  try {
    const cleanB64 = base64.replace(/[\s\n\r]/g, '');
    const binStr = atob(cleanB64);
    const len = binStr.length;
    const arr = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      arr[i] = binStr.charCodeAt(i);
    }
    return URL.createObjectURL(new Blob([arr], { type: mime }));
  } catch (e) {
    return '';
  }
}

export const submitGenerationRequest = async (request: ApplicationRequest): Promise<GeneratedMaterials> => {
  const formData = new FormData();
  formData.append('action', 'generate_application');
  formData.append('job_text', request.job_text);
  if (request.resume_pdf) {
    formData.append('resume_pdf', request.resume_pdf);
  }
  formData.append('user_email', request.user_email);
  formData.append('user_name', request.user_name);

  const response = await fetch(N8N_WEBHOOK_URL, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Failed to connect to the tailoring service (${response.status}).`);
  }

  const rawText = await response.text();
  console.log('[n8n Debug] Response Received, length:', rawText.length);

  try {
    let sanitized = rawText.trim();
    if (sanitized.startsWith('"') && sanitized.endsWith('"') && sanitized.length > 2) {
      try {
        const unquoted = JSON.parse(sanitized);
        if (typeof unquoted === 'string') sanitized = unquoted.trim();
      } catch (e) {}
    }

    let data: any;
    try {
      data = JSON.parse(sanitized);
    } catch (e) {
      // Fallback for non-JSON responses
      return {
        resume_url: contentToBlobUrl(sanitized),
        resume_name: 'Tailored_Application.pdf'
      };
    }

    const items = Array.isArray(data) ? data : [data];
    const stringCandidates: { val: string; key: string }[] = [];

    const findStrings = (obj: any) => {
      if (!obj || typeof obj !== 'object') return;
      Object.entries(obj).forEach(([k, v]) => {
        if (typeof v === 'string' && v.length > 100) {
          // Check if we already have this exact content to avoid duplicates
          if (!stringCandidates.some(c => c.val === v)) {
            stringCandidates.push({ val: v, key: k });
          }
        } else if (typeof v === 'object') {
          findStrings(v);
        }
      });
    };

    items.forEach(item => findStrings(item));

    let resumeContent = '';
    let clContent = '';

    // Priority 1: Direct key matching for Resume
    const rKeys = ['resume', 'tailored_resume', 'resume_pdf', 'resume_data'];
    // Priority 1: Direct key matching for Cover Letter
    const cKeys = ['cover', 'letter', 'cl', 'cover_letter', 'coverletter'];

    // Map by key first
    stringCandidates.forEach(cand => {
      const key = cand.key.toLowerCase();
      if (cKeys.some(ck => key.includes(ck)) && !clContent) {
        clContent = cand.val;
      } else if (rKeys.some(rk => key.includes(rk)) && !resumeContent) {
        resumeContent = cand.val;
      }
    });

    // Priority 2: Generic key matching (like "data", "content", "url")
    const genericKeys = ['data', 'content', 'url', 'pdf', 'body', 'text'];
    stringCandidates.forEach(cand => {
      if (cand.val === resumeContent || cand.val === clContent) return;
      
      const key = cand.key.toLowerCase();
      if (genericKeys.some(gk => key.includes(gk))) {
        if (!resumeContent) resumeContent = cand.val;
        else if (!clContent) clContent = cand.val;
      }
    });

    // Priority 3: Final fallback by position
    stringCandidates.forEach(cand => {
      if (cand.val === resumeContent || cand.val === clContent) return;
      if (!resumeContent) resumeContent = cand.val;
      else if (!clContent) clContent = cand.val;
    });

    const resume_url = contentToBlobUrl(resumeContent);
    const cover_letter_url = contentToBlobUrl(clContent);

    if (!resume_url && !cover_letter_url) {
      throw new Error("The AI finished but didn't return valid document data.");
    }

    return {
      resume_url,
      cover_letter_url,
      resume_name: 'Tailored_Resume.pdf',
      cover_letter_name: 'Cover_Letter.pdf'
    };

  } catch (error: any) {
    console.error("[n8n Debug] Error processing response:", error);
    throw new Error(error.message || "We encountered an issue reading the generated documents.");
  }
};
