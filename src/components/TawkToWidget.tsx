import React, { useEffect } from 'react';
import type { SiteMainConfig } from '../types';

declare global {
  interface Window {
    Tawk_API?: {
      maximize?: () => void;
      toggle?: () => void;
      popup?: () => void;
    };
    Tawk_LoadStart?: Date;
  }
}

export function parseTawkToInput(rawInput: string): {
  propertyId: string;
  widgetId: string;
} | null {
  const cleaned = rawInput.trim();
  if (!cleaned) return null;

  // Match https://embed.tawk.to/<propertyId>/<widgetId> or https://tawk.to/chat/<propertyId>/<widgetId>
  const urlMatch = cleaned.match(
    /(?:embed\.tawk\.to|tawk\.to\/chat)\/([a-zA-Z0-9]+)(?:\/([a-zA-Z0-9]+))?/,
  );
  if (urlMatch && urlMatch[1]) {
    return {
      propertyId: urlMatch[1],
      widgetId: urlMatch[2] || 'default',
    };
  }

  // Match raw propertyId or propertyId/widgetId
  const directMatch = cleaned.match(/^([a-zA-Z0-9]{16,40})(?:\/([a-zA-Z0-9]{4,30}))?$/);
  if (directMatch && directMatch[1]) {
    return {
      propertyId: directMatch[1],
      widgetId: directMatch[2] || 'default',
    };
  }

  return null;
}

export const TawkToWidget: React.FC<{ mainConfig: SiteMainConfig }> = ({ mainConfig }) => {
  useEffect(() => {
    const propId = (mainConfig.tawkToPropertyId || '').trim();
    const widgetId = (mainConfig.tawkToWidgetId || 'default').trim();

    if (!mainConfig.tawkToEnabled) return;
    if (!/^[a-zA-Z0-9]{10,40}$/.test(propId) || !/^[a-zA-Z0-9]{4,30}$/.test(widgetId)) {
      return;
    }

    const scriptId = 'tawkto-embed-script';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    window.Tawk_API = window.Tawk_API || {};
    window.Tawk_LoadStart = new Date();

    const s1 = document.createElement('script');
    s1.id = scriptId;
    s1.async = true;
    s1.src = `https://embed.tawk.to/${encodeURIComponent(propId)}/${encodeURIComponent(widgetId)}`;
    s1.charset = 'UTF-8';
    s1.setAttribute('crossorigin', '*');
    document.body.appendChild(s1);

    return () => {
      const el = document.getElementById(scriptId);
      if (el) el.remove();
    };
  }, [mainConfig.tawkToEnabled, mainConfig.tawkToPropertyId, mainConfig.tawkToWidgetId]);

  return null;
};
