import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getAllUsers, updateUser, deleteUser } from '../../services/adminService.js'

function AdminAdmins() {
  const { t } = useTranslation()
  const myEmail = localStorage.getItem('email')

  const [admins, setAdmins] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [demotingId, setDemotingId] = useState(null)
  const [deletingAdmin, setDeletingAdmin] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  async function loadAdmins() {
    try {
      setIsLoading(true)
      const data = await getAllUsers()
      setAdmins(data.filter((user) => user.role === 'ADMIN'))
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadAdmins()
  }, [])

  async function handleDemote(admin) {
    try {
      setDemotingId(admin.id)
      await updateUser(admin.id, { name: admin.name, role: 'USER' })
      await loadAdmins()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setDemotingId(null)
    }
  }

  async function handleDelete() {
    try {
      setIsDeleting(true)
      await deleteUser(deletingAdmin.id)
      setDeletingAdmin(null)
      await loadAdmins()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div>
      <h2 className="text-lg font-semibold mb-6">{t('nav.adminManagement')}</h2>

      <p className="text-neutral-500 text-sm mb-4">
        {t('admin.admins.description')}
      </p>

      {errorMessage && (
        <p className="text-red-400 text-sm mb-4">{errorMessage}</p>
      )}

      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">

        {isLoading && (
          <p className="text-neutral-400 text-sm">{t('admin.admins.loadingAdmins')}</p>
        )}

        {!isLoading && admins.length === 0 && (
          <p className="text-neutral-500 text-sm">{t('admin.admins.noAdminsFound')}</p>
        )}

        {!isLoading && admins.length > 0 && (
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-neutral-400 border-b border-neutral-800">
                <th className="pb-2">{t('common.name')}</th>
                <th className="pb-2">{t('auth.email')}</th>
                <th className="pb-2">{t('admin.common.joined')}</th>
                <th className="pb-2">{t('admin.common.action')}</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((admin) => {
                const isSelf = admin.email === myEmail

                return (
                  <tr key={admin.id} className="border-b border-neutral-800 last:border-b-0">
                    <td className="py-2">
                      {admin.name} {isSelf && <span className="text-xs text-neutral-500">({t('admin.admins.you')})</span>}
                    </td>
                    <td className="py-2 text-neutral-400">{admin.email}</td>
                    <td className="py-2 text-neutral-400">
                      {new Date(admin.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-2 space-x-2">
                      <button
                        onClick={() => handleDemote(admin)}
                        disabled={isSelf || demotingId === admin.id}
                        title={isSelf ? t('admin.admins.cannotRemoveOwnAccess') : ''}
                        className="text-xs px-3 py-1 rounded-md bg-neutral-800 border border-neutral-700
                                   text-neutral-300 hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {demotingId === admin.id ? t('admin.admins.demoting') : t('admin.admins.demoteToUser')}
                      </button>
                      <button
                        onClick={() => setDeletingAdmin(admin)}
                        disabled={isSelf}
                        title={isSelf ? t('admin.admins.cannotDeleteOwnAccount') : ''}
                        className="text-xs px-3 py-1 rounded-md bg-neutral-800 border border-red-900
                                   text-red-400 hover:bg-red-950 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {t('common.delete')}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {deletingAdmin && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
          <div className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-2">{t('admin.admins.deleteAdmin')}</h3>
            <p className="text-neutral-400 text-sm mb-5">
              {t('admin.admins.deleteConfirmPrefix')} <span className="text-white">{deletingAdmin.name}</span>{t('admin.admins.deleteConfirmSuffix')}
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingAdmin(null)}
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

export default AdminAdmins
