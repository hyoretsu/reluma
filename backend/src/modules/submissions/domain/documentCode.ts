export type OfficialDocumentTypeCode = "ACC" | "APC" | "REC" | "PUB";

export interface BuildDocumentCodeParams {
	issueYear: number;
	prefix: string;
	revisionNumber?: number;
	sequenceNumber?: number;
	submissionNumber: number;
	type: OfficialDocumentTypeCode;
}

/**
 * Builds deterministic official document IDs:
 *   {PREFIX}-{TYPE}-{YEAR}-{SUBMISSION_NUMBER}[-{SEQ:02}][-R{REV}]
 * Examples:
 *   ARF-ACC-2026-74876
 *   ARF-APC-2026-74876
 *   ARF-ACC-2026-74876-R2
 *   ARF-APC-2026-74876-02
 *   ARF-APC-2026-74876-02-R2
 */
export function buildDocumentCode({
	issueYear,
	prefix,
	revisionNumber = 1,
	sequenceNumber = 1,
	submissionNumber,
	type,
}: BuildDocumentCodeParams): string {
	const cleanPrefix = prefix.replaceAll(/[^A-Za-z0-9]/g, "").toUpperCase() || "ARF";
	let code = `${cleanPrefix}-${type}-${issueYear}-${submissionNumber}`;
	if (sequenceNumber > 1) {
		code += `-${String(sequenceNumber).padStart(2, "0")}`;
	}
	if (revisionNumber > 1) {
		code += `-R${revisionNumber}`;
	}
	return code;
}

export function buildProtocolCode(prefix: string, year: number, submissionNumber: number): string {
	const cleanPrefix = prefix.replaceAll(/[^A-Za-z0-9]/g, "").toUpperCase() || "ARF";
	return `${cleanPrefix}-${year}-${submissionNumber}`;
}
