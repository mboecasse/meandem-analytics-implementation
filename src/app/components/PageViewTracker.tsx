"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { hasAnalyticsConsent } from "../utils/analytics";

export function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    // Function to send page view analytics
    const sendPageViewAnalytics = async () => {
      // Check consent - for page views, we send if no cookie exists OR if consent is true
      // This handles "even when landing on the site for the first time"
      const consent = document.cookie.match(/(^|;)\s*analytics_consent=([^;]+)/);
      const shouldSendAnalytics = !consent || consent[2] === 'true';

      if (!shouldSendAnalytics) {
        console.log('Page view analytics blocked: User declined consent');
        return;
      }

      // Prepare the page view payload - all endpoints expect the same format for page_view
      const payload = {
        event_type: 'page_view',
        page_url: window.location.href
      };

      // Define all endpoints
      const clientEndpoints = [
        { url: 'http://localhost:4000/collect/gtm', name: 'GTM' },
        { url: 'http://localhost:4000/collect/algolia', name: 'Algolia' },
        { url: 'http://localhost:4000/collect/ometria', name: 'Ometria' }
      ];

      // Send to client-side endpoints in parallel
      clientEndpoints.forEach(endpoint => {
        fetch(endpoint.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload)
        })
        .then(response => {
          if (!response.ok) {
            console.error(`Failed to send page view to ${endpoint.name}:`, response.status);
          } else {
            console.log(`Page view sent successfully to ${endpoint.name}`);
          }
        })
        .catch(error => {
          console.error(`Page view error for ${endpoint.name}:`, error);
        });
      });

      // Send to secure endpoint via API route
      fetch('/api/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      })
      .then(response => {
        if (!response.ok) {
          console.error('Failed to send page view to secure endpoint:', response.status);
        } else {
          console.log('Page view sent successfully to secure endpoint');
        }
      })
      .catch(error => {
        console.error('Page view error for secure endpoint:', error);
      });
    };

    // Send page view analytics
    sendPageViewAnalytics();
  }, [pathname]); // Re-run when pathname changes

  return null; // This component doesn't render anything
}