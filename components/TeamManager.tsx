import React, { useState } from 'react';
import { X, Plus, Trash2, Edit2, Save, User, Shield, ShieldCheck } from 'lucide-react';
import { TeamMember, CurrentUser } from '../types';

interface TeamManagerProps {
  isOpen: boolean;
  onClose: () => void;
  members: TeamMember[];
  onUpdateMembers: (updatedMembers: TeamMember[]) => void;
  currentUser: CurrentUser;
}

export const TeamManager: React.FC<TeamManagerProps> = ({ isOpen, onClose, members, onUpdateMembers, currentUser }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editAccessLevel, setEditAccessLevel] = useState<'admin' | 'member'>('member');
  
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newAccessLevel, setNewAccessLevel] = useState<'admin' | 'member'>('member');
  const [isAdding, setIsAdding] = useState(false);

  if (!isOpen) return null;

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to remove this team member?')) {
      onUpdateMembers(members.filter(m => m.id !== id));
    }
  };

  const startEdit = (member: TeamMember) => {
    setEditingId(member.id);
    setEditName(member.name);
    setEditRole(member.role);
    setEditAccessLevel(member.accessLevel || 'member');
    setIsAdding(false);
  };

  const saveEdit = () => {
    if (!editingId) return;
    const updated = members.map(m => 
      m.id === editingId ? { ...m, name: editName, role: editRole, accessLevel: editAccessLevel } : m
    );
    onUpdateMembers(updated);
    setEditingId(null);
  };

  const handleAdd = () => {
    if (!newName.trim()) return;
    const newMember: TeamMember = {
      id: Date.now().toString(), // Simple ID generation
      name: newName,
      role: newRole || 'Member',
      accessLevel: newAccessLevel
    };
    onUpdateMembers([...members, newMember]);
    setNewName('');
    setNewRole('');
    setNewAccessLevel('member');
    setIsAdding(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[80vh] flex flex-col">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Manage Team</h2>
            <p className="text-xs text-gray-500 mt-1">Assign roles and admin privileges</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-3">
            {members.map(member => (
              <div key={member.id} className={`flex items-center justify-between p-3 rounded-lg border group transition-colors ${member.accessLevel === 'admin' ? 'bg-blue-50 border-blue-100' : 'bg-gray-50 border-gray-100'}`}>
                {editingId === member.id ? (
                  <div className="flex-1 grid grid-cols-[1fr_1fr_auto_auto] gap-3 items-center">
                    <input 
                      className="border border-gray-300 rounded px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      placeholder="Name"
                      autoFocus
                    />
                    <input 
                      className="border border-gray-300 rounded px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      value={editRole}
                      onChange={e => setEditRole(e.target.value)}
                      placeholder="Job Title"
                    />
                    
                    <div className="flex items-center space-x-2 bg-white px-2 py-1.5 rounded border border-gray-300">
                        <label className="text-xs text-gray-500 font-medium">Is Admin?</label>
                        <input 
                            type="checkbox" 
                            checked={editAccessLevel === 'admin'} 
                            onChange={(e) => setEditAccessLevel(e.target.checked ? 'admin' : 'member')}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                    </div>

                    <div className="flex items-center space-x-1">
                        <button onClick={saveEdit} className="p-2 text-green-600 hover:bg-green-100 rounded">
                        <Save size={18} />
                        </button>
                        <button onClick={() => setEditingId(null)} className="p-2 text-gray-500 hover:bg-gray-200 rounded">
                        <X size={18} />
                        </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${member.accessLevel === 'admin' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                        {member.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                            <h3 className="font-medium text-gray-900">{member.name}</h3>
                            {member.accessLevel === 'admin' && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-100 text-blue-800">
                                    <ShieldCheck size={10} className="mr-1" /> Admin
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-gray-500">{member.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => startEdit(member)} className="p-2 text-blue-600 hover:bg-blue-100 rounded" title="Edit Member">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(member.id)} className="p-2 text-red-600 hover:bg-red-100 rounded" title="Remove Member">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          {isAdding ? (
            <div className="mt-4 p-4 border border-blue-200 bg-blue-50 rounded-lg flex flex-col space-y-3 animate-in fade-in slide-in-from-top-2">
              <h3 className="text-sm font-semibold text-blue-800">Add New Team Member</h3>
              <div className="grid grid-cols-[1fr_1fr_auto] gap-3">
                 <input 
                    className="border border-blue-200 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    placeholder="Name"
                    autoFocus
                  />
                  <input 
                    className="border border-blue-200 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newRole}
                    onChange={e => setNewRole(e.target.value)}
                    placeholder="Role (e.g. Developer)"
                  />
                   <div className="flex items-center space-x-2 bg-white px-3 py-2 rounded border border-blue-200">
                        <label className="text-xs text-gray-600 font-medium">Is Admin?</label>
                        <input 
                            type="checkbox" 
                            checked={newAccessLevel === 'admin'} 
                            onChange={(e) => setNewAccessLevel(e.target.checked ? 'admin' : 'member')}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                    </div>
              </div>
              <div className="flex justify-end space-x-2">
                 <button onClick={() => setIsAdding(false)} className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-200 rounded">Cancel</button>
                 <button onClick={handleAdd} className="px-3 py-1.5 text-sm bg-blue-600 text-white hover:bg-blue-700 rounded shadow-sm">Add Member</button>
              </div>
            </div>
          ) : (
             <button 
                onClick={() => setIsAdding(true)}
                className="mt-6 w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-500 hover:text-blue-600 transition-colors flex items-center justify-center font-medium"
             >
                <Plus size={20} className="mr-2" /> Add Team Member
             </button>
          )}

        </div>
      </div>
    </div>
  );
};