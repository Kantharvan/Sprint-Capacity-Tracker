export interface TeamMember {
  id: string;
  name: string;
  role: string; // Job Title (e.g. Developer)
  accessLevel: 'admin' | 'member'; // New field for app permissions
  email?: string; // For linking with Auth
  avatarUrl?: string;
}

export type AppRole = 'superadmin' | 'admin' | 'member';

export interface CurrentUser {
  id: string;
  name: string;
  role: AppRole;
  teamId?: string; // Locked team for non-superadmins
}

export interface Team {
  id: string;
  name: string;
  members: TeamMember[];
}

export interface Sprint {
  id: string;
  teamId: string; // Link sprint to a specific team
  title: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  hoursPerDay: number;
  ceremonyDaysCount: number;
  holidays?: string[]; // Array of YYYY-MM-DD date strings
  memberStatus?: { [memberId: string]: boolean }; // Track if member is "Done"
}

export type AvailabilityValue = 0 | 0.5 | 1.0;

export interface CapacityEntry {
  id: string;
  sprintId: string;
  memberId: string;
  date: string; // YYYY-MM-DD
  availableCapacity: AvailabilityValue;
  notes?: string;
}

export interface CalculatedCapacity {
  memberId: string;
  totalHours: number;
  totalDays: number;
}