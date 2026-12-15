import express, { type Request, type Response } from "express";
import dotenv from "dotenv";
import cors from "cors";
dotenv.config();
const app = express();
const PORT = process.env.PORT || 8050;
import connectToDB from "./db/database.js";
import globalErrorHandler from "./middlewares/globalErrorHandler.ts";
import authRoutes from "./routes/auth/auth.routes.js";
import userRoutes from "./routes/user/user.routes.js";
import cookieParser from "cookie-parser";
import shopRoutes from "./routes/restaurant/shop.routes.js";
import itemRoutes from "./routes/item/item.routes.js";
import categoryRoutes from "./routes/category/category.routes.js";

// global middlewares :
app.use(cookieParser());
app.use(
  cors({
    origin: ["http://localhost:5173", "https://dineflow-99.vercel.app", "https://dineflow.amplify.app"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//server health cherck route  :
app.get("/api/v1", (req: Request, res: Response): void => {
  res.send("Works fine");
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/shop", shopRoutes);
app.use("/api/v1/item", itemRoutes);
app.use("/api/v1/category", categoryRoutes);
app.use(globalErrorHandler);

app.listen(PORT, (): void => {
  console.log(`Server is running at http://localhost:${PORT}`);
  connectToDB(process.env.DB_URI);
});
