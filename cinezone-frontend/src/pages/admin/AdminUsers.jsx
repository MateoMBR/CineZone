import { useEffect, useState } from 'react'
import api from '../../services/api'

export default function AdminUsers() {
  const [users, setUsers] = useState([])

  useEffect(() => {
    api.get('/admin/users').then(res => setUsers(res.data)).catch(err => console.log(err))
  }, [])

  const changerRole = async (userId, role) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role })
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role } : u))
    } catch (err) {
      console.log(err)
    }
  }

  return (
    <div className="admin-page">
      <h1>🛠️ Admin — Utilisateurs ({users.length})</h1>
      <table className="admin-table">
        <thead>
          <tr><th>ID</th><th>Username</th><th>Email</th><th>Rôle</th><th>Créé le</th></tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td>{user.username}</td>
              <td>{user.email}</td>
              <td>
                <select value={user.role} onChange={e => changerRole(user.id, e.target.value)}>
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                </select>
              </td>
              <td>{new Date(user.createdAt).toLocaleDateString('fr-FR')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
