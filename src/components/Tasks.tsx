import { useEffect, useState } from 'react'
import type { SyntheticEvent } from 'react'
import { supabase } from '../lib/supabase'
import type { Priority, Task } from '../types'

const TASK_COLUMNS = 'id, title, priority, category, due_date, is_done, completed_at, created_at'

function Tasks() {
    const [tasks, setTasks] = useState<Task[]>([])
    const [title, setTitle] = useState('')
    const [priority, setPriority] = useState<Priority>('medium')
    const [category, setCategory] = useState('')
    const [dueDate, setDueDate] = useState('')
    const [errorMessage, setErrorMessage] = useState('')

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

    }, [])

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

            <ul>
                {tasks.map((task) => (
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

