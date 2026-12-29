import { useEffect, useState } from 'react'
import type { SyntheticEvent } from 'react'
import { supabase } from '../lib/supabase'
import type { Note, Suggestion } from '../types'

type NotesProps = {
    onTasksAdded: () => void
}
function Notes({ onTasksAdded } : NotesProps ) {
    const [notes, setNotes] = useState<Note[]>([])
    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [errorMessage, setErrorMessage] = useState('')
    const [suggestions, setSuggestions] = useState<Record<string, Suggestion[]>>({})
    const [loadingNoteId, setLoadingNoteId] = useState<string | null>(null)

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

    async function handleSuggest(note: Note) {
        if(!note.content?.trim()) {
            setErrorMessage("Add some text to this note before asking for suggestions")
            return
        }

        setErrorMessage('')
        setLoadingNoteId(note.id)

        const { data, error } = await supabase.functions.invoke('suggest-actions', {
            body: { title: note.title, content: note.content },
        })

        setLoadingNoteId(null)

        if (error || !data?.actions) {
            setErrorMessage('Could not get suggestions. Please try again')
            return
        }

        setSuggestions({ ...suggestions, [note.id]: data.actions })
    }

    async function handleAddAsTasks(note: Note) {
        const items = suggestions[note.id]
        if (!items || items.length === 0) return

        const { error } = await supabase.from('tasks').insert(
            items.map((s) => ({
                title: s.title,
                priority: s.priority,
                category: s.category,
                note_id: note.id,
            })),
        )

        if (error) {
            setErrorMessage(error.message)
            return
        }

        setSuggestions({ ...suggestions, [note.id]: [] })
        onTasksAdded()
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
                        <button
                            onClick={() => handleSuggest(note)}
                            disabled={loadingNoteId === note.id}
                        >
                            {loadingNoteId === note.id ? 'Thinking...' : 'Suggest next actions'}
                        </button>

                        {(suggestions[note.id]?.length ?? 0) > 0 && (
                            <div>
                                <h4>Suggested next actions</h4>
                                <ul>
                                    {suggestions[note.id].map((s, index) => (
                                        <li key={index}>
                                            {s.title}{''}
                                            <small>
                                                ({s.priority}
                                                {s.category && `, ${s.category}`})
                                            </small>
                                        </li>
                                    ))}
                                </ul>
                                <button onClick={() => handleAddAsTasks(note)}>Add all as tasks</button>
                            </div>
                        )}
                    </li>
                ))}
            </ul>
        </section>
    )
}

export default Notes