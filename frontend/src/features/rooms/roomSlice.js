import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchRooms = createAsyncThunk(
  "rooms/fetchRooms",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get("http://localhost:3000/api/rooms");
      return response.data.rooms;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message || "Failed to fetch rooms");
    }
  }
);

export const createRoom = createAsyncThunk(
  "rooms/createRoom",
  async (roomName, { rejectWithValue }) => {
    try {
      const response = await axios.post("http://localhost:3000/api/rooms/create", {
        roomName,
      });
      return response.data.room;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message || "Failed to create room");
    }
  }
);

const roomSlice = createSlice({
  name: "rooms",
  initialState: {
    rooms: [],
    currentRoom: null,
    loading: false,
    error: null,
  },
  reducers: {
    setCurrentRoom: (state, action) => {
      state.currentRoom = action.payload;
    },
    addRoom: (state, action) => {
      // Only add if room doesn't already exist (avoid duplicates)
      const exists = state.rooms.find((r) => r.id === action.payload.id);
      if (!exists) {
        state.rooms.push(action.payload);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRooms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRooms.fulfilled, (state, action) => {
        state.loading = false;
        state.rooms = action.payload;
      })
      .addCase(fetchRooms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createRoom.fulfilled, (state, action) => {
        state.rooms.push(action.payload);
        state.currentRoom = action.payload;
      })
      .addCase(createRoom.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { setCurrentRoom, addRoom } = roomSlice.actions;
export default roomSlice.reducer;