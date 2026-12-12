import { createSlice } from '@reduxjs/toolkit';

const slice = createSlice({
  name: 'ui',
  initialState: { sidebarOpen: typeof window !== 'undefined' && window.innerWidth > 900 },
  reducers: {
    toggleSidebar(state) { state.sidebarOpen = !state.sidebarOpen; },
    closeSidebar(state) { state.sidebarOpen = false; },
  },
});

export const { toggleSidebar, closeSidebar } = slice.actions;
export default slice.reducer;