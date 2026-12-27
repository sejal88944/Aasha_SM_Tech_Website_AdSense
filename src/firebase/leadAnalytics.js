import { logEvent } from 'firebase/analytics';
import { canCollectWebsiteAnalytics, startWebsiteAnalytics } from './firebaseConfig.js';

const FORM_SOURCES = new Set([
    'contact_page', 'consultation_form', 'faq_contact', 'connect_form'
]);

// Pass only a fixed source label, never form values or customer details.
export async function trackConfirmedLead(formSource) {
    try {
        if (!FORM_SOURCES.has(formSource) || !canCollectWebsiteAnalytics()) return;
        const analytics = await startWebsiteAnalytics();
        if (analytics && canCollectWebsiteAnalytics()) {
            logEvent(analytics, 'generate_lead', { form_source: formSource });
        }
    } catch {
        // An analytics failure must not change enquiry success or UI.
    }
}

export async function trackContactResponse(response) {
    try {
        if (!response.ok || !canCollectWebsiteAnalytics()) return;
        const result = await response.clone().json();
        if (result?.success === true || result?.success === 'true') {
            await trackConfirmedLead('contact_page');
        }
    } catch {
        // An unconfirmed response is not a lead.
    }
}
