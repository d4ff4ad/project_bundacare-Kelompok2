import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface DashboardCardProps {
    title: string;
    description?: string;
    icon?: React.ReactNode;
    children?: React.ReactNode;
    className?: string;
    onClick?: () => void;
}

export default function DashboardCard({
    title,
    description,
    icon,
    children,
    className,
    onClick
}: DashboardCardProps) {
    return (
        <motion.div
            whileHover={{ y: -4, scale: 1.01 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={onClick}
            className={cn(
                "group relative overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-sm hover:shadow-md transition-all duration-300",
                onClick ? "cursor-pointer" : "",
                className
            )}
        >
            {/* Soft decorative background glow */}
            <div className="absolute -right-12 -top-12 w-24 h-24 rounded-full bg-primary/5 group-hover:bg-primary/10 transition-all duration-500 blur-xl" />

            <div className="flex items-start justify-between">
                <div className="space-y-1">
                    <h3 className="font-poppins font-semibold text-lg text-text-primary group-hover:text-primary transition-colors">
                        {title}
                    </h3>
                    {description && (
                        <p className="text-sm text-text-secondary line-clamp-2 leading-relaxed">
                            {description}
                        </p>
                    )}
                </div>
                {icon && (
                    <div className="flex items-center justify-center p-3 rounded-xl bg-secondary text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">
                        {icon}
                    </div>
                )}
            </div>

            {children && <div className="mt-4">{children}</div>}
        </motion.div>
    );
}
