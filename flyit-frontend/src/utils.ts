// 1. Format to just HH:MM (e.g., "10:00")
export const formatTime = (isoString: string) => {
     const date = new Date(isoString);
     return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
};

// 2. Format the Display Date (e.g., "Oct 24, 2024")
export const formatDate = (isoString: string) => {
     const date = new Date(isoString);
     return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// 3. Calculate the Day Offset (e.g., +1 or +2 days)
export const getDayOffset = (departureISO: string, arrivalISO: string): number => {
     const dep = new Date(departureISO);
     const arr = new Date(arrivalISO);

     // Reset both to midnight to strictly compare calendar days, ignoring time zones
     const depMidnight = new Date(dep.getFullYear(), dep.getMonth(), dep.getDate());
     const arrMidnight = new Date(arr.getFullYear(), arr.getMonth(), arr.getDate());

     // Calculate difference in days
     const diffTime = Math.abs(arrMidnight.getTime() - depMidnight.getTime());
     return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// 4. Calculate Flight Duration (e.g., "8h 00m")
export const getDuration = (departureISO: string, arrivalISO: string): string => {
     const diffMs = new Date(arrivalISO).getTime() - new Date(departureISO).getTime();
     const hours = Math.floor(diffMs / (1000 * 60 * 60));
     const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
     return `${hours}h ${minutes.toString().padStart(2, '0')}m`;
};