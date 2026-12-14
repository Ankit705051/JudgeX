import express from "express";

import {submitCode,getSubmissionById,getMySubmissions} from "../controllers/submission.controllers.js";
import { authenticate } from "../middleware/auth.middleware.js";
import {createSubmissionSchema,submissionIdSchema,getMySubmissionsQuerySchema } from "../validation/submission.validate.js";
import { validate } from "../middleware/validate.middleware.js";
import { rateLimit } from "../middleware/rateLimiter.js";

const router=express.Router();

// ~10 submissions/minute per user — judging is expensive (Docker per testcase)
const submitLimiter = rateLimit({ windowMs: 60 * 1000, max: 10 });

router.post("/submit",authenticate,submitLimiter,validate(createSubmissionSchema),submitCode);
router.get("/my-submissions",authenticate,validate(getMySubmissionsQuerySchema,"query"),getMySubmissions);
router.get("/:id",authenticate,validate(submissionIdSchema,"params"),getSubmissionById);


export default router;