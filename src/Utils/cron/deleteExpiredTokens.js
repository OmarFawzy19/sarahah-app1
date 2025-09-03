import cron from "node-cron";
import { BlackListedTokens } from "../../DB/Models/index.js";

export const cleanExpiredTokens = () => {
  cron.schedule("0 0 * * *", async () => {
    try {
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
      const result = await BlackListedTokens.deleteMany({
        expirationTime: { $lt: threeMonthsAgo },
      });
      console.log(`🧹 Deleted ${result.deletedCount} tokens older than 3 months`);
    } catch (err) {
      console.error("Error while deleting tokens:", err);
    }
  });
};
