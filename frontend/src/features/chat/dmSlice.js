import { createSlice } from "@reduxjs/toolkit";

const dmSlice = createSlice({
  name: "dm",
  initialState: {
    // { [username]: Message[] }
    conversations: {},
    // Currently open DM chat username (null = closed)
    activeChat: null,
    // { [username]: boolean }
    typingUsers: {},
  },
  reducers: {
    openDM: (state, action) => {
      state.activeChat = action.payload;
      // Initialise conversation array if first time
      if (!state.conversations[action.payload]) {
        state.conversations[action.payload] = [];
      }
    },
    closeDM: (state) => {
      state.activeChat = null;
    },
    addDMMessage: (state, action) => {
      const { from, to, text, timestamp } = action.payload;
      // Store in conversation keyed by the OTHER person
      const key = state.activeChat || from;
      if (!state.conversations[key]) {
        state.conversations[key] = [];
      }
      state.conversations[key].push({ from, to, text, timestamp });
    },
    setDMTyping: (state, action) => {
      const { from, isTyping } = action.payload;
      state.typingUsers[from] = isTyping;
    },
  },
});

export const { openDM, closeDM, addDMMessage, setDMTyping } = dmSlice.actions;
export default dmSlice.reducer;
