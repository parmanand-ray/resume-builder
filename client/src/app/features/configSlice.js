// Server se aaye feature flags — AI aur image upload ON hain ya nahi.
import { createSlice } from "@reduxjs/toolkit";

const configSlice = createSlice({
  name: "config",
  initialState: { aiEnabled: false, imageUploadEnabled: false, loaded: false },
  reducers: {
    setConfig: (state, action) => ({ ...state, ...action.payload, loaded: true }),
  },
});

export const { setConfig } = configSlice.actions;
export default configSlice.reducer;
