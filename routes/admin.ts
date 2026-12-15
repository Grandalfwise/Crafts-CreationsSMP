import { Router } from "express";
import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { user } from "../db/schema.js";
import { requireApiAuth } from "../middleware/requireAuth.js";

const router = Router();

function requireApprover(req: any, res: any, next: any) {
  if (!res.locals.user?.approved) {
    return res.status(403).json({ error: "Only approved users can approve others." });
  }
  if (res.locals.user?.role !== "admin") return res.status(403).json({ error: "Admin required" });
  next();
}

router.get("/api/users/pending", requireApiAuth, requireApprover, async (req, res) => {
  const pendingUsers = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(eq(user.approved, false));

  res.json({ users: pendingUsers });
});

router.post("/api/users/:id/approve", requireApiAuth, requireApprover, async (req, res) => {
  const [updated] = await db
    .update(user)
    .set({ approved: true })
    .where(eq(user.id, req.params.id))
    .returning({ id: user.id, email: user.email, approved: user.approved });

  if (!updated) {
    return res.status(404).json({ error: "User not found" });
  }

  res.json({ user: updated });
});

router.delete("/api/users/:id/reject", requireApiAuth, requireApprover, async (req, res) => {
  await db.delete(user).where(eq(user.id, req.params.id));
  res.json({ ok: true });
});

export default router;