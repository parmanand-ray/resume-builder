// Redux store — auth (user/token) aur app config (AI/image flags).
import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./features/authSlice";
import configReducer from "./features/configSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    config: configReducer,
  },
});
