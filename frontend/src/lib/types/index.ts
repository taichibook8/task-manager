// Task types
export enum TaskStatus {
    TODO = 'TODO',
    IN_PROGRESS = 'IN_PROGRESS',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED',
}

export enum Priority {
    LOW = 'LOW',
    MEDIUM = 'MEDIUM',
    HIGH = 'HIGH',
}

export interface User {
    id: string;
    email: string;
    name?: string;
    createdAt: string;
    updatedAt?: string;
}

export interface Category {
    id: string;
    userId: string;
    name: string;
    color: string;
    icon?: string;
    contextType?: string;
    parentId?: string;
    createdAt: string;
    updatedAt: string;
    _count?: { tasks: number; children?: number };
}

export interface Tag {
    id: string;
    userId: string;
    name: string;
    color: string;
    createdAt: string;
    updatedAt: string;
    _count?: { tasks: number };
}

export interface Subtask {
    id: string;
    taskId: string;
    title: string;
    completed: boolean;
    order: number;
    createdAt: string;
    updatedAt: string;
}

export interface Milestone {
    id: string;
    taskId: string;
    title: string;
    date: string;
    completed: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface Task {
    id: string;
    userId: string;
    title: string;
    description?: string;
    status: TaskStatus;
    priority: Priority;
    progress?: number;
    startDate?: string;
    dueDate?: string;
    endDate?: string;
    startTime?: string | null;  // "HH:mm"
    endTime?: string | null;    // "HH:mm"
    isRecurring: boolean;
    recurringRule?: string;
    reminderMinutes?: number;
    locationLabel?: string;
    latitude?: number;
    longitude?: number;
    notifyWhenNearby?: boolean;
    categoryId?: string;
    category?: Category;
    color?: string;
    tags?: { tag: Tag }[];
    subtasks?: Subtask[];
    milestones?: Milestone[];
    createdAt: string;
    updatedAt: string;
}

// API Response types
export interface ApiSuccessResponse<T = any> {
    success: true;
    data: T;
    message?: string;
}

export interface ApiErrorResponse {
    success: false;
    error: {
        code: string;
        message: string;
        details?: any;
    };
}

export type ApiResponse<T = any> = ApiSuccessResponse<T> | ApiErrorResponse;

// Auth types
export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    name?: string;
}

export interface AuthResponse {
    user: User;
    token: string;
}

export interface TaskTemplateItem {
    id: string;
    templateId: string;
    title: string;
    description?: string;
    priority: Priority;
    order: number;
}

export interface TaskTemplate {
    id: string;
    userId: string;
    name: string;
    items: TaskTemplateItem[];
    createdAt: string;
    updatedAt: string;
}
