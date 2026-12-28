import "./setup";
import { expect, test } from "bun:test";
import { ProcessSubmissionEmail } from "../src/modules/submissions/useCases/ProcessSubmissionEmail";
import { server } from "../src/server";
import { db } from "../src/shared/infra/sql";
import { createPrismaUnitOfWork } from "../src/shared/repositories/prisma";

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

async function uploadForm(path: string, form: FormData, cookie: string, method = "POST") {
	return server.handle(
		new Request(`http://localhost:3333${path}`, {
			body: form,
			headers: {
				Cookie: cookie,
				Origin: "http://localhost:5173",
			},
			method,
		}),
	);
}

async function createSession(
	role: "user" | "author" | "reviewer" | "editor" | "admin" | "editor_in_chief" = "user",
	name = "Test User",
) {
	const email = `${crypto.randomUUID()}@example.com`;
	const signup = await request("/auth/sign-up/email", "POST", {
		email,
		name,
		password: "local-test-password",
	});
	if (signup.status !== 200) throw new Error(`Signup failed with status ${signup.status}`);
	const cookie = signup.headers
		.getSetCookie()
		.map(value => value.split(";")[0])
		.join("; ");
	const user = await db.orm.public.User.where({ email }).firstOrThrow();
	if (role !== "user") {
		await db.orm.public.User.where({ id: user.id }).update({ role });
	}
	return { cookie, email, userId: user.id };
}

function sampleSubmissionPayload(overrides: Record<string, unknown> = {}) {
	return {
		abstract: "An in-depth philosophical analysis of contemporary administrative reform.",
		authorAddress: "12 Nguyen Van Bao Street, Ho Chi Minh City, Vietnam",
		authorAffiliation: "Industrial University of Ho Chi Minh City (IUH), Vietnam",
		authorBio: "Professor of Political Philosophy.",
		authorOrcidUrl: "0009-0005-1223-5522",
		authorTitle: "PhD",
		blindReviewConfirmed: true,
		conditionsAccepted: true,
		copyrightAccepted: true,
		keywords: ["philosophy", "administration", "reform"],
		section: "artigos",
		title: "Ho Chi Minh's thought on building the state administration",
		...overrides,
	};
}

