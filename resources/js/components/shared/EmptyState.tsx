import React from 'react';
import { ClipboardX } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
    title: string;
    description?: string;
    icon?: React.ReactNode;
    action?: React.ReactNode;
    className?: string;
}

export default function EmptyState({
    title,
    description,
    icon,
    action,
    className
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                "flex flex-col items-center justify-center text-center p-8 rounded-2xl border border-dashed border-border bg-surface/50",
                className
            )}
        >
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-secondary text-primary mb-4">
                {icon || <ClipboardX className="w-6 h-6" />}
            </div>
            <h3 className="font-poppins font-semibold text-text-primary text-base mb-1">
                {title}
            </h3>
            {description && (
                <p className="text-sm text-text-secondary max-w-sm mb-4 leading-relaxed">
                    {description}
                </p>
            )}
            {action && <div>{action}</div>}
        </div>
    );
}
