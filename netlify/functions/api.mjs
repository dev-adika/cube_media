import serverless from "serverless-http";
import app from "../../backend/api.js";

export const handler = serverless(app);postgresql://postgres.fxdtyfrlwcblgfljyhxc:[YOUR-DATABASE-PASSWORD]@aws-1-eu-west-1.pooler.supabase.com:6543/postgres