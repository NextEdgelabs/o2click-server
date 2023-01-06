import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
export const UserRoutes: Router = express.Router();
import {
  isUserExists,
  register,
  updateProfile,
  deleteFCMToken,
  fetchAllUser,
  deleteUser,
  suspendUser,
  editUser,
  manageAddress,
  changeNumberAndSave
} from "./User.controllers";

// api/user/register
UserRoutes.post("/register", register);

// api/user/editUser
UserRoutes.post("/editUser", editUser);

// api/user/isUserExists
UserRoutes.post("/isUserExists", isUserExists);

// api/user/updateProfile
UserRoutes.put("/updateProfile", verifyJwtToken, updateProfile);

// api/user/deleteFCMToken
UserRoutes.put("/deleteFCMToken", verifyJwtToken, deleteFCMToken);

// api/user/fetchAllUser
UserRoutes.post("/fetchAllUser", verifyJwtToken, fetchAllUser);

// api/user/suspendUser
UserRoutes.post("/suspendUser", verifyJwtToken, suspendUser);

// api/user/deleteUser
UserRoutes.post("/deleteUser", verifyJwtToken, deleteUser);

// api/user/addNewAddress
UserRoutes.put("/manageAddress", verifyJwtToken, manageAddress);

// api/user/changeNumberAndSave
UserRoutes.put("/changeNumberAndSave", verifyJwtToken, changeNumberAndSave);
