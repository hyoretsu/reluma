import "./setup";
import { afterAll, expect, test } from "bun:test";
import { server } from "../src/server";
import { cache } from "../src/shared/infra/cache";
import { db } from "../src/shared/infra/sql";

await server.modules;
server.compile();

afterAll(async () => {
	await cache.close();
});

async function request(path: string, method = "GET", body?: unknown, cookie = "") {
	return server.handle(
		new Request(`http://localhost:3333${path}`, {
			headers: { "Content-Type": "application/json", Cookie: cookie, Origin: "http://localhost:5173" },
			method,
			...(body === undefined ? {} : { body: JSON.stringify(body) }),
		}),
	);
}

async function createUserWithRole(role: "user" | "editor" | "admin") {
	const email = `${crypto.randomUUID()}@example.com`;
	const signup = await request("/auth/sign-up/email", "POST", {
		email,
		name: `Test ${role}`,
		password: "local-test-password",
	});
	if (signup.status !== 200) throw new Error(`Signup failed: ${signup.status}`);
	const cookie = signup.headers
		.getSetCookie()
		.map(value => value.split(";")[0])
		.join("; ");
	const user = await db.orm.public.User.where({ email }).firstOrThrow();
	if (role !== "user") {
		await db.orm.public.User.where({ id: user.id }).update({ role });
	}
	return { cookie, user };
}

