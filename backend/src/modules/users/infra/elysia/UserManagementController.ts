import { mkdir, writeFile } from "node:fs/promises";
import { extname, resolve } from "node:path";
import Elysia, { t } from "elysia";
import { auth } from "@/shared/infra/betterAuth";
import { GlobalPlugin } from "@/shared/infra/elysia/global";
import { isAdminRole } from "../../roles";

const ALLOWED_SIGNATURE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp"]);
const MAX_SIGNATURE_BYTES = 5 * 1024 * 1024;

const UserRoleSchema = t.Union([
	t.Literal("user"),
	t.Literal("author"),
	t.Literal("reviewer"),
	t.Literal("editor"),
	t.Literal("admin"),
	t.Literal("editor_in_chief"),
]);

const UserManagementError = t.Object({
	error: t.Union([
		t.Literal("UNAUTHENTICATED"),
		t.Literal("FORBIDDEN"),
		t.Literal("USER_NOT_FOUND"),
		t.Literal("INVALID_FILE_TYPE"),
		t.Literal("FILE_TOO_LARGE"),
	]),
});

const UserProfileReturn = t.Object({
	email: t.String(),
	id: t.String(),
	name: t.String(),
	role: UserRoleSchema,
	signatureUrl: t.Nullable(t.String()),
});

export const UserManagementController = new Elysia({
	detail: { tags: ["Users"] },
	prefix: "/users",
})
	.use(GlobalPlugin)
	.resolve(async ({ db, request, status }) => {
		const session = await auth.api.getSession({ headers: request.headers });
		if (!session) return status(401, { error: "UNAUTHENTICATED" });
		const user = await db.orm.public.User.where({ id: session.user.id }).first();
		if (!user) return status(401, { error: "UNAUTHENTICATED" });
		return { currentUser: user };
	})
	.patch(
		"/me/signature",
		async ({ body, currentUser, db, status }) => {
			const ext = extname(body.file.name).toLowerCase();
			if (!ALLOWED_SIGNATURE_EXTS.has(ext)) {
				return status(422, { error: "INVALID_FILE_TYPE" });
			}
			if (body.file.size > MAX_SIGNATURE_BYTES) {
				return status(422, { error: "FILE_TOO_LARGE" });
			}

			const baseDir = resolve(
				process.env.STORAGE_DIR || process.env.STATIC_DIR || "./storage",
				"signatures",
			);
			await mkdir(baseDir, { recursive: true });
			const filePath = resolve(baseDir, `${currentUser.id}-${crypto.randomUUID()}${ext}`);
			await writeFile(filePath, Buffer.from(await body.file.arrayBuffer()));

			const updated = await db.orm.public.User.where({ id: currentUser.id }).update({
				signatureUrl: filePath,
			});
			if (!updated) return status(404, { error: "USER_NOT_FOUND" });

			return {
				email: updated.email,
				id: updated.id,
				name: updated.name,
				role: updated.role as typeof UserRoleSchema.static,
				signatureUrl: updated.signatureUrl,
			};
		},
		{
			body: t.Object({ file: t.File() }),
			response: {
				200: UserProfileReturn,
				401: UserManagementError,
				404: UserManagementError,
				422: UserManagementError,
			},
		},
	)
	.patch(
		"/admin/:id/role",
		async ({ body, currentUser, db, params, status }) => {
			if (!isAdminRole(currentUser.role)) {
				return status(403, { error: "FORBIDDEN" });
			}
			const target = await db.orm.public.User.where({ id: params.id }).first();
			if (!target) return status(404, { error: "USER_NOT_FOUND" });

			const updated = await db.orm.public.User.where({ id: params.id }).update({
				role: body.role,
			});
			if (!updated) return status(404, { error: "USER_NOT_FOUND" });

			return {
				email: updated.email,
				id: updated.id,
				name: updated.name,
				role: updated.role as typeof UserRoleSchema.static,
				signatureUrl: updated.signatureUrl,
			};
		},
		{
			body: t.Object({ role: UserRoleSchema }),
			params: t.Object({ id: t.String() }),
			response: {
				200: UserProfileReturn,
				401: UserManagementError,
				403: UserManagementError,
				404: UserManagementError,
			},
		},
	);
