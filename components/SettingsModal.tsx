import React from 'react';
import { X, Database } from 'lucide-react';
import { BackupRestorePanel } from './BackupRestorePanel';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                            <Database size={20} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">System Settings</h2>
                            <p className="text-xs text-gray-500 mt-1">Admin Configuration & Data Safety</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
                    <div className="space-y-6">
                        <BackupRestorePanel />

                        {/* Future settings can go here */}
                    </div>
                </div>
            </div>
        </div>
    );
};
