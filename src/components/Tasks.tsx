import { useEffect, useState } from 'react'
import type { SyntheticEvent } from 'react'
import { supabase } from '../lib/supabase'
import type { Priority, Task } from '../types'

const TASK_COLUMNS = 'id, title, priority, category, due_date, is_done, completed_at, created_at'

type DueFilter = 'all' | 'overdue' | 'today' | 'week' | 'none'

function toDateString(date: Date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

type TasksProps = {
    refreshKey: number
}

function Tasks({ refreshKey }: TasksProps) {
    const [tasks, setTasks] = useState<Task[]>([])
    const [title, setTitle] = useState('')
    const [priority, setPriority] = useState<Priority>('medium')
    const [category, setCategory] = useState('')
    const [dueDate, setDueDate] = useState('')
    const [errorMessage, setErrorMessage] = useState('')
    const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all')
    const [categoryFilter, setCategoryFilter] = useState('all')
    const [dueFilter, setDueFilter] = useState<DueFilter>('all')

    useEffect(() => {
        async function loadTasks() {
            const { data, error } = await supabase
                .from('tasks')
                .select(TASK_COLUMNS)
                .order('created_at', { ascending: false})

            if (error) {
                setErrorMessage(error.message)
            } else {
                setTasks(data)
            }
        }

        loadTasks()

    }, [refreshKey])

    async function handleAdd(e: SyntheticEvent) {
        e.preventDefault()
        setErrorMessage('')

        const { data, error } = await supabase
            .from('tasks')
            .insert({
                title,
                priority,
                category: category.trim() || null,
                due_date: dueDate || null,
            })
            .select(TASK_COLUMNS)
            .single()

        if (error) {
            setErrorMessage(error.message)
            return
        }

        setTasks([data, ...tasks])
        setTitle('')
        setPriority('medium')
        setCategory('')
        setDueDate('')
    }

    async function handleToggle(task: Task) {
        const nowDone = !task.is_done

        const { data, error } = await supabase
            .from('tasks')
            .update({
                is_done: nowDone,
                completed_at: nowDone ? new Date().toISOString() : null,
            })
            .eq('id', task.id)
            .select(TASK_COLUMNS)
            .single()

        if (error) {
            setErrorMessage(error.message)
            return
        }

        setTasks(tasks.map((t) => (t.id === task.id ? data : t )))
    }

    async function handleDelete(id: string) {
        const { error } = await supabase.from('tasks').delete().eq('id', id)

        if (error) {
            setErrorMessage(error.message)
            return
        }

        setTasks(tasks.filter((t) => t.id !== id))
    }

    const categories = [
        ...new Set(
            tasks.map((t) => t.category).filter((c): c is string => c !== null)
        ),
    ]

    const today = toDateString(new Date())
    const nextWeek = toDateString(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000))

    const visibleTasks = tasks.filter((task) => {
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false
        if (categoryFilter !== 'all' && task.category !== categoryFilter) return false

        if (dueFilter === 'overdue') {
            return task.due_date !== null && task.due_date < today && !task.is_done
        }

        if (dueFilter === 'today') return task.due_date === today
        if (dueFilter === 'week') {
            return task.due_date !== null && task.due_date >= today && task.due_date <= nextWeek
        }
        if (dueFilter === 'none') return task.due_date === null

        return true
    })

    return (
        <section>
            <h2>Tasks</h2>

            <form onSubmit={handleAdd}>
                <input 
                    type="text"
                    placeholder="Task title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>

                <input 
                    type="text"
                    placeholder="Category (e.g. Work)"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                />

                <input 
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                />

                <button type="submit">Add task</button>
            </form>

            {errorMessage && <p>{errorMessage}</p>}

            <div>
                <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value as Priority | 'all')}
                >
                    <option value="all">All priorities</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>

                <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                >
                    <option value="all">All categories</option>
                    {categories.map((c) => (
                        <option key={c} value={c}>
                            {c}
                        </option>
                    ))}
                </select>

                <select
                    value={dueFilter}
                    onChange={(e) => setDueFilter(e.target.value as DueFilter)}
                >
                    <option value="all">Any due date</option>
                    <option value="overdue">Overdue</option>
                    <option value="today">Due today</option>
                    <option value="week">Next 7 days</option>
                    <option value="none">No due date</option>
                </select>

                <button
                    type="button"
                    onClick={() => {
                        setPriorityFilter('all')
                        setCategoryFilter('all')
                        setDueFilter('all')
                    }}
                >
                    Clear filters
                </button>
            </div>

            {visibleTasks.length === 0 && (
                <p>{tasks.length === 0 ? 'No tasks yet.' : 'No tasks match these filters.'}</p>
            )}

            <ul>
                {visibleTasks.map((task) => (
                    <li key={task.id}>
                        <input 
                            type="checkbox"
                            checked={task.is_done}
                            onChange={() => handleToggle(task)}
                        />
                        <span
                            style={{ textDecoration: task.is_done ? 'line-through' : 'none'}}
                        >
                            {task.title}
                        </span>
                        <small>
                            {''}
                            Priority: {task.priority}
                            {task.category && ` . Category: ${task.category}`}
                            {task.due_date && ` . Due: ${task.due_date}`}
                        </small>
                        <button onClick={() => handleDelete(task.id)}>Delete</button>
                    </li>
                ))}
            </ul>
        </section>
    )
}

export default Tasks

