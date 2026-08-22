'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

interface UseSupabaseRealtimeProps {
  table: string
  filter?: string
  column?: string
  value?: string
}

export function useSupabaseRealtime<T extends Record<string, any>>({
  table,
  filter,
  column,
  value,
}: UseSupabaseRealtimeProps) {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let query = supabase.from(table).select('*')

    if (filter && column && value) {
      query = query.filter(column, filter, value)
    }

    const fetchData = async () => {
      try {
        setLoading(true)
        const { data: fetchedData, error: fetchError } = await query

        if (fetchError) {
          setError(fetchError.message)
        } else {
          setData(fetchedData || [])
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    fetchData()

    const channel = supabase
      .channel(`table_${table}_changes`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: table,
          filter: filter && column && value ? `${column}=eq.${value}` : undefined,
        },
        (payload) => {
          const { eventType, new: newRecord, old: oldRecord } = payload

          if (eventType === 'INSERT') {
            setData((prev) => [...prev, newRecord as T])
          } else if (eventType === 'UPDATE') {
            setData((prev) =>
              prev.map((item) =>
                item.id === newRecord.id ? (newRecord as T) : item
              )
            )
          } else if (eventType === 'DELETE') {
            setData((prev) => prev.filter((item) => item.id !== oldRecord.id))
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [table, filter, column, value])

  return { data, loading, error }
}
