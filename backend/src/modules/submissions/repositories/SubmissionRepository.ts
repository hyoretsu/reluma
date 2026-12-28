import type { DatabaseClient } from "@/shared/infra/sql";

const DEFAULT_START_SUBMISSION_NUMBER = 100000;

export class SubmissionRepository {
	constructor(private readonly db: DatabaseClient) {}

	async nextSubmissionNumber(): Promise<number> {
		const latest = await this.db.orm.public.Submission.orderBy(row => row.submissionNumber.desc())
			.select("submissionNumber")
			.first();
		if (!latest) return DEFAULT_START_SUBMISSION_NUMBER;
		return Math.max(DEFAULT_START_SUBMISSION_NUMBER, latest.submissionNumber + 1);
	}

	async findById(id: string) {
		return this.db.orm.public.Submission.where({ id }).first();
	}

	async findCoauthors(submissionId: string) {
		return this.db.orm.public.SubmissionCoauthor.where({ submissionId })
			.orderBy(row => row.order.asc())
			.all();
	}

	async findFiles(submissionId: string) {
		return this.db.orm.public.SubmissionFile.where({ submissionId })
			.orderBy(row => row.createdAt.asc())
			.all();
	}

	async findFileById(submissionId: string, fileId: string) {
		return this.db.orm.public.SubmissionFile.where({ id: fileId, submissionId }).first();
	}

	async nextFileVersion(submissionId: string, role: string): Promise<number> {
		const latest = await this.db.orm.public.SubmissionFile.where({ role, submissionId })
			.orderBy(row => row.version.desc())
			.select("version")
			.first();
		return (latest?.version ?? 0) + 1;
	}

	async findReviews(submissionId: string) {
		return this.db.orm.public.ReviewAssignment.where({ submissionId })
			.orderBy(row => row.createdAt.asc())
			.all();
	}

	async findReviewForUser(submissionId: string, reviewerId: string) {
		return this.db.orm.public.ReviewAssignment.where({ reviewerId, submissionId }).first();
	}

	async findReviewById(assignmentId: string) {
		return this.db.orm.public.ReviewAssignment.where({ id: assignmentId }).first();
	}

	async findDocuments(submissionId: string) {
		return this.db.orm.public.OfficialDocument.where({ submissionId })
			.orderBy(row => row.createdAt.asc())
			.all();
	}

	async findDocumentById(submissionId: string, documentId: string) {
		return this.db.orm.public.OfficialDocument.where({ id: documentId, submissionId }).first();
	}

	async findLatestDocument(submissionId: string, type: string, issueYear: number) {
		return this.db.orm.public.OfficialDocument.where({ issueYear, submissionId, type })
			.orderBy([row => row.sequenceNumber.desc(), row => row.revisionNumber.desc()])
			.first();
	}
}
