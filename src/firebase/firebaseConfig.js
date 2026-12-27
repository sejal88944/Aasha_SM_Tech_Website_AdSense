import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported, setAnalyticsCollectionEnabled } from "firebase/analytics";

const firebaseConfig = {
    apiKey: import.meta.env.VITE_API_KEY,
    authDomain: import.meta.env.VITE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_APP_ID,
    measurementId: import.meta.env.VITE_MEASUREMENT_ID
};

const app = initializeApp(firebaseConfig);
// Analytics is optional and starts only for opted-in public-site visitors.
let analytics = null;
let pendingAnalytics = null;

export function canCollectWebsiteAnalytics() {
    try {
        const { hostname, pathname } = window.location;
        return (hostname === 'smtechsolutions.in' || hostname === 'www.smtechsolutions.in')
            && !/^\/(?:aashasm-portal|test)(?:\/|$)/i.test(pathname)
            && window.localStorage.getItem('aashasm_cookie_consent') === 'accepted';
    } catch {
        return false;
    }
}

export async function startWebsiteAnalytics() {
    if (!canCollectWebsiteAnalytics()) return null;
    try {
        if (analytics) {
            setAnalyticsCollectionEnabled(analytics, true);
            return analytics;
        }
        if (!pendingAnalytics) {
            pendingAnalytics = (async () => {
                if (!(await isSupported()) || !canCollectWebsiteAnalytics()) return null;
                analytics = getAnalytics(app);
                setAnalyticsCollectionEnabled(analytics, true);
                return analytics;
            })();
        }
        return await pendingAnalytics;
    } catch {
        return null;
    } finally {
        pendingAnalytics = null;
    }
}

export function stopWebsiteAnalytics() {
    try {
        if (analytics) setAnalyticsCollectionEnabled(analytics, false);
    } catch {
        // Analytics must never interfere with navigation or submitted forms.
    }
}

export { app, analytics };
export default app;
