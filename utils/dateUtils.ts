/**
 * Returns an array of date strings (YYYY-MM-DD) between start and end date,
 * excluding weekends (Saturday/Sunday).
 * Holidays are now INCLUDED here so they can be rendered in the UI, 
 * but should be handled as 0 capacity by the consumer.
 */
export const getBusinessDates = (startDate: string, endDate: string): string[] => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const dates: string[] = [];

  // Loop through dates
  let current = new Date(start);
  while (current <= end) {
    const dayOfWeek = current.getDay();
    const dateString = current.toISOString().split('T')[0];
    
    // 0 = Sunday, 6 = Saturday. Only add Mon-Fri
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      dates.push(dateString);
    }
    current.setDate(current.getDate() + 1);
  }
  return dates;
};

export const formatDateDisplay = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'short' });
};

export const getWeekNumber = (dateStr: string): number => {
  const date = new Date(dateStr);
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
};

export interface WeekGroup {
    id: string;
    label: string;
    dates: string[];
}

export const getOrderedWeekGroups = (dates: string[]): WeekGroup[] => {
    if (dates.length === 0) return [];
    
    const groups: WeekGroup[] = [];
    let currentWeekNum = -1;
    let currentGroup: WeekGroup | null = null;
    let weekCounter = 1;

    dates.forEach(d => {
        const w = getWeekNumber(d);
        if (w !== currentWeekNum) {
            currentWeekNum = w;
            // Create new group
            currentGroup = {
                id: `week-${w}-${weekCounter}`,
                label: `Week ${weekCounter}`,
                dates: []
            };
            groups.push(currentGroup);
            weekCounter++;
        }
        if (currentGroup) currentGroup.dates.push(d);
    });
    
    // Enhance labels with date range for clarity (e.g. "Week 1 (Dec 15 - Dec 19)")
    return groups.map(g => {
        const start = new Date(g.dates[0]);
        const end = new Date(g.dates[g.dates.length - 1]);
        
        // Helper to format concise date
        const fmt = (d: Date) => `${d.getDate()} ${d.toLocaleDateString('en-US', {month:'short'})}`;
        
        const range = `${fmt(start)} - ${fmt(end)}`;
        return { ...g, label: `${g.label} (${range})` };
    });
};
