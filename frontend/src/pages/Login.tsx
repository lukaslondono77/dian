import { useState } from 'react'
import { login } from '../api'

export default function Login() {
  const [email, setEmail] = useState('admin@demo.co')
  const [password, setPassword] = useState('Passw0rd!')
  const [message, setMessage] = useState('')

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Login</h2>
      <input className="border px-2 py-1" value={email} onChange={e => setEmail(e.target.value)} />
      <input className="border px-2 py-1 ml-2" type="password" value={password} onChange={e => setPassword(e.target.value)} />
      <button className="ml-2 px-3 py-1 border" onClick={async () => {
        try {
          const data = await login(email, password)
          setMessage('OK')
          localStorage.setItem('access', data.access_token)
        } catch (e) { setMessage('Error') }
      }}>Login</button>
      {message && <div className="mt-2 text-sm">{message}</div>}
    </div>
  )
}


