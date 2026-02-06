import React from 'react';
import { TaskStatus, Priority } from '@/lib/types';

interface BadgeProps {
    children: React.ReactNode;
    variant?: 'status' | 'priority' | 'default';
    status?: TaskStatus;
    priority?: Priority;
    className?: string;
}

export function Badge({ children, variant = 'default', status, priority, className = '' }: BadgeProps) {
    const baseStyles = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium';

    let colorStyles = 'bg-apple-gray-100 text-apple-gray-800';

    if (variant === 'status' && status) {
        const statusColors = {
            TODO: 'bg-apple-gray-100 text-apple-gray-800',
            IN_PROGRESS: 'bg-apple-blue/10 text-apple-blue',
            COMPLETED: 'bg-apple-green/10 text-apple-green',
            CANCELLED: 'bg-apple-red/10 text-apple-red',
        };
        colorStyles = statusColors[status];
    }

    if (variant === 'priority' && priority) {
        const priorityColors = {
            LOW: 'bg-apple-gray-100 text-apple-gray-600',
            MEDIUM: 'bg-apple-orange/10 text-apple-orange',
            HIGH: 'bg-apple-red/10 text-apple-red',
        };
        colorStyles = priorityColors[priority];
    }

    return (
        <span className={`${baseStyles} ${colorStyles} ${className}`}>
            {children}
        </span>
    );
}
