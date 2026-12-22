import { useState } from 'react'
import type { SyntheticEvent } from 'react'
import { supabase } from '../lib/supabase'

function AuthForm() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [isSignUp, setIsSignUp] = useState(false)
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleSubmit(e: SyntheticEvent) {
        e.preventDefault()
        setLoading(true)
        setMessage('')

        const { error }  = isSignUp
            ? await supabase.auth.signUp({ email, password })
            : await supabase.auth.signInWithPassword({ email, password })

        if (error) {
            setMessage(error.message)
        } else if (isSignUp) {
            setMessage('Account created. If email confirmation is on, check your inbox.')
        }

        setLoading(false)
    }

    return(
        <form onSubmit={handleSubmit}>
            <h2>{isSignUp ? 'Create an account' : 'Sign in'}</h2>

            <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />

            <input
                type="password"
                placeholder="Password (min 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
            />

            <button type="submit" disabled={loading}>
                {loading ? 'Please wait...' : isSignUp ? 'Sign Up' : 'Sign in'}
            </button>

            <button type="button" onClick={() => setIsSignUp(!isSignUp)}>
                {isSignUp ? 'Already have an account? Sign in' : 'Need an account? Sign up'}
            </button>

            {message && <p>{message}</p>}
        </form>
    )
}

export default AuthForm