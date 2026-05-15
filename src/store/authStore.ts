'use client'
import { create } from 'zustand'
import type { Profile } from '@/types'

type AuthState = {
  profile: Profile | null
  loading: boolean
  setProfile: (p: Profile | null) => void
  setLoading: (v: boolean) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  profile: null,
  loading: true,
  setProfile: (profile) => set({ profile }),
  setLoading: (loading) => set({ loading }),
}))