test("full submission lifecycle, blind review isolation, official ACC + APC PDFs, revisions and email attachments", async () => {
	const author = await createSession("author", "Dang Thi Minh Phuong");
	const reviewer = await createSession("reviewer", "Anonymous Reviewer");
	const editor = await createSession("editor", "Aran Leite de Gusmão");
	const eic = await createSession("editor_in_chief", "Prof. Dr. Betto Leite da Silva");

	// Non-editorial author cannot submit to editorial section
	const editorialAttempt = await request(
		"/submissions/",
		"POST",
		sampleSubmissionPayload({ section: "editorial" }),
		author.cookie,
	);
	expect(editorialAttempt.status).toBe(403);
	expect(await editorialAttempt.json()).toEqual({ error: "EDITORIAL_SECTION_FORBIDDEN" });

	// Author creates submission preserving a legacy UFPB submission number
	const createRes = await request(
		"/submissions/",
		"POST",
		sampleSubmissionPayload({ submissionNumber: 74876 }),
		author.cookie,
	);
	if (createRes.status !== 200) {
		throw new Error(`Create failed (${createRes.status}): ${await createRes.text()}`);
	}
	expect(createRes.status).toBe(200);
	const created = await createRes.json();
	expect(created.submissionNumber).toBe(74876);
	expect(created.status).toBe("queued");

	// Reject .pdf for manuscript role
	const badForm = new FormData();
	badForm.set("role", "manuscript");
	badForm.set("file", new File(["%PDF-1.4"], "paper.pdf", { type: "application/pdf" }));
	const badUpload = await uploadForm(`/submissions/${created.id}/files`, badForm, author.cookie);
	expect(badUpload.status).toBe(422);
	expect(await badUpload.json()).toEqual({ error: "INVALID_FILE_TYPE" });

	// Upload .docx manuscript and .pdf credentials
	const msForm = new FormData();
	msForm.set("role", "manuscript");
	msForm.set(
		"file",
		new File(["anonymous manuscript body"], "manuscript.docx", {
			type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
		}),
	);
	const msRes = await uploadForm(`/submissions/${created.id}/files`, msForm, author.cookie);
	expect(msRes.status).toBe(200);
	const msFile = await msRes.json();

	const credForm = new FormData();
	credForm.set("role", "credentials");
	credForm.set("file", new File(["%PDF-1.4 author bio"], "credentials.pdf", { type: "application/pdf" }));
	const credRes = await uploadForm(`/submissions/${created.id}/files`, credForm, author.cookie);
	expect(credRes.status).toBe(200);
	const credFile = await credRes.json();

	// Editor assigns reviewer -> transitions queued -> in_review
	const assignRes = await request(
		`/submissions/admin/${created.id}/reviewers`,
		"POST",
		{ reviewerId: reviewer.userId },
		editor.cookie,
	);
	expect(assignRes.status).toBe(200);
	const assignment = await assignRes.json();

	// Assigned reviewer sees anonymized submission (no author name/affiliation, no credentials file)
	const revDetailRes = await request(`/submissions/${created.id}`, "GET", undefined, reviewer.cookie);
	expect(revDetailRes.status).toBe(200);
	const revDetail = await revDetailRes.json();
	expect(revDetail.authorName).toBeNull();
	expect(revDetail.authorAffiliation).toBeNull();
	expect(revDetail.files.some((f: { role: string }) => f.role === "credentials")).toBe(false);

	// Reviewer can download manuscript, but gets 403 for credentials
	const dlMs = await request(
		`/submissions/${created.id}/files/${msFile.id}`,
		"GET",
		undefined,
		reviewer.cookie,
	);
	expect(dlMs.status).toBe(200);
	const dlCred = await request(
		`/submissions/${created.id}/files/${credFile.id}`,
		"GET",
		undefined,
		reviewer.cookie,
	);
	expect(dlCred.status).toBe(403);

	// Reviewer submits review
	const submitRevRes = await request(
		`/submissions/reviews/${assignment.id}`,
		"POST",
		{
			commentsToAuthor: "Well-argued manuscript.",
			commentsToEditor: "Recommend acceptance.",
			recommendation: "approve",
		},
		reviewer.cookie,
	);
	expect(submitRevRes.status).toBe(200);
	expect((await submitRevRes.json()).status).toBe("completed");

	// Editor accepts with APC enabled -> automatically issues ACC and APC official documents
	const year = new Date().getUTCFullYear();
	const acceptRes = await request(
		`/submissions/admin/${created.id}/decision`,
		"PATCH",
		{
			apcAmountCents: 65000,
			apcCurrency: "USD",
			chargeApc: true,
			decisionNotes: "Accepted for publication.",
			editorInChiefId: eic.userId,
			managingEditorId: editor.userId,
			status: "approved",
			targetIssue: "3",
			targetVolume: "13",
			targetYear: year,
		},
		editor.cookie,
	);
	expect(acceptRes.status).toBe(200);
	const accepted = await acceptRes.json();
	expect(accepted.status).toBe("approved");
	expect(accepted.apcCharged).toBe(true);
	expect(accepted.documents).toHaveLength(2);

	const accDoc = accepted.documents.find((d: { type: string }) => d.type === "ACC");
	const apcDoc = accepted.documents.find((d: { type: string }) => d.type === "APC");
	expect(accDoc.documentCode).toBe(`ARF-ACC-${year}-74876`);
	expect(apcDoc.documentCode).toBe(`ARF-APC-${year}-74876`);

	// Download both generated PDFs and verify they are valid PDF documents
	const accPdfRes = await request(
		`/submissions/${created.id}/documents/${accDoc.id}/pdf`,
		"GET",
		undefined,
		author.cookie,
	);
	expect(accPdfRes.status).toBe(200);
	expect(accPdfRes.headers.get("content-type")).toBe("application/pdf");
	const accBuf = Buffer.from(await accPdfRes.arrayBuffer());
	expect(accBuf.subarray(0, 5).toString("utf8")).toBe("%PDF-");

	const apcPdfRes = await request(
		`/submissions/${created.id}/documents/${apcDoc.id}/pdf`,
		"GET",
		undefined,
		author.cookie,
	);
	expect(apcPdfRes.status).toBe(200);
	const apcBuf = Buffer.from(await apcPdfRes.arrayBuffer());
	expect(apcBuf.subarray(0, 5).toString("utf8")).toBe("%PDF-");

	// Re-issue ACC as a revision (-R2) and issue a second APC invoice (-02)
	const revAccRes = await request(
		`/submissions/admin/${created.id}/documents`,
		"POST",
		{ isRevision: true, type: "ACC" },
		editor.cookie,
	);
	expect(revAccRes.status).toBe(200);
	expect((await revAccRes.json()).documentCode).toBe(`ARF-ACC-${year}-74876-R2`);

	const secondApcRes = await request(
		`/submissions/admin/${created.id}/documents`,
		"POST",
		{ amountCents: 30000, newSequence: true, type: "APC" },
		editor.cookie,
	);
	expect(secondApcRes.status).toBe(200);
	expect((await secondApcRes.json()).documentCode).toBe(`ARF-APC-${year}-74876-02`);

	// Verify outbox acceptance email worker attaches both ACC and APC PDFs and is idempotent
	const outboxEvents = await db.orm.public.OutboxEvent.where({
		aggregateId: created.id,
		type: "submission.status_changed",
	}).all();
	expect(outboxEvents.length).toBeGreaterThanOrEqual(1);
	const acceptEvent = outboxEvents[outboxEvents.length - 1]!;

	const sentMails: Array<{ attachments?: Array<{ filename: string }>; to?: string }> = [];
	const emailProcessor = new ProcessSubmissionEmail(createPrismaUnitOfWork(db), async msg => {
		sentMails.push(msg as { attachments?: Array<{ filename: string }>; to?: string });
		return {} as never;
	});

	await emailProcessor.execute({
		aggregateId: acceptEvent.aggregateId,
		id: acceptEvent.id,
		payload: acceptEvent.payload as Record<string, unknown>,
		type: acceptEvent.type,
		userId: acceptEvent.userId,
	});
	// Second execution must be a no-op (idempotent via ProcessedMessage)
	await emailProcessor.execute({
		aggregateId: acceptEvent.aggregateId,
		id: acceptEvent.id,
		payload: acceptEvent.payload as Record<string, unknown>,
		type: acceptEvent.type,
		userId: acceptEvent.userId,
	});

	expect(sentMails).toHaveLength(1);
	expect(sentMails[0]?.to).toBe(author.email);
	expect(sentMails[0]?.attachments?.map(a => a.filename).sort()).toEqual([
		`ARF-ACC-${year}-74876.pdf`,
		`ARF-APC-${year}-74876.pdf`,
	]);
});

