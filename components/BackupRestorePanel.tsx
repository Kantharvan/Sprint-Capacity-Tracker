import React, { useState } from 'react';
import { Download, Upload, CheckCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import { DataBackupService, FullBackup } from '../services/DataBackupService';

export const BackupRestorePanel: React.FC = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const handleBackup = async () => {
        setIsLoading(true);
        setMessage(null);
        try {
            const data = await DataBackupService.exportAllData();

            // Create download link
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `sprint-capacity-backup-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            setMessage({
                type: 'success',
                text: `Backup complete! (${data.data.teams.length} teams, ${data.data.sprints.length} sprints, ${data.data.capacityEntries.length} entries)`
            });
        } catch (error) {
            console.error(error);
            setMessage({ type: 'error', text: 'Failed to create backup. check console.' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleRestore = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!window.confirm("⚠️ WARNING: This will OVERWRITE existing data with the backup.\n\nAre you sure you want to proceed?")) {
            return;
        }

        setIsLoading(true);
        setMessage(null);

        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const json = e.target?.result as string;
                const backup: FullBackup = JSON.parse(json);

                // MOCK MODE CHECK
                if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
                    // Dynamic import to avoid circular dependencies if possible, or just strict usage
                    const { MockDataService } = await import('../services/MockDataService');
                    await MockDataService.restoreFromBackup(backup);
                } else {
                    await DataBackupService.importData(backup);
                }

                setMessage({ type: 'success', text: 'Restore complete! Please refresh the page.' });

                // Optional: Reload page after delay
                setTimeout(() => window.location.reload(), 2000);
            } catch (error) {
                console.error(error);
                setMessage({ type: 'error', text: 'Failed to restore data. Invalid file format?' });
            } finally {
                setIsLoading(false);
            }
        };
        reader.readAsText(file);
    };

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                <Download className="w-5 h-5 mr-2 text-blue-600" />
                Data Backup & Safety
            </h3>

            <p className="text-sm text-gray-600 mb-6">
                Download a complete copy of your database locally. Use this before making major changes.
            </p>

            {message && (
                <div className={`mb-4 p-3 rounded-lg text-sm flex items-center ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {message.type === 'success' ? <CheckCircle size={16} className="mr-2" /> : <AlertTriangle size={16} className="mr-2" />}
                    {message.text}
                </div>
            )}

            <div className="flex gap-4">
                <button
                    onClick={handleBackup}
                    disabled={isLoading}
                    className="flex items-center justify-center px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoading ? 'Processing...' : 'Download Full Backup'}
                </button>

                <div className="relative">
                    <input
                        type="file"
                        accept=".json"
                        onChange={handleRestore}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                        disabled={isLoading}
                    />
                    <button
                        disabled={isLoading}
                        className="flex items-center justify-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium transition-colors disabled:opacity-50"
                    >
                        <Upload className="w-4 h-4 mr-2" />
                        Restore Backup
                    </button>
                </div>
            </div>

            <div className="mt-4 text-xs text-gray-400">
                * Saves distinct JSON file containing all Teams, Sprints, and Capacity entries.
            </div>
        </div>
    );
};
