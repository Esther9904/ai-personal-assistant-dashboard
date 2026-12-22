import { useEffect, useState } from 'react'
import type { SyntheticEvent } from 'react'
import { supabase } from '../lib/supabase'
import type { Note } from '../types'

function Notes() {
    const [notes, setNotes] = useState<Note[]>([])
    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [errorMessage, setErrorMessage] = useState('')

    useEffect(() => {
        async function loadNotes() {
            const { data, error } = await supabase
                .from('notes')
                .select('id, title, content, created_at')
                .order('created_at', { ascending: false })

            if (error) {
                setErrorMessage(error.message)
            } else {
                setNotes(data)
            }
        }

        loadNotes()
    }, [])

    async function handleAdd(e: SyntheticEvent) {
        e.preventDefault()
        setErrorMessage('')

        const { data, error } = await supabase
            .from('notes')
            .insert({ title, content})
            .select('id, title, content, created_at')
            .single()

        if (error) {
            setErrorMessage(error.message)
            return
        }

        setNotes([data, ...notes])
        setTitle('')
        setContent('')
    }

    async function handleDelete(id: string) {
        const { error } = await supabase.from('notes').delete().eq('id', id)

        if (error) {
            setErrorMessage(error.message)
            return
        }

        setNotes(notes.filter((note) => note.id !== id))
    }

    return (
        <section>
            <h2>Notes</h2>

            <form onSubmit={handleAdd}>
                <input 
                    type="text"
                    placeholder="Note title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <textarea 
                    placeholder="Write your note..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                />
                <button type="submit">Add note</button>

            </form>

            {errorMessage && <p>{errorMessage}</p>}

            <ul>
                {notes.map((note) => (
                    <li key={note.id}>
                        <h3>{note.title}</h3>
                        <p>{note.content}</p>
                        <button onClick={() => handleDelete(note.id)}>Delete</button>
                    </li>
                ))}
            </ul>
        </section>
    )
}

export default Notes