import { create } from 'zustand';
import { addMonths, subMonths, addWeeks, subWeeks, addDays, subDays } from 'date-fns';

export type CalendarViewMode = 'month' | 'week' | 'day';

interface CalendarState {
    currentDate: Date;
    selectedDate: Date | null;
    viewMode: CalendarViewMode;

    // Actions
    nextMonth: () => void;
    prevMonth: () => void;
    nextWeek: () => void;
    prevWeek: () => void;
    nextDay: () => void;
    prevDay: () => void;
    goToToday: () => void;
    selectDate: (date: Date) => void;
    selectDateAndSwitchToDayView: (date: Date) => void;
    clearSelectedDate: () => void;
    setCurrentDate: (date: Date) => void;
    setViewMode: (mode: CalendarViewMode) => void;
}

export const useCalendarStore = create<CalendarState>((set) => ({
    currentDate: new Date(),
    selectedDate: null,
    viewMode: 'month',

    nextMonth: () => set((state) => ({
        currentDate: addMonths(state.currentDate, 1),
    })),

    prevMonth: () => set((state) => ({
        currentDate: subMonths(state.currentDate, 1),
    })),

    nextWeek: () => set((state) => ({
        currentDate: addWeeks(state.currentDate, 1),
    })),

    prevWeek: () => set((state) => ({
        currentDate: subWeeks(state.currentDate, 1),
    })),

    nextDay: () => set((state) => ({
        currentDate: addDays(state.currentDate, 1),
    })),

    prevDay: () => set((state) => ({
        currentDate: subDays(state.currentDate, 1),
    })),

    goToToday: () => set({
        currentDate: new Date(),
        selectedDate: new Date(),
    }),

    selectDate: (date: Date) => set({
        selectedDate: date,
    }),

    selectDateAndSwitchToDayView: (date: Date) => set({
        viewMode: 'day',
        currentDate: date,
        selectedDate: null,
    }),

    clearSelectedDate: () => set({
        selectedDate: null,
    }),

    setCurrentDate: (date: Date) => set({
        currentDate: date,
    }),

    setViewMode: (mode: CalendarViewMode) => set({
        viewMode: mode,
    }),
}));