test("issues & articles: RBAC, lifecycle, single-current invariant, views, and cache invalidation", async () => {
	const { cookie: userCookie } = await createUserWithRole("user");
	const { cookie: editorCookie } = await createUserWithRole("editor");
	const { cookie: adminCookie } = await createUserWithRole("admin");

	// Public list works unauthenticated (initially empty)
	const initialPublicList = await request("/issues");
	expect(initialPublicList.status).toBe(200);
	expect(await initialPublicList.json()).toEqual([]);

	// Admin endpoints reject unauthenticated (401) and ordinary users (403)
	expect((await request("/issues/admin")).status).toBe(401);
	expect((await request("/issues/admin", "GET", undefined, userCookie)).status).toBe(403);
	expect((await request("/issues/admin", "GET", undefined, editorCookie)).status).toBe(200);
	expect((await request("/issues/admin", "GET", undefined, adminCookie)).status).toBe(200);

	// Invalid payload returns 422
	expect(
		(
			await request(
				"/issues",
				"POST",
				{ issueLabel: "1", number: 0, title: "Bad", volume: 1, year: 2026 },
				adminCookie,
			)
		).status,
	).toBe(422);

	// Setting isCurrent on a draft returns 422 CANNOT_SET_DRAFT_AS_CURRENT
	const draftCurrentRes = await request(
		"/issues",
		"POST",
		{
			isCurrent: true,
			issueLabel: "1",
			number: 10,
			publishedAt: null,
			title: "Draft Current",
			volume: 10,
			year: 2026,
		},
		adminCookie,
	);
	expect(draftCurrentRes.status).toBe(422);
	expect(await draftCurrentRes.json()).toEqual({ error: "CANNOT_SET_DRAFT_AS_CURRENT" });

	// Create draft issue -> visible in admin, hidden from public
	const draftRes = await request(
		"/issues",
		"POST",
		{
			issueLabel: "1",
			number: 10,
			publishedAt: null,
			title: "Draft Issue",
			volume: 10,
			year: 2026,
		},
		editorCookie,
	);
	expect(draftRes.status).toBe(200);
	const draftIssue = await draftRes.json();
	expect(draftIssue.publishedAt).toBeNull();

	const adminList = await (await request("/issues/admin", "GET", undefined, adminCookie)).json();
	expect(adminList.some((i: { id: string }) => i.id === draftIssue.id)).toBe(true);
	expect(await (await request("/issues")).json()).toEqual([]);
	expect((await request("/issues/10")).status).toBe(404);
	expect((await request("/issues/invalid-number")).status).toBe(422);

	// Duplicate issue number returns 409 DUPLICATE_ISSUE_NUMBER
	const dupRes = await request(
		"/issues",
		"POST",
		{
			issueLabel: "2",
			number: 10,
			title: "Duplicate Number",
			volume: 10,
			year: 2026,
		},
		adminCookie,
	);
	expect(dupRes.status).toBe(409);
	expect(await dupRes.json()).toEqual({ error: "DUPLICATE_ISSUE_NUMBER" });

	// Publish draft and set as current -> immediately visible in public list and /issues/current (cache invalidated)
	const publishRes = await request(
		`/issues/${draftIssue.id}`,
		"PATCH",
		{
			isCurrent: true,
			publishedAt: "2026-06-01T00:00:00.000Z",
		},
		adminCookie,
	);
	expect(publishRes.status).toBe(200);
	const publishedIssue = await publishRes.json();
	expect(publishedIssue.isCurrent).toBe(true);

	const publicList1 = await (await request("/issues")).json();
	expect(publicList1).toHaveLength(1);
	expect(publicList1[0].id).toBe(draftIssue.id);

	const current1 = await (await request("/issues/current")).json();
	expect(current1.id).toBe(draftIssue.id);

	// Create a second published issue with isCurrent: true -> atomically unsets first
	const secondRes = await request(
		"/issues",
		"POST",
		{
			isCurrent: true,
			issueLabel: "2",
			number: 11,
			publishedAt: "2026-12-01T00:00:00.000Z",
			title: "Second Issue",
			volume: 11,
			year: 2026,
		},
		adminCookie,
	);
	expect(secondRes.status).toBe(200);
	const secondIssue = await secondRes.json();
	expect(secondIssue.isCurrent).toBe(true);

	const firstAfterRes = await (
		await request(`/issues/admin/${draftIssue.id}`, "GET", undefined, adminCookie)
	).json();
	expect(firstAfterRes.isCurrent).toBe(false);

	const current2 = await (await request("/issues/current")).json();
	expect(current2.id).toBe(secondIssue.id);

	// Add articles across sections and verify section + position ordering
	const artReview = await (
		await request(
			`/issues/${secondIssue.id}/articles`,
			"POST",
			{
				authors: ["Reviewer A"],
				doi: "10.1234/auf.review.1",
				position: 0,
				section: "REVIEWS",
				title: "Book Review",
			},
			editorCookie,
		)
	).json();
	const artEditorial = await (
		await request(
			`/issues/${secondIssue.id}/articles`,
			"POST",
			{
				authors: ["Editor Chief"],
				doi: "10.1234/auf.ed.1",
				position: 0,
				section: "EDITORIAL",
				title: "Editorial Note",
			},
			editorCookie,
		)
	).json();
	const artMain2 = await (
		await request(
			`/issues/${secondIssue.id}/articles`,
			"POST",
			{
				authors: ["Author Two"],
				position: 2,
				section: "ARTICLES",
				title: "Second Article",
			},
			editorCookie,
		)
	).json();
	const artMain1 = await (
		await request(
			`/issues/${secondIssue.id}/articles`,
			"POST",
			{
				abstract: "An abstract",
				authors: ["Author One"],
				keywords: ["philosophy", "kant"],
				pages: "p. 7-20",
				position: 1,
				section: "ARTICLES",
				title: "First Article",
			},
			editorCookie,
		)
	).json();

	// Duplicate DOI returns 409 DUPLICATE_ARTICLE_DOI
	const dupDoiRes = await request(
		`/issues/${secondIssue.id}/articles`,
		"POST",
		{
			authors: ["Other Author"],
			doi: "10.1234/auf.ed.1",
			section: "ARTICLES",
			title: "Duplicate DOI",
		},
		adminCookie,
	);
	expect(dupDoiRes.status).toBe(409);
	expect(await dupDoiRes.json()).toEqual({ error: "DUPLICATE_ARTICLE_DOI" });

	const issueWithArticles = await (await request("/issues/11")).json();
	expect(issueWithArticles.articles.map((a: { id: string }) => a.id)).toEqual([
		artEditorial.id,
		artMain1.id,
		artMain2.id,
		artReview.id,
	]);

	// Fetching article detail increments views atomically
	const view1 = await (await request(`/issues/11/articles/${artMain1.id}`)).json();
	expect(view1.views).toBe(1);
	expect(view1.issue.number).toBe(11);
	const view2 = await (await request(`/issues/11/articles/${artMain1.id}`)).json();
	expect(view2.views).toBe(2);

	// Update article
	const patchArtRes = await request(
		`/issues/${secondIssue.id}/articles/${artMain1.id}`,
		"PATCH",
		{ title: "First Article Updated" },
		adminCookie,
	);
	expect(patchArtRes.status).toBe(200);
	expect((await patchArtRes.json()).title).toBe("First Article Updated");

	// Delete issue cascades articles and invalidates cache
	expect((await request(`/issues/${secondIssue.id}`, "DELETE", undefined, adminCookie)).status).toBe(200);
	expect((await request("/issues/11")).status).toBe(404);
	expect((await request(`/issues/11/articles/${artMain1.id}`)).status).toBe(404);

	const publicListAfterDelete = await (await request("/issues")).json();
	expect(publicListAfterDelete).toHaveLength(1);
	expect(publicListAfterDelete[0].id).toBe(draftIssue.id);
});
