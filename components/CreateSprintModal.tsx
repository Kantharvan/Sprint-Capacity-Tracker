import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Sprint } from '../types';

interface CreateSprintModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (data: Omit<Sprint, 'id' | 'teamId'>) => void;
  previousSprintEndDate?: string;
}

export const CreateSprintModal: React.FC<CreateSprintModalProps> = ({ isOpen, onClose, onCreate, previousSprintEndDate }) => {
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [hoursPerDay, setHoursPerDay] = useState(6);
  const [ceremonyDays, setCeremonyDays] = useState(2);

  useEffect(() => {
    if (isOpen) {
      // Defaults
      let start = new Date();
      if (previousSprintEndDate) {
        start = new Date(previousSprintEndDate);
        start.setDate(start.getDate() + 1);
      }
      const end = new Date(start);
      end.setDate(end.getDate() + 13); // 2 weeks

      setTitle('');
      setStartDate(start.toISOString().split('T')[0]);
      setEndDate(end.toISOString().split('T')[0]);
      setHoursPerDay(6);
      setCeremonyDays(2);
    }
  }, [isOpen, previousSprintEndDate]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    
    onCreate({
      title,
      startDate,
      endDate,
      hoursPerDay,
      ceremonyDaysCount: ceremonyDays,
      holidays: []
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md animate-in fade-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-900">Create New Sprint</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sprint Name <span className="text-red-500">*</span></label>
            <input 
              autoFocus
              type="text" 
              required
              placeholder="e.g. Sprint 24"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input 
                type="date" 
                required
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input 
                type="date" 
                required
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hours / Day</label>
              <input 
                type="number" 
                required
                min="0"
                step="0.5"
                value={hoursPerDay}
                onChange={e => setHoursPerDay(parseFloat(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ceremony Days</label>
              <input 
                type="number" 
                required
                min="0"
                step="0.5"
                value={ceremonyDays}
                onChange={e => setCeremonyDays(parseFloat(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg text-sm font-medium shadow-sm">Create Sprint</button>
          </div>
        </form>
      </div>
    </div>
  );
};