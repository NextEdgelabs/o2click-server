import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { fetchAllFaq, addEditFaq,fetchFaqById, deleteFaq } from "./faq.controller";

export const FaqRoutes: Router = express.Router();

// api/faq/addEditFaq
FaqRoutes.post("/addEditFaq", verifyJwtToken, addEditFaq);

// api/faq/fetchAllFaq
FaqRoutes.post("/fetchAllFaq", fetchAllFaq);

// /api/faq/fetchFaqById
FaqRoutes.get("/fetchFaqById/:id", fetchFaqById);

// api/faq/deleteFaq
FaqRoutes.get("/deleteFaq/:id", deleteFaq);
