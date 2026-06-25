import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown, Check, X } from 'lucide-react';

interface Option {
    value: string | number;
    label: string;
}

interface SearchableSelectProps {
    options: Option[];
    value: string | number;
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
}

export default function SearchableSelect({
    options,
    value,
    onChange,
    placeholder = 'Pilih opsi...',
    disabled = false,
    className = ''
}: SearchableSelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);

    // Find the currently selected option to display its label
    const selectedOption = options.find(opt => String(opt.value) === String(value));

    // Reset search query when dropdown opens/closes
    useEffect(() => {
        if (isOpen) {
            setSearchQuery('');
        }
    }, [isOpen]);

    // Handle click outside to close dropdown
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Filter options based on search query
    const filteredOptions = options.filter(opt =>
        opt.label.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSelect = (val: string | number) => {
        onChange(String(val));
        setIsOpen(false);
    };

    return (
        <div ref={containerRef} className={`relative w-full ${className}`}>
            {/* Trigger Button */}
            <button
                type="button"
                onClick={() => !disabled && setIsOpen(!isOpen)}
                disabled={disabled}
                className={`w-full flex items-center justify-between rounded-xl border border-border px-4 py-2.5 text-sm bg-surface text-left focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all ${
                    disabled
                        ? 'bg-secondary/35 text-text-secondary cursor-not-allowed border-border'
                        : 'text-text-primary hover:border-primary/50'
                }`}
            >
                <span className={`block truncate ${!selectedOption ? 'text-text-secondary' : 'font-medium'}`}>
                    {selectedOption ? selectedOption.label : placeholder}
                </span>
                <ChevronDown className={`w-4 h-4 text-text-secondary transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute z-50 mt-1.5 w-full rounded-2xl border border-border bg-surface shadow-lg overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
                    {/* Search Input Box */}
                    <div className="flex items-center gap-2 border-b border-border px-3 py-2 bg-secondary/15">
                        <Search className="w-4 h-4 text-text-secondary shrink-0" />
                        <input
                            type="text"
                            placeholder="Cari..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-transparent border-none text-sm p-0 focus:ring-0 focus:outline-none text-text-primary placeholder:text-text-secondary font-poppins"
                            autoFocus
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                className="p-0.5 text-text-secondary hover:text-text-primary rounded-full hover:bg-secondary/30"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>

                    {/* Options List */}
                    <ul className="max-h-60 overflow-y-auto py-1 divide-y divide-secondary/10">
                        {filteredOptions.length === 0 ? (
                            <li className="px-4 py-3 text-xs text-center text-text-secondary font-poppins">
                                Data tidak ditemukan
                            </li>
                        ) : (
                            filteredOptions.map((opt) => {
                                const isSelected = String(opt.value) === String(value);
                                return (
                                    <li key={opt.value}>
                                        <button
                                            type="button"
                                            onClick={() => handleSelect(opt.value)}
                                            className={`w-full flex items-center justify-between px-4 py-2.5 text-sm text-left font-poppins transition-colors ${
                                                isSelected
                                                    ? 'bg-primary/10 text-primary font-semibold'
                                                    : 'text-text-primary hover:bg-secondary/10'
                                            }`}
                                        >
                                            <span className="truncate">{opt.label}</span>
                                            {isSelected && <Check className="w-4 h-4 text-primary shrink-0" />}
                                        </button>
                                    </li>
                                );
                            })
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
}
