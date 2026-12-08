import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getAllUsers, updateUser, deleteUser } from '../../services/adminService.js'

function AdminUsers() {
  const { t } = useTranslation()
  const [users, setUsers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [editingUser, setEditingUser] = useState(null)
  const [editName, setEditName] = useState('')
  const [editRole, setEditRole] = useState('USER')
  const [isSaving, setIsSaving] = useState(false)

  const [deletingUser, setDeletingUser] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  async function loadUsers() {
    try {
      setIsLoading(true)
      const data = await getAllUsers()
      // Show only normal users here, not admins
      setUsers(data.filter((user) => user.role === 'USER'))
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  function openEdit(user) {
    setEditingUser(user)
    setEditName(user.name)
    setEditRole(user.role)
  }

  async function handleSave(event) {
    event.preventDefault()
    try {
      setIsSaving(true)
      await updateUser(editingUser.id, { name: editName, role: editRole })
      setEditingUser(null)
      await loadUsers()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete() {
    try {
      setIsDeleting(true)
      await deleteUser(deletingUser.id)
      setDeletingUser(null)
      await loadUsers()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div>
      <h2 className="text-lg font-semibold mb-6">{t('nav.userManagement')}</h2>

      {errorMessage && (
        <p className="text-red-400 text-sm mb-4">{errorMessage}</p>
      )}

      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">

        {isLoading && (
          <p className="text-neutral-400 text-sm">{t('admin.common.loadingUsers')}</p>
        )}

        {!isLoading && (
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-neutral-400 border-b border-neutral-800">
                <th className="pb-2">{t('common.name')}</th>
                <th className="pb-2">{t('auth.email')}</th>
                <th className="pb-2">{t('admin.common.role')}</th>
                <th className="pb-2">{t('admin.common.joined')}</th>
                <th className="pb-2">{t('admin.common.action')}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-neutral-800 last:border-b-0">
                  <td className="py-2">{user.name}</td>
                  <td className="py-2 text-neutral-400">{user.email}</td>
                  <td className="py-2">
                    <span
                      className={
                        user.role === 'ADMIN' ? 'text-lime-400' : 'text-neutral-300'
                      }
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="py-2 text-neutral-400">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-2 space-x-2">
                    <button
                      onClick={() => openEdit(user)}
                      className="text-xs px-3 py-1 rounded-md bg-lime-400 text-black font-medium hover:bg-lime-300"
                    >
                      {t('common.edit')}
                    </button>
                    <button
                      onClick={() => setDeletingUser(user)}
                      className="text-xs px-3 py-1 rounded-md bg-neutral-800 border border-red-900 text-red-400 hover:bg-red-950"
                    >
                      {t('common.delete')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

      </div>

      {editingUser && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl p-6"
          >
            <h3 className="text-white font-semibold mb-4">{t('admin.users.editUser')}</h3>

            <label className="block text-sm text-neutral-300 mb-1">{t('common.name')}</label>
            <input
              type="text"
              value={editName}
              onChange={(event) => setEditName(event.target.value)}
              required
              className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-800 text-white
                         border border-neutral-700 focus:outline-none focus:border-lime-400"
            />

            <label className="block text-sm text-neutral-300 mb-1">{t('admin.common.role')}</label>
            <select
              value={editRole}
              onChange={(event) => setEditRole(event.target.value)}
              className="w-full mb-5 px-3 py-2.5 rounded-lg bg-neutral-800 text-white text-sm
                         border border-neutral-700 focus:outline-none focus:border-lime-400"
            >
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
            </select>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-1.5 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-1.5 rounded-lg bg-lime-400 text-black text-sm font-medium disabled:opacity-60"
              >
                {isSaving ? t('common.saving') : t('common.save')}
              </button>
            </div>
          </form>
        </div>
      )}

      {deletingUser && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
          <div className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-2">{t('admin.users.deleteUser')}</h3>
            <p className="text-neutral-400 text-sm mb-5">
              {t('admin.users.deleteConfirmPrefix')} <span className="text-white">{deletingUser.name}</span>?{' '}
              {t('admin.common.cannotBeUndone')}
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                className="px-4 py-1.5 rounded-lg bg-neutral-800 text-white text-sm border border-neutral-700"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-1.5 rounded-lg bg-red-600 text-white text-sm font-medium disabled:opacity-60"
              >
                {isDeleting ? t('common.deleting') : t('common.delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminUsers
