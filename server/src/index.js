import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";
import { z } from "zod";
import db from "./config/database.js";
import {
  authenticate,
  authorize,
  createSessionToken,
  sanitizeUser,
} from "./middleware/auth.js";
import asyncRoute from "./utils/asyncRoute.js";
import { emailRule, nameRule, passwordRule } from "./validators/schemas.js";

const app = express();
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());
app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.post(
  "/api/owner/stores",
  authenticate,
  authorize("STORE_OWNER"),
  asyncRoute(async (req, res) => {
    const storeDetails = z
      .object({
        name: z.string().trim().min(2).max(120),
        email: emailRule,
        address: z.string().trim().min(1).max(400),
      })
      .parse(req.body);
    const store = await db.store.create({
      data: { ...storeDetails, ownerId: req.user.id },
    });
    res.status(201).json({ store });
  }),
);
app.post(
  "/api/auth/register",
  asyncRoute(async (req, res) => {
    const body = z
      .object({
        name: nameRule,
        email: emailRule,
        address: z.string().max(400).optional().default(""),
        password: passwordRule,
      })
      .parse(req.body);
    const user = await db.user.create({
      data: {
        ...body,
        password: await bcrypt.hash(body.password, 12),
        role: "USER",
      },
    });
    res.cookie("ratewise", createSessionToken(user), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 864e5,
    });
    res.status(201).json({ user: sanitizeUser(user) });
  }),
);
app.post(
  "/api/auth/login",
  asyncRoute(async (req, res) => {
    const body = z.object({ email: emailRule, password: z.string() }).parse(req.body);
    const user = await db.user.findUnique({ where: { email: body.email } });
    if (!user || !(await bcrypt.compare(body.password, user.password)))
      return res.status(401).json({ error: "Email or password is incorrect." });
    res.cookie("ratewise", createSessionToken(user), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 864e5,
    });
    res.json({ user: sanitizeUser(user) });
  }),
);
app.post("/api/auth/logout", (_req, res) => {
  res.clearCookie("ratewise", { httpOnly: true, sameSite: "lax" });
  res.json({ ok: true });
});
app.get(
  "/api/auth/me",
  authenticate,
  asyncRoute(async (req, res) => {
    const user = await db.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(401).json({ error: "Account not found." });
    res.json({ user: sanitizeUser(user) });
  }),
);
app.patch(
  "/api/auth/profile",
  authenticate,
  asyncRoute(async (req, res) => {
    const body = z
      .object({ name: nameRule, address: z.string().max(400) })
      .parse(req.body);
    const user = await db.user.update({
      where: { id: req.user.id },
      data: body,
    });
    res.json({ user: sanitizeUser(user) });
  }),
);
app.patch(
  "/api/auth/password",
  authenticate,
  asyncRoute(async (req, res) => {
    const body = z
      .object({ currentPassword: z.string(), password: passwordRule })
      .parse(req.body);
    const user = await db.user.findUnique({ where: { id: req.user.id } });
    if (!(await bcrypt.compare(body.currentPassword, user.password)))
      return res.status(400).json({ error: "Current password is incorrect." });
    await db.user.update({
      where: { id: user.id },
      data: { password: await bcrypt.hash(body.password, 12) },
    });
    res.json({ ok: true });
  }),
);
app.get(
  "/api/admin/stats",
  authenticate,
  authorize("ADMIN"),
  asyncRoute(async (_req, res) => {
    const [users, stores, ratings, average, distribution, byRole] = await Promise.all([
      db.user.count(),
      db.store.count(),
      db.rating.count(),
      db.rating.aggregate({ _avg: { rating: true } }),
      db.rating.groupBy({ by: ["rating"], _count: { _all: true } }),
      db.user.groupBy({ by: ["role"], _count: { _all: true } }),
    ]);
    const activity = await db.rating.findMany({ select: { createdAt: true } });
    res.json({
      users,
      stores,
      ratings,
      average: average._avg.rating || 0,
      distribution: [1, 2, 3, 4, 5].map((r) => ({
        rating: r,
        count: distribution.find((x) => x.rating === r)?._count._all || 0,
      })),
      byRole: ["ADMIN", "USER", "STORE_OWNER"].map((role) => ({
        role,
        count: byRole.find((x) => x.role === role)?._count._all || 0,
      })),
      activity: activity.map((x) => x.createdAt),
    });
  }),
);
app.get(
  "/api/admin/users",
  authenticate,
  authorize("ADMIN"),
  asyncRoute(async (req, res) => {
    const {
      q = "",
      role,
      page = "1",
      limit = "10",
      sort = "name",
      order = "asc",
    } = req.query;
    const selectedRole = ["ADMIN", "USER", "STORE_OWNER"].includes(role)
      ? role
      : undefined;
    const sortField = ["name", "email", "role", "createdAt"].includes(sort)
      ? sort
      : "name";
    const pageNumber = Math.max(1, Number.parseInt(page, 10) || 1);
    const where = {
      ...(selectedRole ? { role: selectedRole } : {}),
      ...(q
        ? {
            OR: ["name", "email", "address"].map((k) => ({
              [k]: { contains: q, mode: "insensitive" },
            })),
          }
        : {}),
    };
    const take = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 10));
    const [items, total] = await Promise.all([
      db.user.findMany({
        where,
        take,
        skip: (pageNumber - 1) * take,
        orderBy: { [sortField]: order === "desc" ? "desc" : "asc" },
      }),
      db.user.count({ where }),
    ]);
    res.json({
      items: items.map(sanitizeUser),
      total,
      page: pageNumber,
      pages: Math.ceil(total / take),
    });
  }),
);
app.post(
  "/api/admin/users",
  authenticate,
  authorize("ADMIN"),
  asyncRoute(async (req, res) => {
    const body = z
      .object({
        name: nameRule,
        email: emailRule,
        address: z.string().max(400).default(""),
        password: passwordRule,
        role: z.enum(["USER", "ADMIN", "STORE_OWNER"]),
      })
      .parse(req.body);
    const user = await db.user.create({
      data: { ...body, password: await bcrypt.hash(body.password, 12) },
    });
    res.status(201).json({ user: sanitizeUser(user) });
  }),
);
app.patch(
  "/api/admin/users/:id",
  authenticate,
  authorize("ADMIN"),
  asyncRoute(async (req, res) => {
    const body = z
      .object({
        name: nameRule,
        email: emailRule,
        address: z.string().max(400),
        role: z.enum(["USER", "ADMIN", "STORE_OWNER"]),
      })
      .partial()
      .parse(req.body);
    const user = await db.user.update({
      where: { id: req.params.id },
      data: body,
    });
    res.json({ user: sanitizeUser(user) });
  }),
);
app.get(
  "/api/stores",
  authenticate,
  asyncRoute(async (req, res) => {
    const {
      q = "",
      page = "1",
      limit = "12",
      sort = "name",
      order = "asc",
      mine,
    } = req.query;
    const where = {
      ...(q
        ? {
            OR: ["name", "address"].map((k) => ({
              [k]: { contains: q, mode: "insensitive" },
            })),
          }
        : {}),
      ...(req.user.role === "STORE_OWNER" ? { ownerId: req.user.id } : {}),
      ...(req.user.role === "USER" && mine === "true"
        ? { ratings: { some: { userId: req.user.id } } }
        : {}),
    };
    const take = Math.min(100, Math.max(1, Number(limit)));
    const pageNumber = Math.max(1, Number(page) || 1);
    const sortBy = ["name", "createdAt", "average"].includes(sort) ? sort : "name";
    const direction = order === "desc" ? -1 : 1;
    const [stores, total] = await Promise.all([
      db.store.findMany({
        where,
        include: {
          ...(req.user.role === "ADMIN"
            ? { owner: { select: { id: true, name: true, email: true } } }
            : {}),
          ratings: {
            select: {
              id: true,
              rating: true,
              userId: true,
              createdAt: true,
              ...(req.user.role === "STORE_OWNER"
                ? { user: { select: { name: true, email: true } } }
                : {}),
            },
          },
        },
        ...(sortBy === "average"
          ? {}
          : {
              take,
              skip: (pageNumber - 1) * take,
              orderBy: { [sortBy]: order === "desc" ? "desc" : "asc" },
            }),
      }),
      db.store.count({ where }),
    ]);
    const items = stores.map((s) => ({
      ...s,
      ratings: req.user.role === "STORE_OWNER" ? s.ratings : undefined,
      average: s.ratings.length
        ? s.ratings.reduce((a, x) => a + x.rating, 0) / s.ratings.length
        : 0,
      ratingCount: s.ratings.length,
      myRating: s.ratings.find((x) => x.userId === req.user.id)?.rating,
    }));
    if (sortBy === "average") {
      items.sort((a, b) => (a.average - b.average) * direction);
    }
    const pageItems =
      sortBy === "average"
        ? items.slice((pageNumber - 1) * take, pageNumber * take)
        : items;
    res.json({
      items: pageItems,
      total,
      page: pageNumber,
      pages: Math.ceil(total / take),
    });
  }),
);
app.post(
  "/api/admin/stores",
  authenticate,
  authorize("ADMIN"),
  asyncRoute(async (req, res) => {
    const body = z
      .object({
        name: z.string().min(2).max(120),
        email: emailRule,
        address: z.string().max(400),
        ownerId: z.string().uuid().nullable().optional(),
      })
      .parse(req.body);
    if (
      body.ownerId &&
      !(await db.user.findFirst({
        where: { id: body.ownerId, role: "STORE_OWNER" },
      }))
    )
      return res.status(400).json({ error: "Choose a valid store owner." });
    res.status(201).json({
      store: await db.store.create({
        data: body,
        include: { owner: { select: { name: true, email: true } } },
      }),
    });
  }),
);
app.patch(
  "/api/admin/stores/:id",
  authenticate,
  authorize("ADMIN"),
  asyncRoute(async (req, res) => {
    const body = z
      .object({
        name: z.string().min(2).max(120),
        email: emailRule,
        address: z.string().max(400),
        ownerId: z.string().uuid().nullable(),
      })
      .partial()
      .parse(req.body);
    if (
      body.ownerId &&
      !(await db.user.findFirst({
        where: { id: body.ownerId, role: "STORE_OWNER" },
      }))
    )
      return res.status(400).json({ error: "Choose a valid store owner." });
    res.json({
      store: await db.store.update({
        where: { id: req.params.id },
        data: body,
      }),
    });
  }),
);
app.post(
  "/api/ratings",
  authenticate,
  authorize("USER"),
  asyncRoute(async (req, res) => {
    const { storeId, rating } = z
      .object({
        storeId: z.string().uuid(),
        rating: z.number().int().min(1).max(5),
      })
      .parse(req.body);
    const store = await db.store.findUnique({ where: { id: storeId } });
    if (!store) return res.status(404).json({ error: "Store not found." });
    const result = await db.rating.upsert({
      where: { userId_storeId: { userId: req.user.id, storeId } },
      create: { userId: req.user.id, storeId, rating },
      update: { rating },
    });
    res.json({ rating: result });
  }),
);
app.get(
  "/api/owner/stats",
  authenticate,
  authorize("STORE_OWNER"),
  asyncRoute(async (req, res) => {
    const stores = await db.store.findMany({
      where: { ownerId: req.user.id },
      include: { ratings: true },
    });
    const ratings = stores.flatMap((s) => s.ratings);
    res.json({
      stores: stores.length,
      ratings: ratings.length,
      average: ratings.length
        ? ratings.reduce((a, r) => a + r.rating, 0) / ratings.length
        : 0,
      distribution: [1, 2, 3, 4, 5].map((n) => ({
        rating: n,
        count: ratings.filter((r) => r.rating === n).length,
      })),
    });
  }),
);
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err instanceof z.ZodError)
    return res
      .status(400)
      .json({ error: err.issues[0]?.message || "Please check your details." });
  if (err.code === "P2002")
    return res.status(409).json({ error: "That email is already in use." });
  if (err.code === "P2025") return res.status(404).json({ error: "Record not found." });
  res.status(500).json({ error: "Something went wrong. Please try again." });
});
app.listen(process.env.PORT || 4000, () =>
  console.log(`RateWise API listening on ${process.env.PORT || 4000}`),
);
