import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, extname, resolve } from "node:path";
import type { SubmissionFileRole } from "../../dtos";
import { SubmissionDomainError } from "../../errors";

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

const MANUSCRIPT_EXTENSIONS = new Set([".doc", ".docx", ".odt", ".rtf"]);
const SUPPLEMENTARY_EXTENSIONS = new Set([".doc", ".docx", ".odt", ".rtf", ".pdf"]);

export class SubmissionFileStorage {
	private readonly baseDir: string;

	constructor(baseDir = process.env.STORAGE_DIR || process.env.STATIC_DIR || "./storage") {
		this.baseDir = resolve(baseDir);
	}

	validate(role: SubmissionFileRole, file: File): string {
		if (file.size > MAX_FILE_SIZE_BYTES) {
			throw new SubmissionDomainError("FILE_TOO_LARGE", 422);
		}
		const ext = extname(file.name).toLowerCase();
		const isManuscriptRole = role === "manuscript" || role === "revision";
		const allowed = isManuscriptRole ? MANUSCRIPT_EXTENSIONS : SUPPLEMENTARY_EXTENSIONS;

		if (!allowed.has(ext) || (isManuscriptRole && file.type === "application/pdf")) {
			throw new SubmissionDomainError("INVALID_FILE_TYPE", 422);
		}
		return ext;
	}

	async save(submissionId: string, file: File): Promise<{ sizeBytes: number; storageKey: string }> {
		const ext = extname(file.name).toLowerCase() || ".bin";
		const storageKey = `submissions/${submissionId}/${crypto.randomUUID()}${ext}`;
		const fullPath = resolve(this.baseDir, storageKey);
		await mkdir(dirname(fullPath), { recursive: true });
		const buffer = Buffer.from(await file.arrayBuffer());
		await writeFile(fullPath, buffer);
		return { sizeBytes: buffer.byteLength, storageKey };
	}

	async read(storageKey: string): Promise<Buffer> {
		const fullPath = resolve(this.baseDir, storageKey);
		return readFile(fullPath);
	}
}
