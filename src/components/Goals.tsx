import { useEffect, useState } from 'react'
import type { SyntheticEvent } from 'react'
import { supabase } from '../lib/supabase'
import type { Goal } from '../types'

const GOAL_COLUMNS = 'id, title, description, target_date, created_at'

function Goals() {
    const [goals, setGoals] = useState<Goal[]>([])
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [targetDate, setTargetDate] = useState('')
    const [errorMessage, setErrorMessage] = useState('')

    useEffect(() => {
        async function loadGoals() {
            const { data, error } = await supabase
                .from('goals')
                .select(GOAL_COLUMNS)
                .order('created_at', { ascending: false })

            if (error) {
                setErrorMessage(error.message)
            } else {
                setGoals(data)
            }
        }

        loadGoals()
    }, [])

    async function handleAdd(e: SyntheticEvent) {
        e.preventDefault()
        setErrorMessage('')

        const { data, error } = await supabase
            .from('goals')
            .insert({
                title,
                description: description.trim() || null,
                target_date: targetDate || null,
            })
            .select(GOAL_COLUMNS)
            .single()

        if (error) {
            setErrorMessage(error.message)
            return
        }

        setGoals([data, ...goals])
        setTitle('')
        setDescription('')
        setTargetDate('')
    }

    async function handleDelete(id: string) {
        const { error } = await supabase.from('goals').delete().eq('id', id)

        if (error) {
            setErrorMessage(error.message)
            return
        }

        setGoals(goals.filter((goal) => goal.id !== id))
    }

    return(
        <section>
            <h2>Goals</h2>
            <form onSubmit={handleAdd}>
                <input 
                    type="text"
                    placeholder="Goal title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <textarea 
                    placeholder="Why does this goal matter? (optional)"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />

                <label>
                    Target date{' '}
                    <input 
                        type="date"
                        value={targetDate}
                        onChange={(e) => setTargetDate(e.target.value)}
                    />
                </label>
                <button type="submit">Add Goal</button>
            </form>

            {errorMessage && <p>{errorMessage}</p>}

            {goals.length === 0 && <p>No goals yet.</p>}

            <ul>
                {goals.map((goal) => (
                    <li key={goal.id}>
                        <h3>{goal.title}</h3>
                        {goal.description && <p>{goal.description}</p>}
                        {goal.target_date && <small>Target: {goal.target_date}</small>}
                        <button onClick={() => handleDelete(goal.id)}>Delete</button>
                    </li>
                ))}
            </ul>
        </section>
    )
}

export default Goals