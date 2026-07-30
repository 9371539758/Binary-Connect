import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { connectSocket } from "../../utils/socket.js";

export const registerUsername = createAsyncThunk(
  "auth/registerUsername",
  async (username, { rejectWithValue }) => {
    try {
      console.log("🚀 Sending registration request for:", username);
      
      const response = await axios.post("http://localhost:3000/api/auth/register", {
        username,
      }, { timeout: 10000 });

      console.log("✅ Registration success:", response.data);
      connectSocket(username);
      return response.data;
    } catch (error) {
      console.error("❌ Registration error:", error.response?.data || error.message);
      return rejectWithValue(
        error.response?.data?.message || 
        error.message || 
        "Registration failed. Is backend running?"
      );
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    username: null,
    loading: false,
    error: null,
  },
  reducers: {
    setUsername: (state, action) => {
      state.username = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUsername.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUsername.fulfilled, (state, action) => {
        state.loading = false;
        state.username = action.payload.username || action.meta.arg;
      })
      .addCase(registerUsername.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setUsername } = authSlice.actions;
export default authSlice.reducer;