import "./setup";
import { expect, test } from "bun:test";
import { server } from "../src/server";
import { db } from "../src/shared/infra/sql";

await server.modules;
server.compile();

async function request(path: string, method = "GET", body?: unknown, cookie = "") {
	return server.handle(
		new Request(`http://localhost:3333${path}`, {
			headers: {
				"Content-Type": "application/json",
				Cookie: cookie,
				Origin: "http://localhost:5173",
			},
			method,
			...(body === undefined ? {} : { body: JSON.stringify(body) }),
		}),
	);
}

async function createSession(role: "admin" | "user" = "user") {
	const email = `${crypto.randomUUID()}@example.com`;
	const signup = await request("/auth/sign-up/email", "POST", {
		email,
		name: role === "admin" ? "News Admin" : "Regular Reader",
		password: "local-test-password",
	});
	if (signup.status !== 200) throw new Error(`Signup failed with status ${signup.status}`);
	const cookie = signup.headers
		.getSetCookie()
		.map(value => value.split(";")[0])
		.join("; ");
	const user = await db.orm.public.User.where({ email }).firstOrThrow();
	if (role === "admin") {
		await db.orm.public.User.where({ id: user.id }).update({ role: "admin" });
	}
	return { cookie, email, userId: user.id };
}

async function createNewsItem(cookie: string, overrides: Record<string, unknown> = {}) {
	return request(
		"/news/admin/",
		"POST",
		{
			body: "Default announcement body.",
			title: "Default announcement title",
			...overrides,
		},
		cookie,
	);
}

test("admin authorization rejects unauthenticated, non-admin, and revoked admin requests", async () => {
	expect((await request("/news/admin/")).status).toBe(401);

	const regular = await createSession("user");
	expect((await request("/news/admin/", "GET", undefined, regular.cookie)).status).toBe(403);
	expect(
		(await request(`/news/admin/${crypto.randomUUID()}`, "GET", undefined, regular.cookie)).status,
	).toBe(403);
	expect(
		(await request("/news/admin/", "POST", { body: "Body", title: "Title" }, regular.cookie)).status,
	).toBe(403);
	expect(
		(await request(`/news/admin/${crypto.randomUUID()}`, "PATCH", { title: "Title" }, regular.cookie))
			.status,
	).toBe(403);
	expect(
		(await request(`/news/admin/${crypto.randomUUID()}`, "DELETE", undefined, regular.cookie)).status,
	).toBe(403);

	const admin = await createSession("admin");
	expect((await request("/news/admin/", "GET", undefined, admin.cookie)).status).toBe(200);
	await db.orm.public.User.where({ id: admin.userId }).update({ role: "user" });
	expect((await request("/news/admin/", "GET", undefined, admin.cookie)).status).toBe(403);
});

test("validation and duplicate slug conflicts return 422 and 409", async () => {
	const admin = await createSession("admin");

	expect((await createNewsItem(admin.cookie, { title: "   " })).status).toBe(422);
	expect((await createNewsItem(admin.cookie, { body: "   " })).status).toBe(422);
	expect((await createNewsItem(admin.cookie, { slug: "Invalid Slug!" })).status).toBe(422);
	expect((await createNewsItem(admin.cookie, { status: "archived" })).status).toBe(422);

	const slug = `announcement-${crypto.randomUUID().slice(0, 8)}`;
	expect((await createNewsItem(admin.cookie, { slug, status: "published" })).status).toBe(200);
	expect((await createNewsItem(admin.cookie, { slug, status: "published" })).status).toBe(409);
});

test("draft/publish lifecycle, sequential numbers, pinning, featured filter, pagination, and cache invalidation", async () => {
	const admin = await createSession("admin");

	// Create draft: visible in admin, hidden from public.
	const draftRes = await createNewsItem(admin.cookie, {
		body: "Draft body text.",
		status: "draft",
		title: "Draft Announcement",
	});
	expect(draftRes.status).toBe(200);
	const draft = await draftRes.json();
	expect(draft.status).toBe("draft");
	expect(draft.publishedAt).toBeNull();
	expect(draft.author?.id).toBe(admin.userId);

	expect((await request(`/news/admin/${draft.id}`, "GET", undefined, admin.cookie)).status).toBe(200);
	expect((await request(`/news/${draft.number}`)).status).toBe(404);

	const publicBefore = await (await request("/news/")).json();
	expect(publicBefore.items.some((item: { id: string }) => item.id === draft.id)).toBe(false);

	// Publish draft: sets publishedAt automatically and invalidates public cache.
	const publishRes = await request(
		`/news/admin/${draft.id}`,
		"PATCH",
		{ status: "published" },
		admin.cookie,
	);
	expect(publishRes.status).toBe(200);
	const published = await publishRes.json();
	expect(published.status).toBe("published");
	expect(published.publishedAt).toBeString();

	const publicItemRes = await request(`/news/${published.number}`);
	expect(publicItemRes.status).toBe(200);
	expect((await publicItemRes.json()).title).toBe("Draft Announcement");

	// Sequential numbering + pinned + featured.
	const featuredRes = await createNewsItem(admin.cookie, {
		body: "Featured body.",
		featured: true,
		status: "published",
		title: "Featured Announcement",
	});
	expect(featuredRes.status).toBe(200);
	const featured = await featuredRes.json();
	expect(featured.number).toBeGreaterThan(published.number);

	const pinnedRes = await createNewsItem(admin.cookie, {
		body: "Pinned body.",
		pinned: true,
		status: "published",
		title: "Pinned Announcement",
	});
	expect(pinnedRes.status).toBe(200);
	const pinned = await pinnedRes.json();
	expect(pinned.number).toBeGreaterThan(featured.number);

	// Pinned sorts first on public listing.
	const allPublic = await (await request("/news/?limit=20&page=1")).json();
	expect(allPublic.items[0].id).toBe(pinned.id);
	expect(allPublic.total).toBeGreaterThanOrEqual(3);

	// Featured filter returns only featured published items.
	const featuredList = await (await request("/news/?featured=true")).json();
	expect(featuredList.items.length).toBeGreaterThanOrEqual(1);
	expect(featuredList.items.every((item: { featured: boolean }) => item.featured)).toBe(true);

	// Pagination returns accurate total, pages, and items.
	const page1 = await (await request("/news/?limit=2&page=1")).json();
	expect(page1.items.length).toBe(2);
	expect(page1.pages).toBe(Math.max(1, Math.ceil(page1.total / 2)));

	// Cache invalidation on PATCH and DELETE.
	const updateRes = await request(
		`/news/admin/${published.id}`,
		"PATCH",
		{ title: "Updated Announcement Title" },
		admin.cookie,
	);
	expect(updateRes.status).toBe(200);
	const refetched = await (await request(`/news/${published.number}`)).json();
	expect(refetched.title).toBe("Updated Announcement Title");

	const deleteRes = await request(`/news/admin/${published.id}`, "DELETE", undefined, admin.cookie);
	expect(deleteRes.status).toBe(200);
	expect((await request(`/news/${published.number}`)).status).toBe(404);
});
