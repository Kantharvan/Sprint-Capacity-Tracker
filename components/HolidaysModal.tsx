import React, { useState } from 'react';
import { X, Plus, Trash2, Calendar } from 'lucide-react';

interface HolidaysModalProps {
  isOpen: boolean;
  onClose: () => void;
  startDate: string;
  endDate: string;
  holidays: string[];
  onUpdateHolidays: (holidays: string[]) => void;
}

export const HolidaysModal: React.FC<HolidaysModalProps> = ({ 
  isOpen, 
  onClose, 
  startDate, 
  endDate, 
  holidays, 
  onUpdateHolidays 
}) => {
  const [newHoliday, setNewHoliday] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleAdd = () => {
    setError('');
    if (!newHoliday) {
      setError('Please select a date');
      return;
    }

    if (holidays.includes(newHoliday)) {
      setError('This date is already marked as a holiday');
      return;
    }

    const d = new Date(newHoliday);
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Simple string comparison for range check as ISO strings sort correctly
    if (newHoliday < startDate || newHoliday > endDate) {
      setError('Date must be within the sprint range');
      return;
    }

    // Check if weekend
    const day = d.getDay();
    if (day === 0 || day === 6) {
      setError('Weekends are already non-working days');
      return;
    }

    onUpdateHolidays([...holidays, newHoliday].sort());
    setNewHoliday('');
  };

  const handleDelete = (dateToDelete: string) => {
    onUpdateHolidays(holidays.filter(d => d !== dateToDelete));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md flex flex-col">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Calendar size={20} className="text-orange-500"/> 
              Manage Holidays
            </h2>
            <p className="text-xs text-gray-500 mt-1">Add non-working days (e.g., Public Holidays)</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <div className="flex gap-2 mb-4">
            <input 
              type="date" 
              value={newHoliday}
              onChange={(e) => setNewHoliday(e.target.value)}
              min={startDate}
              max={endDate}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <button 
              onClick={handleAdd}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center font-medium text-sm"
            >
              <Plus size={16} className="mr-1" /> Add
            </button>
          </div>
          
          {error && <p className="text-red-500 text-xs mb-4">{error}</p>}

          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {holidays.length === 0 ? (
              <div className="text-center py-8 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                No holidays added for this sprint.
              </div>
            ) : (
              holidays.map(date => (
                <div key={date} className="flex items-center justify-between p-3 bg-orange-50 border border-orange-100 rounded-lg group">
                  <div className="flex flex-col">
                     <span className="font-medium text-gray-800">
                        {new Date(date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                     </span>
                  </div>
                  <button 
                    onClick={() => handleDelete(date)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                    title="Remove Holiday"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
        
        <div className="p-4 bg-gray-50 border-t border-gray-100 rounded-b-xl text-xs text-gray-500 flex items-center justify-between">
            <span>Holidays are excluded from sprint capacity.</span>
            <button onClick={onClose} className="text-blue-600 font-medium hover:underline">Done</button>
        </div>
      </div>
    </div>
  );
};