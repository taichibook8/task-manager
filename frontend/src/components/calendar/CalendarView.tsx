'use client';

import React from 'react';
import { useCalendarStore } from '@/lib/stores/calendarStore';
import { MonthCalendar } from './MonthCalendar';
import { WeekCalendar } from './WeekCalendar';
import { DayCalendar } from './DayCalendar';

interface CalendarViewProps {
    onTaskClick?: (taskId: string) => void;
}

export function CalendarView({ onTaskClick }: CalendarViewProps) {
    const { viewMode } = useCalendarStore();

    if (viewMode === 'week') {
        return <WeekCalendar onTaskClick={onTaskClick} />;
    }
    if (viewMode === 'day') {
        return <DayCalendar onTaskClick={onTaskClick} />;
    }
    return <MonthCalendar onTaskClick={onTaskClick} />;
}
