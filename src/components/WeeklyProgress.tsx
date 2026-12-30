import { useEffect, useState } from 'react'
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'

import { supabase } from '../lib/supabase'
import { toDateString } from '../lib/dates'

type TaskTimes = {
    is_done: boolean
    created_at: string
    completed_at: string
}

type WeeklyProgressProps = {
    refreshKey: number
}

function getLastSevenDays() {
    const days: { key: string; label: string}[] = []

    for (let i = 6; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        days.push({
            key: toDateString(date),
            label: date.toLocaleDateString('en-US', { weekday: 'short'}),
        })
    }

    return days
}

function WeeklyProgress({ refreshKey }: WeeklyProgressProps) {
    const [tasks, setTasks] = useState<TaskTimes[]>([])
    const [errorMessage, setErrorMessage] = useState('')

    useEffect(() => {
        async function loadTasks() {
            const { data, error } = await supabase
                .from('tasks')
                .select('is_done, created_at, completed_at')

            if (error) {
                setErrorMessage(error.message)
            } else {
                setTasks(data)
            }
        }
        loadTasks()
    }, [refreshKey])

    const days = getLastSevenDays()
    const firstDay = days[0].key

    const chartData = days.map((day) => ({
        day: day.label,
        completed: tasks.filter(
            (t) => 
                t.completed_at !== null &&
                toDateString(new Date(t.completed_at)) === day.key,
        ).length,
    }))

    const completedThisWeek = chartData.reduce((sum, d) => sum + d.completed, 0)
    const addedThisWeek = tasks.filter(
        (t) => toDateString(new Date(t.created_at)) >= firstDay,
    ).length
    const stillOpen = tasks.filter((t) => !t.is_done).length

    return (
        <section>
            <h2>Weekly progress</h2>

            {errorMessage && <p>{errorMessage}</p>}

            <p>
                Completed in the last 7 days: <strong>{completedThisWeek}</strong>
            </p>
            <p>
                Added in the last 7 days: <strong>{addedThisWeek}</strong>
            </p>
            <p>
                Still open: <strong>{stillOpen}</strong>
            </p>

            <div style={{ width: '100%', height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray= "3 3"/>
                        <XAxis dataKey="day" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="completed" name="Completed tasks" fill="#4f46e5"/>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </section>
    )
}

export default WeeklyProgress