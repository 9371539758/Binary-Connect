import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import roomReducer from "../features/rooms/roomSlice";
import chatReducer from "../features/chat/chatSlice";
import dmReducer from "../features/chat/dmSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    rooms: roomReducer,
    chat: chatReducer,
    dm: dmReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;