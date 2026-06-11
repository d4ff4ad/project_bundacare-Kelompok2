import React from 'react';
import { cn } from '@/lib/utils';

interface LoadingSkeletonProps {
    className?: string;
    count?: number;
}

export default function LoadingSkeleton({ className, count = 1 }: LoadingSkeletonProps) {
    return (
        <div className="space-y-3 w-full">
            {Array.from({ length: count }).map((_, i) => (
                <div
                    key={i}
                    className={cn(
                        "animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800",
                        className || "h-12 w-full"
                    )}
                />
            ))}
        </div>
    );
}
