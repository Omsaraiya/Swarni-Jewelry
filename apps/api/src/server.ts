import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { leadSchema } from "@svarni/shared";
import { PrismaClient } from "@prisma/client";
import { products } from "./catalog.js";
import { AppError, errorHandler } from "./errors.js";

const app = express();
const prisma = process.env.DATABASE_URL ? new PrismaClient() : null;
const port = Number(process.env.PORT ?? 3001);
const allowedOrigin = process.env.WEB_ORIGIN ?? "http://localhost:5173";

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: allowedOrigin, credentials: false }));
app.use(express.json({ limit: "32kb" }));
app.use("/api", rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: "draft-8" }));

app.get("/api/health", (_request, response) => response.json({ status: "ok" }));
app.get("/api/catalog", (_request, response) => response.json({ data: products }));

app.post("/api/leads", async (request, response, next) => {
  try {
    const input = leadSchema.parse(request.body);
    if (!prisma) throw new AppError(503, "Enquiries are temporarily unavailable", "DATABASE_UNAVAILABLE");
    const tenant = await prisma.tenant.findUnique({ where: { slug: "svarni" } });
    if (!tenant) throw new AppError(503, "Enquiries are temporarily unavailable", "TENANT_NOT_FOUND");
    const lead = await prisma.lead.create({
      data: {
        tenantId: tenant.id,
        customerName: input.customerName,
        phone: input.phone,
        email: input.email || null,
        message: input.message || null,
        source: "website",
        items: {
          create: input.productIds.map((productId) => {
            const product = products.find((item) => item.id === productId);
            if (!product) throw new AppError(400, "Selected product is invalid", "INVALID_PRODUCT");
            return {
              productId,
              quantity: 1,
              unitPriceMinor: product.priceMinor,
              lineTotalMinor: product.priceMinor,
            };
          }),
        },
      },
    });
    response.status(201).json({ data: { id: lead.id } });
  } catch (error) {
    next(error);
  }
});

app.use(errorHandler);

app.listen(port, () => console.log(`Svarni API listening on ${port}`));
