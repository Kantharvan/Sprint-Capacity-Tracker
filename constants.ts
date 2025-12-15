
import { Team, Sprint } from './types';

export const DEFAULT_TEAMS: Team[] = [
  {
    id: 't1',
    name: 'Team Vikings',
    members: [
      { id: '1', name: 'Lekhak', role: 'Architect', accessLevel: 'admin' }, // Lekhak is Admin
      { id: '9', name: 'Naveen', role: 'Lead', accessLevel: 'admin' },
      { id: '10', name: 'Sanjeev', role: 'QA', accessLevel: 'admin' },
      { id: '2', name: 'Nikhil', role: 'Developer', accessLevel: 'member' },
      { id: '3', name: 'Pravalika', role: 'Developer', accessLevel: 'member' },
      { id: '4', name: 'Kalyan', role: 'Developer', accessLevel: 'member' },
      { id: '5', name: 'Ashutosh', role: 'Developer', accessLevel: 'member' },
      { id: '6', name: 'Rakesh', role: 'Developer', accessLevel: 'member' },
      { id: '7', name: 'Brinda', role: 'Developer', accessLevel: 'member' },
      { id: '8', name: 'Sushanth', role: 'Developer', accessLevel: 'member' },
    ]
  },
  {
    id: 't2',
    name: 'Team Avengers',
    members: [
      { id: '1', name: 'Anirban', role: 'Architect', accessLevel: 'admin' },
      { id: '2', name: 'Kantharvan', role: 'Lead', accessLevel: 'admin' },
      { id: '10', name: 'Roli', role: 'QA', accessLevel: 'admin' },
      { id: '3', name: 'Vaibhav', role: 'Developer', accessLevel: 'member' },
      { id: '4', name: 'Ajay', role: 'Developer', accessLevel: 'member' },
      { id: '5', name: 'Saurav', role: 'Developer', accessLevel: 'member' },
      { id: '6', name: 'Dhanush', role: 'Developer', accessLevel: 'member' },
    ]
  }
];

export const DEFAULT_SPRINTS: Sprint[] = [
  {
    id: 's1',
    teamId: 't1',
    title: 'CALM_S_25_IAM_12_2',
    startDate: '2025-12-15',
    endDate: '2025-12-28',
    hoursPerDay: 6,
    ceremonyDaysCount: 2
  },
  {
    id: 's2',
    teamId: 't1',
    title: 'CALM_S_26_IAM_01_1',
    startDate: '2025-12-29',
    endDate: '2026-01-11',
    hoursPerDay: 6,
    ceremonyDaysCount: 2
  },
  {
    id: 's3',
    teamId: 't2',
    title: 'SPARTAN_SPRINT_1',
    startDate: '2025-12-15',
    endDate: '2025-12-28',
    hoursPerDay: 7,
    ceremonyDaysCount: 3
  }
];
