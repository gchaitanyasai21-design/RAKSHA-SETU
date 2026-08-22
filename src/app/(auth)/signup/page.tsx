'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Shield, User, Mail, Lock, Phone, HeartHandshake } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { GlassCard } from '@/components/ui/GlassCard'
import { USER_ROLES, BLOOD_GROUPS } from '@/lib/constants'
import { UserRole, BloodGroup } from '@/types'
import toast from 'react-hot-toast'

export default function SignupPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'citizen' as UserRole,
    blood_group: '' as BloodGroup | '',
    emergency_contact: '',
    emergency_contact_phone: '',
  })

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format'
    }

    if (!formData.password) {
      newErrors.password = 'Password is required'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }

    if (!formData.role) {
      newErrors.role = 'Role is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      toast.error('Please fix the errors in the form')
      return
    }

    setLoading(true)

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
            role: formData.role,
          },
        },
      })

      if (authError) {
        toast.error(authError.message)
        setLoading(false)
        return
      }

      if (authData.user) {
        const { error: insertError } = await supabase.from('users').insert({
          auth_id: authData.user.id,
          name: formData.name,
          email: formData.email,
          phone: formData.phone || null,
          role: formData.role,
          blood_group: formData.blood_group || null,
          emergency_contact: formData.emergency_contact || null,
          emergency_contact_phone: formData.emergency_contact_phone || null,
          is_active: true,
        })

        if (insertError) {
          toast.error('Failed to create user profile. Please try again.')
          setLoading(false)
          return
        }

        toast.success('Account created! Please login.')
        setTimeout(() => {
          router.push('/login')
        }, 1500)
      }
    } catch (error) {
      toast.error('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-black flex items-center justify-center p-4">
      <GlassCard className="w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Shield className="w-10 h-10 text-red-500" />
            <h1 className="text-3xl font-bold text-slate-50">Create Account</h1>
          </div>
          <p className="text-slate-400 text-sm">Join RAKSHA-SETU for safer communities</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="Enter your full name"
            icon={User}
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={errors.name}
            required
          />

          <Input
            label="Email"
            type="email"
            placeholder="Enter your email"
            icon={Mail}
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            error={errors.email}
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="Create a password (min 6 characters)"
            icon={Lock}
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            error={errors.password}
            required
          />

          <Input
            label="Phone Number"
            type="tel"
            placeholder="Enter your phone number"
            icon={Phone}
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />

          <Select
            label="Role"
            options={USER_ROLES.map(role => ({ value: role.value, label: role.label }))}
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
            error={errors.role}
            required
          />

          <Select
            label="Blood Group"
            placeholder="Select your blood group (optional)"
            options={BLOOD_GROUPS.map(group => ({ value: group, label: group }))}
            value={formData.blood_group || ''}
            onChange={(e) => setFormData({ ...formData, blood_group: e.target.value as BloodGroup })}
          />

          <Input
            label="Emergency Contact Name"
            placeholder="Emergency contact name"
            icon={HeartHandshake}
            value={formData.emergency_contact}
            onChange={(e) => setFormData({ ...formData, emergency_contact: e.target.value })}
          />

          <Input
            label="Emergency Contact Phone"
            type="tel"
            placeholder="Emergency contact phone"
            icon={Phone}
            value={formData.emergency_contact_phone}
            onChange={(e) => setFormData({ ...formData, emergency_contact_phone: e.target.value })}
          />

          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={loading}
            className="mt-6"
          >
            Create Account
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-slate-400 text-sm">
            Already have an account?{' '}
            <button
              onClick={() => router.push('/login')}
              className="text-red-400 hover:text-red-300 font-medium transition-colors"
            >
              Login
            </button>
          </p>
        </div>
      </GlassCard>
    </div>
  )
}
