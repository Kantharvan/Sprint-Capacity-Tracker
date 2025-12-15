import React, { useMemo } from 'react';
import { TeamMember, CapacityEntry, AvailabilityValue } from '../types';
import { getOrderedWeekGroups } from '../utils/dateUtils';
import { User, Lock, Palmtree } from 'lucide-react';

interface MemberRowProps {
  member: TeamMember;
  dates: string[];
  sprintId: string;
  entries: CapacityEntry[];
  hoursPerDay: number;
  capacityRatio: number; 
  onUpdateCapacity: (memberId: string, date: string, value: AvailabilityValue) => void;
  isLoading: boolean;
  readOnly: boolean;
  holidays: string[];
  isDone: boolean;
  onToggleDone: () => void;
}

export const MemberRow: React.FC<MemberRowProps> = ({ 
  member, 
  dates, 
  sprintId, 
  entries, 
  hoursPerDay,
  capacityRatio,
  onUpdateCapacity,
  isLoading,
  readOnly,
  holidays,
  isDone,
  onToggleDone
}) => {
  
  // Calculate totals for this row locally for display
  const stats = useMemo(() => {
    const rawDays = dates.reduce((acc, date) => {
      // If it's a holiday, it contributes 0 to raw capacity
      if (holidays.includes(date)) return acc;

      const entry = entries.find(e => e.date === date && e.memberId === member.id);
      return acc + (entry ? entry.availableCapacity : 1.0); 
    }, 0);

    const netDays = rawDays * capacityRatio;

    return {
      rawDays,
      netDays: Number(netDays.toFixed(2)),
      totalHours: Number((netDays * hoursPerDay).toFixed(1))
    };
  }, [dates, entries, member.id, hoursPerDay, capacityRatio, holidays]);

  const weekGroups = useMemo(() => getOrderedWeekGroups(dates), [dates]);

  const getCapacityValue = (date: string): AvailabilityValue => {
    const entry = entries.find(e => e.date === date && e.memberId === member.id);
    return entry ? entry.availableCapacity : 1.0; 
  };

  const getColor = (val: AvailabilityValue, isHoliday: boolean) => {
    if (isHoliday) return 'bg-orange-100 text-orange-600 border-orange-200 cursor-not-allowed opacity-80';
    
    // If readOnly, we desaturate the colors slightly or just keep them
    if (val === 1.0) return 'bg-green-100 text-green-800 border-green-200';
    if (val === 0.5) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  const cycleValue = (current: AvailabilityValue): AvailabilityValue => {
    if (current === 1.0) return 0.5;
    if (current === 0.5) return 0;
    return 1.0;
  };

  const handleCellClick = (date: string, isHoliday: boolean) => {
    if (isLoading || readOnly || isHoliday) return;
    const current = getCapacityValue(date);
    const next = cycleValue(current);
    onUpdateCapacity(member.id, date, next);
  };

  return (
    <div className={`flex items-stretch border-b border-gray-100 transition-colors ${readOnly ? 'bg-gray-50/50' : 'hover:bg-gray-50'}`}>
      {/* Name Column */}
      <div className="w-[200px] flex-shrink-0 p-3 flex items-center gap-2 border-r border-gray-100 bg-white sticky left-0 z-10 shadow-[4px_0_8px_-4px_rgba(0,0,0,0.1)]">
        
        {/* Checkbox for Done status */}
        <input 
            type="checkbox"
            checked={isDone}
            onChange={onToggleDone}
            disabled={readOnly}
            title={readOnly ? 'Only Admin or the user can change status' : 'Mark as Done'}
            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 cursor-pointer disabled:cursor-not-allowed border-gray-300"
        />

        <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${readOnly ? 'bg-gray-100 text-gray-400' : 'bg-blue-100 text-blue-600'}`}>
           {readOnly ? <Lock size={14} /> : <User size={16} />}
        </div>
        <div className="min-w-0 overflow-hidden">
          <p className={`text-sm font-semibold truncate ${readOnly ? 'text-gray-500' : 'text-gray-900'} ${isDone ? 'text-green-600' : ''}`}>{member.name}</p>
          <p className="text-xs text-gray-500 truncate">{member.role}</p>
        </div>
      </div>

      {/* Date Columns - Using Flexbox groups to match Header exactly */}
      <div className={`flex flex-1 ${isDone ? 'opacity-70 grayscale-[30%]' : ''}`}>
         {weekGroups.map(group => (
            <div key={group.id} className="flex border-r border-gray-300" style={{ flexGrow: group.dates.length, flexBasis: 0 }}>
                {group.dates.map(date => {
                    const isHoliday = holidays.includes(date);
                    const val = getCapacityValue(date);
                    return (
                        <div key={date} className="min-w-[60px] flex-1 p-1 border-r border-gray-100 last:border-r-0 flex justify-center items-center relative group">
                            <button
                                onClick={() => handleCellClick(date, isHoliday)}
                                disabled={readOnly || isHoliday}
                                className={`w-full h-full rounded text-xs font-bold transition-all border flex items-center justify-center ${getColor(val, isHoliday)} ${!readOnly && !isHoliday ? 'hover:scale-105 shadow-sm' : ''}`}
                                title={isHoliday ? 'Public Holiday' : (readOnly ? 'Read Only' : `${member.name} - ${date}`)}
                            >
                                {isHoliday ? <Palmtree size={14} /> : (val === 0 ? 'OFF' : val)}
                            </button>
                        </div>
                    );
                })}
            </div>
         ))}
      </div>

      {/* Row Totals */}
      <div className={`w-32 flex-shrink-0 p-4 border-l border-gray-200 bg-gray-50 flex flex-col justify-center items-end sticky right-0 z-10 shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.1)] ${isDone ? 'bg-green-50' : ''}`}>
        <span className={`text-lg font-bold ${isDone ? 'text-green-700' : 'text-gray-800'}`}>{stats.totalHours} h</span>
        <span className="text-xs text-gray-500">{stats.netDays} days</span>
      </div>
    </div>
  );
};