test("rejected submission is terminal and user roles/signatures endpoints enforce permissions", async () => {
	const author = await createSession("author", "Author Two");
	const editor = await createSession("editor", "Editor Two");
	const admin = await createSession("admin", "Admin User");

	const createRes = await request("/submissions/", "POST", sampleSubmissionPayload(), author.cookie);
	expect(createRes.status).toBe(200);
	const sub = await createRes.json();
	expect(sub.submissionNumber).toBeGreaterThanOrEqual(100000);

	// Reject submission
	const rejectRes = await request(
		`/submissions/admin/${sub.id}/decision`,
		"PATCH",
		{ decisionNotes: "Out of scope.", status: "rejected" },
		editor.cookie,
	);
	expect(rejectRes.status).toBe(200);

	// Cannot transition out of rejected
	const retryRes = await request(
		`/submissions/admin/${sub.id}/decision`,
		"PATCH",
		{ status: "approved" },
		editor.cookie,
	);
	expect(retryRes.status).toBe(409);
	expect(await retryRes.json()).toEqual({ error: "INVALID_STATUS_TRANSITION" });

	// Non-admin cannot change roles; admin can promote to editor_in_chief
	const forbiddenRole = await request(
		`/users/admin/${author.userId}/role`,
		"PATCH",
		{ role: "editor_in_chief" },
		editor.cookie,
	);
	expect(forbiddenRole.status).toBe(403);

	const okRole = await request(
		`/users/admin/${author.userId}/role`,
		"PATCH",
		{ role: "editor_in_chief" },
		admin.cookie,
	);
	expect(okRole.status).toBe(200);
	expect((await okRole.json()).role).toBe("editor_in_chief");
});
