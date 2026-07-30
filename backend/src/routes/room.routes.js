import { Router } from "express";
import { createRoom, getRooms } from "../controllers/room.controller.js";
import { validateRoom } from "../validators/room.validator.js";

const router = Router();

router.get("/", getRooms);
router.post("/create", validateRoom, createRoom);

export default router;