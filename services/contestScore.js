import { contestParticipant } from "../schema/contestParticipant.js";
import { contestProblem } from "../schema/contestProblem.js";

export const updateContestScore = async (
    contestId,
    userId,
    problemId
) => {
    try {
        const contestProblemData =
            await contestProblem.findOne({
                contestId,
                problemId
            }).lean();

        if (!contestProblemData) {
            return null;
        }

        const points = contestProblemData.points || 100;

        // Atomic conditional update: only applies when the participant exists
        // AND hasn't already solved this problem. Prevents double-scoring on
        // retried jobs and lost updates under concurrent submissions.
        const updated = await contestParticipant.findOneAndUpdate(
            {
                contestId,
                userId,
                "solvedProblem.problemId": { $ne: problemId }
            },
            [
                {
                    $set: {
                        score: { $add: ["$score", points] }
                    }
                },
                {
                    $push: {
                        solvedProblem: {
                            problemId,
                            score: points,
                            solveDate: new Date()
                        }
                    }
                }
            ],
            { new: true }
        );

        if (updated) {
            console.log(
                `Contest score updated for user ${userId}: +${points} (total ${updated.score})`
            );
        }

        return updated;
    } catch (error) {
        console.error(
            "Update Contest Score Error:",
            error
        );
        return null;
    }
};
