'use client'

import React, { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { TrustedContact } from '@/types'

interface TrustedContactsProps {
  userId: string
  contacts: TrustedContact[]
  onContactsChange: () => void
}

export const TrustedContacts: React.FC<TrustedContactsProps> = ({
  userId,
  contacts,
  onContactsChange,
}) => {
  const [showAddForm, setShowAddForm] = useState(false)
  const [newContact, setNewContact] = useState({
    name: '',
    phone: '',
    relationship: 'Friend',
    priority: 1,
  })

  const relationshipOptions = [
    'Mother',
    'Father',
    'Sister',
    'Brother',
    'Spouse',
    'Friend',
    'Colleague',
    'Other',
  ]

  const handleAddContact = async () => {
    if (!newContact.name || !newContact.phone) {
      alert('Please fill in all required fields')
      return
    }

    if (contacts.length >= 5) {
      alert('Maximum 5 trusted contacts allowed')
      return
    }

    try {
      const { error } = await supabase.from('trusted_contacts').insert({
        user_id: userId,
        name: newContact.name,
        phone: newContact.phone,
        relationship: newContact.relationship,
        priority: contacts.length + 1,
        email: null,
      })

      if (error) {
        console.error('Error adding contact:', error)
        alert('Failed to add contact')
      } else {
        setNewContact({
          name: '',
          phone: '',
          relationship: 'Friend',
          priority: 1,
        })
        setShowAddForm(false)
        onContactsChange()
      }
    } catch (error) {
      console.error('Error adding contact:', error)
      alert('Failed to add contact')
    }
  }

  const handleDeleteContact = async (contactId: string) => {
    if (!confirm('Are you sure you want to delete this contact?')) {
      return
    }

    try {
      const { error } = await supabase
        .from('trusted_contacts')
        .delete()
        .eq('id', contactId)

      if (error) {
        console.error('Error deleting contact:', error)
        alert('Failed to delete contact')
      } else {
        onContactsChange()
      }
    } catch (error) {
      console.error('Error deleting contact:', error)
      alert('Failed to delete contact')
    }
  }

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 1:
        return 'bg-red-600'
      case 2:
        return 'bg-orange-600'
      case 3:
        return 'bg-yellow-600'
      case 4:
        return 'bg-green-600'
      default:
        return 'bg-slate-600'
    }
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          👥 Trusted Contacts
        </h3>
        <span className="text-slate-400 text-sm">
          {contacts.length}/5
        </span>
      </div>

      {/* Contact List */}
      <div className="space-y-3 mb-4">
        {contacts.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-2">👥</div>
            <p className="text-slate-400 text-sm">
              No trusted contacts added yet
            </p>
          </div>
        ) : (
          contacts.map((contact) => (
            <div
              key={contact.id}
              className="bg-white/5 rounded-xl p-4 border border-white/10"
            >
              <div className="flex items-start justify-between">
                <div className="flex-grow">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-white font-bold">{contact.name}</h4>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium text-white ${getPriorityColor(
                        contact.priority
                      )}`}
                    >
                      Priority {contact.priority}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm mb-1">{contact.phone}</p>
                  <span className="inline-block px-2 py-1 bg-slate-700 rounded text-xs text-slate-300">
                    {contact.relationship}
                  </span>
                </div>
                <button
                  onClick={() => handleDeleteContact(contact.id)}
                  className="text-red-400 hover:text-red-300 transition-colors p-2 text-xl"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Contact Form */}
      {showAddForm ? (
        <div className="bg-white/5 rounded-xl p-4 border border-white/10 space-y-3">
          <h4 className="text-white font-bold">Add New Contact</h4>
          
          <div>
            <label className="block text-slate-400 text-sm mb-1">Name *</label>
            <input
              type="text"
              value={newContact.name}
              onChange={(e) =>
                setNewContact({ ...newContact, name: e.target.value })
              }
              className="w-full bg-slate-700 text-white rounded-lg px-3 py-2 border border-slate-600 focus:border-green-500 focus:outline-none"
              placeholder="Enter name"
            />
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-1">Phone *</label>
            <input
              type="tel"
              value={newContact.phone}
              onChange={(e) =>
                setNewContact({ ...newContact, phone: e.target.value })
              }
              className="w-full bg-slate-700 text-white rounded-lg px-3 py-2 border border-slate-600 focus:border-green-500 focus:outline-none"
              placeholder="Enter phone number"
            />
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-1">Relationship</label>
            <select
              value={newContact.relationship}
              onChange={(e) =>
                setNewContact({ ...newContact, relationship: e.target.value })
              }
              className="w-full bg-slate-700 text-white rounded-lg px-3 py-2 border border-slate-600 focus:border-green-500 focus:outline-none"
            >
              {relationshipOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleAddContact}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium transition-colors"
            >
              Save Contact
            </button>
            <button
              onClick={() => setShowAddForm(false)}
              className="flex-1 bg-slate-600 hover:bg-slate-700 text-white py-2 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowAddForm(true)}
          disabled={contacts.length >= 5}
          className={`w-full py-3 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 ${
            contacts.length >= 5
              ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
              : 'bg-green-600 hover:bg-green-700 text-white'
          }`}
        >
          <span className="text-xl">➕</span>
          {contacts.length >= 5 ? 'Maximum contacts reached' : 'Add Contact'}
        </button>
      )}
    </div>
  )
}
