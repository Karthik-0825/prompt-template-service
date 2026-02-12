
import React, { useState, useEffect } from 'react';

interface JsonEditorProps {
    value: string;
    onChange: (value: string) => void;
    rows?: number;
    className?: string;
}

const JsonEditor: React.FC<JsonEditorProps> = ({ value, onChange, rows = 10, className = '' }) => {
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        try {
            if (value.trim()) {
                JSON.parse(value);
            }
            setError(null);
        } catch (e: any) {
            setError(e.message);
        }
    }, [value]);

    return (
        <div className={`relative ${className}`}>
            <textarea
                value={value}
                onChange={(e) => onChange(e.target.value)}
                rows={rows}
                className={`w-full px-3 py-2 border rounded-lg font-mono text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all ${error ? 'border-red-300 bg-red-50/10' : 'border-surface-200 bg-white'
                    }`}
                spellCheck={false}
            />
            {error && (
                <div className="mt-1 text-xs text-red-600 flex items-center gap-1">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    {error}
                </div>
            )}
            {!error && value.trim() && (
                <div className="absolute top-2 right-2 text-[10px] font-bold text-green-600 bg-green-50 px-1.5 py-0.5 rounded border border-green-200 pointer-events-none">
                    VALID JSON
                </div>
            )}
        </div>
    );
};

export default JsonEditor;
