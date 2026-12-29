export type Note = {
    id: string
    title: string
    content: string | null
    created_at: string
}

export type Priority = 'low' | 'medium'| 'high'

export type Task = {
    id: string
    title: string
    priority: Priority
    category: string | null
    due_date: string | null
    is_done: boolean
    completed_at: string | null
    created_at: string
}

export type Suggestion = {
    title: string
    priority: Priority
    category: string | null
}

