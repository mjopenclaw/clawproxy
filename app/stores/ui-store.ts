import { create } from 'zustand'

interface UIState {
  // 사이드바
  sidebarOpen: boolean
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  
  // 모달
  modalId: string | null
  openModal: (id: string) => void
  closeModal: () => void
  
  // 토스트/알림
  toast: { message: string; type: 'success' | 'error' | 'info' } | null
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void
  hideToast: () => void
}

export const useUIStore = create<UIState>((set) => ({
  // 사이드바
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  
  // 모달
  modalId: null,
  openModal: (id) => set({ modalId: id }),
  closeModal: () => set({ modalId: null }),
  
  // 토스트
  toast: null,
  showToast: (message, type = 'info') => set({ toast: { message, type } }),
  hideToast: () => set({ toast: null }),
}))
