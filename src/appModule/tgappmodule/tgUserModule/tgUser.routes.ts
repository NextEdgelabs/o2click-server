import express, { Router } from "express";
import { fetchUsers, register } from "./tgUser.controller";
export const TgUserRoutes: Router = express.Router();


// api/tguser/register
TgUserRoutes.post("/register", register);

// api/tguser/fetchUsers
TgUserRoutes.get("/fetchUsers", fetchUsers);