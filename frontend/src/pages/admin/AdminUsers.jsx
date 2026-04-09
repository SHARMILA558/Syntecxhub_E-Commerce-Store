import React, { useState, useEffect } from 'react';
import { Search, X, ShieldCheck, ShieldOff, Trash2 } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { adminAPI } from '../../utils/api';
import { formatDate, getErrorMessage } from '../../utils/helpers';
import { Spinner, Pagination, Alert } from '../../components/common/UIComponents';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './AdminPages.css';

const AdminUsers = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [page, setPage]       = useState(1);
  const [pages, setPages]     = useState(1);
  const [total, setTotal]     = useState(0);
  const [actionId, setActionId] = useState('');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getAllUsers({ page, limit: 20 });
      setUsers(res.data.data);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [page]);

  const handleRoleToggle = async (user) => {
    if (user._id === currentUser._id) {
      toast.error("You can't change your own role");
      return;
    }
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Change ${user.name}'s role to "${newRole}"?`)) return;

    setActionId(user._id);
    try {
      await adminAPI.updateUserRole(user._id, newRole);
      toast.success(`${user.name} is now ${newRole}`);
      fetchUsers();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionId('');
    }
  };

  const handleDelete = async (user) => {
    if (user._id === currentUser._id) {
      toast.error("You can't delete yourself");
      return;
    }
    if (!window.confirm(`Permanently delete user "${user.name}"?`)) return;

    setActionId(user._id);
    try {
      await adminAPI.deleteUser(user._id);
      toast.success('User deleted');
      fetchUsers();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionId('');
    }
  };

  const filtered = users.filter(u =>
    !search ||
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout title={`Users (${total})`}>
      <div className="admin-toolbar">
        <div className="admin-search">
          <Search size={16} color="var(--text-muted)" />
          <input
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {loading ? <Spinner text="Loading users..." /> : (
        <>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                      No users found
                    </td>
                  </tr>
                ) : filtered.map(user => (
                  <tr key={user._id} style={{ opacity: actionId === user._id ? 0.5 : 1 }}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                          width: 36, height: 36,
                          background: user.role === 'admin' ? 'var(--accent)' : 'var(--primary)',
                          color: 'white', borderRadius: '50%',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 700, fontSize: '0.875rem', flexShrink: 0,
                        }}>
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                            {user.name}
                            {user._id === currentUser._id && (
                              <span style={{ fontSize: '0.65rem', marginLeft: '6px', background: '#dbeafe', color: '#1e40af', padding: '1px 6px', borderRadius: '999px', fontWeight: 700 }}>
                                You
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{user.email}</td>
                    <td>
                      <span className={`badge ${user.role === 'admin' ? 'badge-error' : 'badge-info'}`}>
                        {user.role === 'admin' ? '👑 Admin' : '👤 User'}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {formatDate(user.createdAt)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.375rem' }}>
                        <button
                          className={`btn btn-sm ${user.role === 'admin' ? 'btn-outline' : 'btn-dark'}`}
                          onClick={() => handleRoleToggle(user)}
                          disabled={actionId === user._id || user._id === currentUser._id}
                          title={user.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                        >
                          {user.role === 'admin'
                            ? <><ShieldOff size={13} /> Demote</>
                            : <><ShieldCheck size={13} /> Promote</>
                          }
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(user)}
                          disabled={actionId === user._id || user._id === currentUser._id || user.role === 'admin'}
                          title={user.role === 'admin' ? "Can't delete admin" : 'Delete user'}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </>
      )}
    </AdminLayout>
  );
};

export default AdminUsers;
