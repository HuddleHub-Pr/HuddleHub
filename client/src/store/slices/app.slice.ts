import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface AppState {
  sidebarOpen: boolean;
  locale: "vi" | "en";
}

const initialState: AppState = {
  sidebarOpen: true,
  locale: "vi",
};

const appSlice = createSlice({
  name: "app",
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen(state, action: PayloadAction<boolean>) {
      state.sidebarOpen = action.payload;
    },
    setLocale(state, action: PayloadAction<AppState["locale"]>) {
      state.locale = action.payload;
    },
  },
});

export const { toggleSidebar, setSidebarOpen, setLocale } = appSlice.actions;
export default appSlice.reducer;
