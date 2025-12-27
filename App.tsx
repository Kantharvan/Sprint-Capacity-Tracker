import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Plus,
  Trash2,
  Users,
  AlertTriangle,
  User,
  Key,
  Save,
  Edit3,
  Shield,
  Lock,
  RefreshCw,
  CloudOff,
  LogOut,
  Settings,
  Palmtree,
  PlusCircle,
  Eye,
  EyeOff
} from 'lucide-react';

import { DataService } from './services/dataService';
import { ClaimAccountModal } from './components/ClaimAccountModal';
import { AuthService } from './services/AuthService';
import {
  Sprint,
  Team,
  TeamMember,
  CapacityEntry,
  AvailabilityValue,
  CurrentUser
} from './types';

import {
  getBusinessDates,
  formatDateDisplay,
  getWeekNumber,
  getOrderedWeekGroups
} from './utils/dateUtils';

import { MemberRow } from './components/MemberRow';
import { TeamManager } from './components/TeamManager';
import { HolidaysModal } from './components/HolidaysModal';
import { CreateSprintModal } from './components/CreateSprintModal';
import { SummaryCard } from './components/SummaryCard';
import { SettingsModal } from './components/SettingsModal';

const App: React.FC = () => {
  // --- Auth State ---
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);


  // --- App State ---
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');

  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [selectedSprintId, setSelectedSprintId] = useState<string>('');

  const [entries, setEntries] = useState<CapacityEntry[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [isHolidaysModalOpen, setIsHolidaysModalOpen] = useState(false);
  const [isCreateSprintModalOpen, setIsCreateSprintModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [configError, setConfigError] = useState<boolean>(false);
  const [unsavedConfigChanges, setUnsavedConfigChanges] = useState<boolean>(false);
  // --- Login State ---
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);

  // --- Initialization ---
  useEffect(() => {
    const savedUser = localStorage.getItem('sct_user_session');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('sct_user_session');
      }
    }
    loadTeams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = (user: CurrentUser, teamId?: string) => {
    setCurrentUser(user);
    localStorage.setItem('sct_user_session', JSON.stringify(user));
    // If user is locked to a team, use their teamId; otherwise use the login teamId
    if (user.teamId) {
      setSelectedTeamId(user.teamId);
    } else if (teamId) {
      setSelectedTeamId(teamId);
    }
  };

  const handleLogout = async () => {
    await AuthService.logout();
    setCurrentUser(null);
    localStorage.removeItem('sct_user_session');
    setLoginEmail('');
    setLoginPassword('');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoading(true);
    try {
      const { user, teamId } = await AuthService.login(loginEmail, loginPassword);
      handleLogin(user, teamId);
    } catch (err: any) {
      setLoginError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // --- Data Loading ---
  const loadTeams = async () => {
    setIsLoading(true);
    setConfigError(false);
    try {
      const fetchedTeams = await DataService.getTeams();
      setTeams(fetchedTeams);

      // If no selected team, default to first
      if (!selectedTeamId && fetchedTeams.length > 0) {
        setSelectedTeamId(fetchedTeams[0].id);
      } else if (fetchedTeams.length > 0 && !fetchedTeams.find(t => t.id === selectedTeamId)) {
        // If selected team no longer exists, switch to first
        setSelectedTeamId(fetchedTeams[0].id);
      }
    } catch (e) {
      console.error('Init failed', e);
      setConfigError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const loadSprints = async () => {
    if (!selectedTeamId) return;
    setIsLoading(true);
    setUnsavedConfigChanges(false);
    try {
      const teamSprints = await DataService.getSprints(selectedTeamId);

      // Sort sprints: newest start date first
      const sortedSprints = [...teamSprints].sort((a, b) => b.startDate.localeCompare(a.startDate));

      setSprints(sortedSprints);

      // If existing selected sprint is not in the new list, select the first one
      if (!sortedSprints.find(s => s.id === selectedSprintId)) {
        setSelectedSprintId(sortedSprints[0]?.id || '');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loadEntries = async () => {
    if (!selectedSprintId) {
      setEntries([]);
      return;
    }
    setIsLoading(true);
    try {
      const fetched = await DataService.getCapacityEntries(selectedSprintId);
      setEntries(fetched);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadSprints(); }, [selectedTeamId]);
  useEffect(() => { loadEntries(); }, [selectedSprintId]);

  const handleRefresh = async () => {
    await loadTeams();
    await loadSprints();
    await loadEntries();
    setUnsavedConfigChanges(false);
  };

  // --- Derived State ---
  const selectedTeam = useMemo(
    () => teams.find(t => t.id === selectedTeamId),
    [teams, selectedTeamId]
  );

  const teamMembers = useMemo(
    () => selectedTeam?.members || [],
    [selectedTeam]
  );

  const selectedSprint = useMemo(
    () => sprints.find(s => s.id === selectedSprintId),
    [sprints, selectedSprintId]
  );

  const lastSprintEndDate = useMemo(() => {
    if (sprints.length === 0) return undefined;
    // Sort by end date descending
    const sorted = [...sprints].sort((a, b) => b.endDate.localeCompare(a.endDate));
    return sorted[0].endDate;
  }, [sprints]);

  // Updated: We no longer pass holidays to filtering, so they appear in the list
  const sprintDates = useMemo(
    () =>
      selectedSprint
        ? getBusinessDates(selectedSprint.startDate, selectedSprint.endDate)
        : [],
    [selectedSprint]
  );

  // New Grouping Logic
  const weekGroups = useMemo(() => getOrderedWeekGroups(sprintDates), [sprintDates]);

  // --- Permissions ---
  // Role-based access helpers
  const isSuperAdmin = currentUser?.role === 'superadmin';
  const isAdmin = currentUser?.role === 'admin' || isSuperAdmin;

  const canEditRow = (memberId: string) =>
    isAdmin || currentUser?.id === memberId;

  // --- Calculations ---
  const capacityRatio = useMemo(() => {
    if (!selectedSprint || sprintDates.length === 0) return 1;

    const holidays = selectedSprint.holidays || [];
    // Count how many business days are actually working days (not holidays)
    const workingDaysCount = sprintDates.filter(d => !holidays.includes(d)).length;

    if (workingDaysCount === 0) return 0;

    return Math.max(
      0,
      (workingDaysCount - selectedSprint.ceremonyDaysCount) / workingDaysCount
    );
  }, [selectedSprint, sprintDates]);

  const calculations = useMemo(() => {
    if (!selectedSprint) return { totalHours: 0, totalDays: 0, avgPerPerson: 0 };

    const holidays = selectedSprint.holidays || [];

    let rawDays = 0;
    teamMembers.forEach(m =>
      sprintDates.forEach(d => {
        // If it's a holiday, it counts as 0 capacity
        if (holidays.includes(d)) return;

        const e = entries.find(x => x.memberId === m.id && x.date === d);
        rawDays += e ? e.availableCapacity : 1;
      })
    );

    const netDays = rawDays * capacityRatio;
    const totalHours = netDays * selectedSprint.hoursPerDay;

    return {
      totalDays: netDays.toFixed(1),
      totalHours: totalHours.toFixed(1),
      avgPerPerson: teamMembers.length
        ? (totalHours / teamMembers.length).toFixed(1)
        : 0
    };
  }, [entries, sprintDates, teamMembers, selectedSprint, capacityRatio]);

  // --- Handlers ---

  const handleCreateTeam = async () => {
    const name = window.prompt("Enter new team name:");
    if (!name) return;

    const newTeam: Team = {
      id: `t-${Date.now()}`,
      name,
      members: []
    };

    setIsLoading(true);
    try {
      await DataService.saveTeam(newTeam);
      setTeams(prev => [...prev, newTeam]);
      setSelectedTeamId(newTeam.id);
    } catch (e) {
      alert("Failed to create team. Check console.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTeamNameChange = (name: string) => {
    if (!selectedTeam || !isAdmin) return;
    setTeams(teams.map(t => t.id === selectedTeam.id ? { ...t, name } : t));
    setUnsavedConfigChanges(true);
  };

  // Updated signature to allow any value type (needed for memberStatus object)
  const handleSprintUpdate = (field: keyof Sprint, value: any) => {
    if (!selectedSprint || !isAdmin) return;
    setSprints(prev =>
      prev.map(s => s.id === selectedSprint.id ? { ...s, [field]: value } : s)
    );
    setUnsavedConfigChanges(true);
  };

  const handleToggleMemberDone = async (memberId: string) => {
    if (!selectedSprint) return;
    // Allow if admin or if user is modifying their own status
    if (!isAdmin && currentUser?.id !== memberId) return;

    const currentStatus = selectedSprint.memberStatus || {};
    const newStatus = {
      ...currentStatus,
      [memberId]: !currentStatus[memberId]
    };

    const updatedSprint = { ...selectedSprint, memberStatus: newStatus };

    // Optimistic update
    setSprints(prev =>
      prev.map(s => s.id === selectedSprint.id ? updatedSprint : s)
    );

    // Save to Firestore immediately
    try {
      await DataService.saveSprint(updatedSprint);
    } catch (e) {
      console.error("Failed to save status", e);
      // Revert on fail? For simplicity in this demo, we just log.
    }
  };

  const handleCreateSprint = async (data: Omit<Sprint, 'id' | 'teamId'>) => {
    if (!selectedTeam || !isAdmin) return;

    // GUARD: Ensure team ID is valid before proceeding
    if (!selectedTeam.id) {
      console.error("Cannot create sprint: Selected team has no ID");
      alert("Error: The selected team seems to be missing an ID. Please refresh and try again.");
      return;
    }

    const newSprint: Sprint = {
      id: `s-${Date.now()}`,
      teamId: selectedTeam.id,
      ...data,
      memberStatus: {}
    };

    setIsSaving(true);
    try {
      // Persist immediately
      await DataService.saveSprint(newSprint);

      setSprints(prev => [newSprint, ...prev]);
      setSelectedSprintId(newSprint.id);
      setUnsavedConfigChanges(false);
    } catch (e) {
      alert("Failed to create sprint.");
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveSprintConfig = async () => {
    if (!selectedSprint || !selectedTeam) return;
    setIsSaving(true);
    try {
      await DataService.saveTeam(selectedTeam);
      await DataService.saveSprint(selectedSprint);
      setUnsavedConfigChanges(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateMembers = async (updatedMembers: TeamMember[]) => {
    if (!selectedTeam) return;
    const updatedTeam = { ...selectedTeam, members: updatedMembers };
    setTeams(prev => prev.map(t => t.id === selectedTeam.id ? updatedTeam : t));

    // Persist immediately
    await DataService.saveTeam(updatedTeam);

    // If current user is in this team, update their access level in session
    const meInTeam = updatedMembers.find(m => m.id === currentUser?.id);
    if (meInTeam && currentUser && meInTeam.accessLevel !== currentUser.role) {
      // Update current session role if it changed
      const updatedUser = { ...currentUser, role: meInTeam.accessLevel };
      setCurrentUser(updatedUser);
      localStorage.setItem('sct_user_session', JSON.stringify(updatedUser));
    }
  };

  const handleUpdateCapacity = async (
    memberId: string,
    date: string,
    value: AvailabilityValue
  ) => {
    if (!selectedSprintId || !canEditRow(memberId)) return;

    const entry: CapacityEntry = {
      id: `${selectedSprintId}-${memberId}-${date}`,
      sprintId: selectedSprintId,
      memberId,
      date,
      availableCapacity: value
    };

    setEntries(prev => {
      const idx = prev.findIndex(e => e.id === entry.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = entry;
        return copy;
      }
      return [...prev, entry];
    });

    await DataService.upsertCapacityEntry(entry);
  };

  // --- LOGIN SCREEN ---
  if (!currentUser) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="bg-white p-8 rounded-2xl shadow-xl shadow-blue-900/5 max-w-md w-full border border-gray-100">
          <div className="text-center mb-8">
            <div className="bg-blue-600 p-4 rounded-2xl w-20 h-20 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-600/20">
              <Calendar size={36} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Welcome Back</h1>
            <p className="text-gray-500 mt-2 text-sm">Sign in to Sprint Capacity Tracker</p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-5">
            {loginError && (
              <div className="text-sm text-red-600 bg-red-50 p-4 rounded-xl border border-red-100 flex items-start animate-in fade-in slide-in-from-top-1">
                <AlertTriangle size={18} className="mr-2 flex-shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 ml-1">Username or Email</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User size={18} className="text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                  </div>
                  <input
                    type="text"
                    required
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block w-full pl-11 p-3.5 outline-none transition-all placeholder:text-gray-400 font-medium"
                    placeholder="Enter your username"
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 ml-1">Password</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Key size={18} className="text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                  </div>
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block w-full pl-11 pr-11 p-3.5 outline-none transition-all placeholder:text-gray-400 font-medium"
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showLoginPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 active:scale-[0.98] transition-all shadow-lg shadow-blue-600/20 disabled:opacity-70 disabled:cursor-not-allowed disabled:active:scale-100 mt-2"
            >
              {isLoading ? 'Authenticating...' : 'Sign In'}
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setIsClaimModalOpen(true)}
                className="text-sm text-blue-600 hover:text-blue-800 font-semibold hover:underline"
              >
                First time here? Setup your account
              </button>
            </div>

            {(location.hostname === "localhost" || location.hostname === "127.0.0.1") && (
              <div className="pt-6 mt-6 border-t border-gray-100">
                <div className="bg-blue-50/50 rounded-lg p-3 text-center text-xs text-blue-600/80 font-medium">
                  <p className="mb-1 uppercase tracking-widest text-[10px] opacity-70">Development Mode</p>
                  <p>Admin: <span className="font-mono bg-blue-100/50 px-1 rounded">admin</span> / <span className="font-mono bg-blue-100/50 px-1 rounded">admin123</span></p>
                  <p>User: <span className="font-mono bg-blue-100/50 px-1 rounded">alice</span> / <span className="font-mono bg-blue-100/50 px-1 rounded">member123</span></p>
                </div>
              </div>
            )}
          </form>
        </div>

        <ClaimAccountModal
          isOpen={isClaimModalOpen}
          onClose={() => setIsClaimModalOpen(false)}
          onSuccess={(user, teamId) => {
            setCurrentUser(user);
            setSelectedTeamId(teamId); // Changed from setSelectedTeam to setSelectedTeamId
            setIsClaimModalOpen(false);
          }}
        />

        <div className="mt-8 text-center text-gray-400 text-sm">
          &copy; {new Date().getFullYear()} Sprint Capacity Tracker
        </div>
      </div>
    );
  }

  // --- MAIN APP ---
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-slate-900">
      {/* Navigation */}
      <nav className="bg-slate-900 text-white h-14 flex items-center px-6 justify-between shadow-md flex-shrink-0 z-20">
        <div className="flex items-center text-blue-400 font-bold text-lg tracking-tight">
          <Calendar className="w-5 h-5 mr-2" />
          Sprint Capacity
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2 mr-4 bg-slate-800 px-3 py-1 rounded-full">
            <Users size={14} className="text-gray-400" />
            <span className="text-gray-200">{currentUser.name}</span>
            <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${currentUser.role === 'superadmin' ? 'bg-purple-900 text-purple-200' :
                currentUser.role === 'admin' ? 'bg-blue-900 text-blue-200' :
                  'bg-gray-700 text-gray-300'
              }`}>
              {currentUser.role === 'superadmin' ? 'Super Admin' : currentUser.role}
            </span>
          </div>

          <button onClick={handleRefresh} className="flex items-center gap-1 hover:text-blue-300 transition-colors" title="Sync Data">
            <RefreshCw size={16} />
          </button>
          <button onClick={handleLogout} className="flex items-center gap-1 hover:text-gray-300 transition-colors ml-2">
            <LogOut size={18} />
          </button>
        </div>
      </nav>

      {configError && (
        <div className="bg-amber-50 text-amber-800 p-2 text-center text-sm border-b border-amber-100">
          <CloudOff size={14} className="inline mr-2" />
          Running in offline mode. Data is saved locally.
        </div>
      )}

      <main className="flex-1 overflow-hidden flex flex-col">
        {/* Controls Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm flex-shrink-0 z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

            {/* Left: Selectors */}
            <div className="flex items-center gap-4">
              {/* Team Selector - Only enabled for super admins */}
              <div className="relative">
                {isSuperAdmin ? (
                  <select
                    value={selectedTeamId}
                    onChange={(e) => setSelectedTeamId(e.target.value)}
                    className="appearance-none bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-48 p-2.5 pr-8 font-semibold"
                  >
                    {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                ) : (
                  <div className="bg-gray-100 border border-gray-300 text-gray-700 text-sm rounded-lg block w-48 p-2.5 font-semibold cursor-not-allowed">
                    {selectedTeam?.name || 'Your Team'}
                  </div>
                )}
                {isSuperAdmin && (
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                  </div>
                )}
              </div>

              {/* ADDED: Create Team Button */}
              {isAdmin && (
                <button
                  onClick={handleCreateTeam}
                  className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                  title="Create New Team"
                >
                  <PlusCircle size={20} />
                </button>
              )}

              {isAdmin && (
                <button
                  onClick={() => setIsTeamModalOpen(true)}
                  className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Manage Team Members"
                >
                  <Settings size={20} />
                </button>
              )}

              {isAdmin && (
                <button
                  onClick={() => setIsSettingsModalOpen(true)}
                  className="p-2 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                  title="System Settings & Backup"
                >
                  <Shield size={20} />
                </button>
              )}

              <div className="h-8 w-px bg-gray-300 mx-2"></div>

              {/* Sprint Selector */}
              <div className="flex items-center gap-2">
                <div className="relative">
                  <select
                    value={selectedSprintId}
                    onChange={(e) => setSelectedSprintId(e.target.value)}
                    className="appearance-none bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-64 p-2.5 pr-8"
                  >
                    {sprints.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                  </div>
                </div>

                {isAdmin && (
                  <button
                    onClick={() => setIsCreateSprintModalOpen(true)}
                    className="p-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
                    title="Add New Sprint"
                  >
                    <Plus size={20} />
                  </button>
                )}
              </div>
            </div>

            {/* Right: Sprint Config */}
            {selectedSprint && (
              <div className="flex items-center gap-3 bg-gray-50 p-2 rounded-lg border border-gray-200">
                {/* Sprint Title Input */}
                <div className="flex flex-col w-48">
                  <label className="text-[10px] uppercase text-gray-500 font-bold mb-0.5">Sprint Name</label>
                  <input
                    type="text"
                    value={selectedSprint.title}
                    onChange={(e) => handleSprintUpdate('title', e.target.value)}
                    disabled={!isAdmin}
                    className="bg-white border border-gray-300 rounded px-2 py-1 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-transparent disabled:border-transparent disabled:text-gray-500 transition-all"
                  />
                </div>
                <div className="w-px h-8 bg-gray-200"></div>

                <div className="flex flex-col">
                  <label className="text-[10px] uppercase text-gray-500 font-bold mb-0.5">Start Date</label>
                  <input
                    type="date"
                    value={selectedSprint.startDate}
                    onChange={(e) => handleSprintUpdate('startDate', e.target.value)}
                    disabled={!isAdmin}
                    className="bg-transparent text-sm font-medium outline-none disabled:text-gray-500 hover:text-blue-600"
                  />
                </div>
                <div className="w-px h-8 bg-gray-200"></div>
                <div className="flex flex-col">
                  <label className="text-[10px] uppercase text-gray-500 font-bold mb-0.5">End Date</label>
                  <input
                    type="date"
                    value={selectedSprint.endDate}
                    onChange={(e) => handleSprintUpdate('endDate', e.target.value)}
                    disabled={!isAdmin}
                    className="bg-transparent text-sm font-medium outline-none disabled:text-gray-500 hover:text-blue-600"
                  />
                </div>
                <div className="w-px h-8 bg-gray-200"></div>
                <div className="flex flex-col w-20">
                  <label className="text-[10px] uppercase text-gray-500 font-bold mb-0.5">Hrs/Day</label>
                  <input
                    type="number"
                    value={selectedSprint.hoursPerDay}
                    onChange={(e) => handleSprintUpdate('hoursPerDay', parseFloat(e.target.value))}
                    disabled={!isAdmin}
                    className="bg-transparent text-sm font-medium outline-none disabled:text-gray-500"
                  />
                </div>
                <div className="w-px h-8 bg-gray-200"></div>
                <div className="flex flex-col w-20">
                  <label className="text-[10px] uppercase text-gray-500 font-bold mb-0.5">Ceremonies</label>
                  <div className="flex items-center">
                    <input
                      type="number"
                      value={selectedSprint.ceremonyDaysCount}
                      onChange={(e) => handleSprintUpdate('ceremonyDaysCount', parseFloat(e.target.value))}
                      disabled={!isAdmin}
                      className="bg-transparent text-sm font-medium outline-none disabled:text-gray-500 w-full"
                    />
                    <span className="text-xs text-gray-400 ml-1">days</span>
                  </div>
                </div>
                <div className="w-px h-8 bg-gray-200"></div>
                <div className="flex flex-col items-center justify-center">
                  <label className="text-[10px] uppercase text-gray-500 font-bold mb-1">Holidays</label>
                  <button
                    onClick={() => setIsHolidaysModalOpen(true)}
                    disabled={!isAdmin}
                    className="p-1 rounded hover:bg-gray-200 text-gray-600 relative"
                    title="Manage Holidays"
                  >
                    <Palmtree size={18} />
                    {(selectedSprint.holidays?.length || 0) > 0 && (
                      <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[9px] w-3.5 h-3.5 flex items-center justify-center rounded-full">
                        {selectedSprint.holidays?.length}
                      </span>
                    )}
                  </button>
                </div>

                {/* Show save button if there are unsaved changes. isAdmin check removed for save because users can toggle their done status */}
                {unsavedConfigChanges && (
                  <button
                    onClick={handleSaveSprintConfig}
                    disabled={isSaving}
                    className="ml-2 bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg shadow-sm transition-all"
                    title="Save Changes"
                  >
                    <Save size={18} />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Dashboard Summary */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-6 bg-gray-50 flex-shrink-0">
          <SummaryCard
            title="Total Capacity"
            value={`${calculations.totalHours} hrs`}
            subValue="available this sprint"
            icon={Calendar}
            colorClass="bg-blue-100 text-blue-600"
          />
          <SummaryCard
            title="Net Person Days"
            value={`${calculations.totalDays} days`}
            subValue={`after ${selectedSprint?.ceremonyDaysCount || 0}d ceremonies`}
            icon={Users}
            colorClass="bg-purple-100 text-purple-600"
          />
          <SummaryCard
            title="Avg Per Person"
            value={`${calculations.avgPerPerson} hrs`}
            subValue="average contribution"
            icon={Shield}
            colorClass="bg-green-100 text-green-600"
          />
          <SummaryCard
            title="Non-Working"
            value={`${selectedSprint?.holidays?.length || 0} Days`}
            subValue="public holidays"
            icon={Palmtree}
            colorClass="bg-orange-100 text-orange-600"
          />
        </div>

        {/* Main Grid */}
        <div className="flex-1 overflow-auto bg-white border-t border-gray-200 relative">
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-80 z-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="min-w-full inline-block align-top">
              {/* Grid Header */}
              <div className="sticky top-0 z-20 bg-gray-100 border-b border-gray-200 flex shadow-sm items-stretch">
                <div className="w-[200px] p-4 flex-shrink-0 font-semibold text-gray-600 sticky left-0 bg-gray-100 z-30 border-r border-gray-200 flex items-center shadow-[4px_0_8px_-4px_rgba(0,0,0,0.1)]">
                  Team Member
                </div>
                <div className="flex flex-1">
                  {weekGroups.map(group => (
                    <div key={group.id} className="flex border-r border-gray-300" style={{ flexGrow: group.dates.length, flexBasis: 0 }}>
                      {group.dates.map(date => (
                        <div key={date} className="min-w-[60px] flex-1 text-center py-3 px-1 border-r border-gray-200 last:border-r-0 flex flex-col justify-center bg-gray-100">
                          <div className="text-xs font-semibold text-gray-700">{new Date(date).getDate()}</div>
                          <div className="text-[10px] text-gray-500 uppercase">{new Date(date).toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2)}</div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
                <div className="w-32 flex-shrink-0 p-4 font-semibold text-gray-600 border-l border-gray-200 text-right bg-gray-100 flex items-center justify-end sticky right-0 z-30 shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.1)]">
                  Totals
                </div>
              </div>

              {/* Grid Body */}
              <div>
                {teamMembers.map(member => (
                  <MemberRow
                    key={member.id}
                    member={member}
                    dates={sprintDates}
                    sprintId={selectedSprintId}
                    entries={entries}
                    hoursPerDay={selectedSprint?.hoursPerDay || 0}
                    capacityRatio={capacityRatio}
                    onUpdateCapacity={handleUpdateCapacity}
                    isLoading={isLoading}
                    readOnly={!canEditRow(member.id)}
                    holidays={selectedSprint?.holidays || []}
                    isDone={!!selectedSprint?.memberStatus?.[member.id]}
                    onToggleDone={() => handleToggleMemberDone(member.id)}
                  />
                ))}
                {teamMembers.length === 0 && (
                  <div className="p-8 text-center text-gray-500">
                    No team members found. Use settings to add members.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      {selectedTeam && (
        <TeamManager
          isOpen={isTeamModalOpen}
          onClose={() => setIsTeamModalOpen(false)}
          members={selectedTeam.members}
          onUpdateMembers={handleUpdateMembers}
          currentUser={currentUser}
        />
      )}

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />

      <CreateSprintModal
        isOpen={isCreateSprintModalOpen}
        onClose={() => setIsCreateSprintModalOpen(false)}
        onCreate={handleCreateSprint}
        previousSprintEndDate={lastSprintEndDate}
      />

      {selectedSprint && (
        <HolidaysModal
          isOpen={isHolidaysModalOpen}
          onClose={() => setIsHolidaysModalOpen(false)}
          startDate={selectedSprint.startDate}
          endDate={selectedSprint.endDate}
          holidays={selectedSprint.holidays || []}
          onUpdateHolidays={(h) => handleSprintUpdate('holidays', h)}
        />
      )}
    </div>
  );
};

export default App;