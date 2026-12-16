import type { DailyUsagePoint } from "@/components/charts/DailyUsage.vue"
import type { StegoLog } from "@/types/stego"

export const formatTimestamp = (timestamp: string | Date | null | undefined): string => {
    if (!timestamp) {
        return ''
    }
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp
    if (isNaN(date.getTime())) {
        return ''
    }
    const locale = 'en-MY'
    const options: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    }
    return date.toLocaleString(locale, options).replace(',', ' ')
}

export const formatTimestampToDate = (timestamp: string | null | undefined): string => {
    if (timestamp) {
        const formattedTs = formatTimestamp(timestamp).slice(0, 10)
        return formattedTs
    } else {
        return ''
    } 
}

export const capitalizeString = (str: string): string => {
    if (!str) return '';
    if (str.includes(' ')) {
        return str.split(' ').map(word => capitalizeString(word)).join(' ')
    }
    const capitalizedString: string = str.charAt(0).toUpperCase() + str.slice(1)
    return capitalizedString
}

export const snakeToTitle = (str: string): string => {
    return str.split('_').map(word => capitalizeString(word)).join(' ')
}

export const toSnakeCase = (str: string): string => {
    return str.toLowerCase().replace(/ /g, "_")
}

export const isTokenExpired = (token: string): boolean => {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url?.replace(/-/g, '+').replace(/_/g, '/');

        if (!base64) {
            return true;
        }
        
        const payload = JSON.parse(atob(base64));
        if (!payload.exp) {
            return true;
        }

        const currentTime = Date.now() / 1000;
        return payload.exp < currentTime;
    } catch {
        return true;
    }
}

export function buildDailyUsagePoints(logs: StegoLog[], days = 30): DailyUsagePoint[] {
    const buckets = new Map<string, DailyUsagePoint>();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
  
    // 1. Seed every day in the window (oldest to newest) with zeros
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const stringD = d.toDateString()
      const key = formatTimestampToDate(stringD);
      buckets.set(key, { date: key, embeds: 0, extracts: 0 });
    }
  
    // 2. Tally each log into its matching day bucket
    for (const log of logs) {
      const bucket = buckets.get(formatTimestampToDate(log.created_at));
      if (!bucket) continue; // ignore logs outside the N-day window
  
      const type = log.type.trim().toLowerCase();
      if (type === "embed") {
        bucket.embeds += 1;
      } else if (type === "extract") {
        bucket.extracts += 1;
      }
    }
  
    // Map preserves insertion order, so dates are already sorted oldest -> newest
    return Array.from(buckets.values());
  }