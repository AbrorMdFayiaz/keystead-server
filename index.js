import "dotenv/config";
import express from "express";
import cors from "cors";
import propertiesRoutes from "./src/routes/properties.routes.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import usersRoutes from "./src/routes/users.routes.js";
import favoritesRoutes from "./src/routes/favorites.routes.js";
import reviewsRoutes from "./src/routes/reviews.routes.js";
import paymentsRoutes from "./src/routes/payments.routes.js";
import bookingsRoutes from "./src/routes/bookings.routes.js";
import ownerRoutes from "./src/routes/owner.routes.js";
import adminRoutes from "./src/routes/admin.routes.js";
import ownerRequestRoutes from "./src/routes/ownerRequests.routes.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get("/", (req, res) => res.send("Keystead API is running"));
app.use("/api/properties", propertiesRoutes);

app.use("/api/users", usersRoutes);

app.use("/api/favorites", favoritesRoutes);

app.use("/api/reviews", reviewsRoutes);

app.use("/api/payments", paymentsRoutes);

app.use("/api/bookings", bookingsRoutes);

app.use("/api/owner", ownerRoutes);

app.use("/api/admin", adminRoutes);

app.use("/api/owner-requests", ownerRequestRoutes);

app.use(notFound);
app.use(errorHandler);


const port = process.env.PORT || 5001;

app.listen(port, (error) => {
  if (error) throw error; // shows the real problem
  console.log(`Server running on port ${port}`);
});
export default app;
