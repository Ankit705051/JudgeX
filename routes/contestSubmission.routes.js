import express from "express";
import {authenticate} from "../middleware/auth.middleware.js"
import {validate} from "../middleware/validate.middleware.js";
import {contestSubmissionSchema,contestSubmissionParamsSchema,contestgetMySubmissionQuerySchema,contestgetMySubmissionParamsSchema,contestgetDetailsSubmissionQuerySchema,contestgetDetailsSubmissionParamsSchema} from "../validation/contestsubmission.validate.js"
import {submitContestProblem, getMyContestSubmissions,getcontestSubmissionDetails} from "../controllers/contestSubmission.controllers.js"
import { rateLimit } from "../middleware/rateLimiter.js";

const router = express.Router();

// ~10 contest submissions/minute per user
const submitLimiter = rateLimit({ windowMs: 60 * 1000, max: 10 });

router.post("/:contestId/:problemId/submit", authenticate, submitLimiter, validate(contestSubmissionParamsSchema, "params"), validate(contestSubmissionSchema, "body"), submitContestProblem);
router.get("/:contestId/Mysubmissions", authenticate, validate(contestgetMySubmissionParamsSchema, "params"), validate(contestgetMySubmissionQuerySchema, "query"), getMyContestSubmissions);
router.get("/:submissionId/submissionDetails",authenticate,validate(contestgetDetailsSubmissionParamsSchema,"params"),getcontestSubmissionDetails)

export default router;