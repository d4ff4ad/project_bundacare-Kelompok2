import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface TablePaginationProps {
    currentPage: number;
    totalPages: number;
    perPage: number;
    perPageOptions?: number[];
    onPageChange: (page: number) => void;
    onPerPageChange: (perPage: number) => void;
    totalItems: number;
}

export default function TablePagination({
    currentPage,
    totalPages,
    perPage,
    perPageOptions = [5, 10, 15],
    onPageChange,
    onPerPageChange,
    totalItems
}: TablePaginationProps) {
    if (totalItems === 0) return null;

    const startItem = (currentPage - 1) * perPage + 1;
    const endItem = Math.min(currentPage * perPage, totalItems);

    const getPageNumbers = () => {
        const pages = [];
        for (let i = 1; i <= totalPages; i++) {
            pages.push(i);
        }
        return pages;
    };

    return (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-4 px-6 border-t border-border bg-secondary/10">
            <div className="text-xs text-text-secondary font-poppins">
                Menampilkan <span className="font-semibold text-text-primary">{startItem}-{endItem}</span> dari <span className="font-semibold text-text-primary">{totalItems}</span> data
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:gap-6 justify-end">
                {/* Per Page Selector */}
                <div className="flex items-center gap-2 text-xs text-text-secondary font-poppins">
                    <span>Baris per halaman:</span>
                    <select
                        value={perPage}
                        onChange={(e) => onPerPageChange(Number(e.target.value))}
                        className="rounded-lg border border-border bg-surface px-2 py-1 text-xs text-text-primary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer font-medium"
                    >
                        {perPageOptions.map((opt) => (
                            <option key={opt} value={opt}>
                                {opt}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Page Navigation */}
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => onPageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="p-1.5 rounded-lg border border-border text-text-secondary hover:text-primary hover:bg-secondary disabled:opacity-40 disabled:hover:text-text-secondary disabled:hover:bg-transparent transition-all cursor-pointer disabled:cursor-not-allowed"
                        title="Halaman Sebelumnya"
                        type="button"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>

                    {getPageNumbers().map((page) => (
                        <button
                            key={page}
                            onClick={() => onPageChange(page)}
                            type="button"
                            className={`px-3 py-1.5 rounded-lg text-xs font-poppins font-semibold transition-all cursor-pointer ${
                                currentPage === page
                                    ? 'bg-primary text-white shadow-sm'
                                    : 'border border-border text-text-secondary hover:text-primary hover:bg-secondary bg-surface'
                            }`}
                        >
                            {page}
                        </button>
                    ))}

                    <button
                        onClick={() => onPageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="p-1.5 rounded-lg border border-border text-text-secondary hover:text-primary hover:bg-secondary disabled:opacity-40 disabled:hover:text-text-secondary disabled:hover:bg-transparent transition-all cursor-pointer disabled:cursor-not-allowed"
                        title="Halaman Berikutnya"
                        type="button"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
