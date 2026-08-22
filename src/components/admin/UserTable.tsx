'use client'

import { useState, useEffect } from 'react'
import { Users, RefreshCw, Search, X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { User } from '@/types'
import { USER_ROLES } from '@/lib/constants'
import { UserRole } from '@/types'
import toast from 'react-hot-toast'
import { debounce } from '@/lib/utils'

export const UserTable: React.FC = () => {
  const [users, setUsers] = useState<User[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setUsers(data || [])
      setFilteredUsers(data || [])
    } catch (error) {
      console.error('Error fetching users:', error)
      toast.error('Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  useEffect(() => {
    let filtered = users

    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => user.role === roleFilter)
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query)
      )
    }

    setFilteredUsers(filtered)
  }, [users, roleFilter, searchQuery])

  const handleToggleActive = async (userId: string, currentStatus: boolean) => {
    setActionLoading(userId)
    try {
      const { error } = await supabase
        .from('users')
        .update({ is_active: !currentStatus })
        .eq('id', userId)

      if (error) throw error

      toast.success(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`)
      fetchUsers()
    } catch (error) {
      console.error('Error toggling user status:', error)
      toast.error('Failed to update user status')
    } finally {
      setActionLoading(null)
    }
  }

  const getRoleBadge = (role: string) => {
    const roleObj = USER_ROLES.find(r => r.value === role)
    const roleColors: Record<string, any> = {
      admin: { variant: 'info' as const, pulse: false },
      citizen: { variant: 'default' as const, pulse: false },
      parent: { variant: 'success' as const, pulse: false },
      child: { variant: 'warning' as const, pulse: false },
      elderly: { variant: 'purple' as const, pulse: false },
      woman: { variant: 'danger' as const, pulse: false },
    }
    const config = roleColors[role] || roleColors.citizen
    return (
      <Badge variant={config.variant} size="sm" pulse={config.pulse}>
        {roleObj?.emoji} {roleObj?.label || role}
      </Badge>
    )
  }

  const getStatusIndicator = (isActive: boolean) => {
    return (
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-500' : 'bg-red-500'}`} />
        <span className="text-sm text-slate-400">{isActive ? 'Active' : 'Inactive'}</span>
      </div>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-50">User Management</h1>
          <p className="text-slate-400 text-sm mt-1">
            Showing {filteredUsers.length} of {users.length} users
          </p>
        </div>
        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={fetchUsers}>
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <GlassCard>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search by name or email..."
              icon={Search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="w-full sm:w-48">
            <Select
              placeholder="Filter by role"
              options={[
                { value: 'all', label: 'All Roles' },
                ...USER_ROLES.map(role => ({ value: role.value, label: role.label }))
              ]}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            />
          </div>
        </div>
      </GlassCard>

      {/* Table */}
      <GlassCard>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No users found</p>
            {searchQuery && (
              <Button
                variant="ghost"
                size="sm"
                icon={X}
                onClick={() => {
                  setSearchQuery('')
                  setRoleFilter('all')
                }}
                className="mt-4"
              >
                Clear filters
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Name</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Email</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Role</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Phone</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Blood Group</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Joined</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3 px-4 text-sm text-slate-300 font-medium">
                      {user.name}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-400">
                      {user.email}
                    </td>
                    <td className="py-3 px-4">
                      {getRoleBadge(user.role)}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-400">
                      {user.phone || '-'}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-400">
                      {user.blood_group || '-'}
                    </td>
                    <td className="py-3 px-4">
                      {getStatusIndicator(user.is_active)}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-400">
                      {formatDate(user.created_at)}
                    </td>
                    <td className="py-3 px-4">
                      <Button
                        variant={user.is_active ? 'danger' : 'success'}
                        size="sm"
                        onClick={() => handleToggleActive(user.id, user.is_active)}
                        loading={actionLoading === user.id}
                      >
                        {user.is_active ? 'Deactivate' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  )
}
