import { Body, Container, Head, Heading, Hr, Html, Preview, Text } from "@react-email/components";

export interface SubmissionConfirmationEmailProps {
	authorName: string;
	journalName: string;
	protocolCode: string;
	section: string;
	title: string;
}

export function SubmissionConfirmationEmail({
	authorName,
	journalName,
	protocolCode,
	section,
	title,
}: SubmissionConfirmationEmailProps) {
	return (
		<Html>
			<Head />
			<Preview>Submission received — {protocolCode}</Preview>
			<Body style={{ backgroundColor: "#f8fafc", fontFamily: "sans-serif", padding: "24px" }}>
				<Container style={{ backgroundColor: "#ffffff", borderRadius: "8px", padding: "24px" }}>
					<Heading as="h2" style={{ color: "#1e293b", marginBottom: "12px" }}>
						{journalName}
					</Heading>
					<Text>Dear {authorName},</Text>
					<Text>
						Your manuscript <strong>“{title}”</strong> has been successfully received in the{" "}
						<strong>{section}</strong> section.
					</Text>
					<Text>
						<strong>Protocol code:</strong> {protocolCode}
					</Text>
					<Hr />
					<Text style={{ color: "#64748b", fontSize: "12px" }}>
						This confirmation email serves as official proof of submission.
					</Text>
				</Container>
			</Body>
		</Html>
	);
}

export interface SubmissionDecisionEmailProps {
	apcCharged?: boolean;
	authorName: string;
	decisionNotes?: string | null;
	journalName: string;
	protocolCode: string;
	status: string;
	title: string;
}

export function SubmissionDecisionEmail({
	apcCharged,
	authorName,
	decisionNotes,
	journalName,
	protocolCode,
	status,
	title,
}: SubmissionDecisionEmailProps) {
	const isApproved = status === "approved";
	return (
		<Html>
			<Head />
			<Preview>
				{isApproved ? `Manuscript accepted — ${protocolCode}` : `Editorial update — ${protocolCode}`}
			</Preview>
			<Body style={{ backgroundColor: "#f8fafc", fontFamily: "sans-serif", padding: "24px" }}>
				<Container style={{ backgroundColor: "#ffffff", borderRadius: "8px", padding: "24px" }}>
					<Heading as="h2" style={{ color: "#1e293b", marginBottom: "12px" }}>
						{journalName}
					</Heading>
					<Text>Dear {authorName},</Text>
					<Text>
						There is an editorial update on your manuscript <strong>“{title}”</strong> (
						{protocolCode}).
					</Text>
					<Text>
						<strong>New status:</strong> {status}
					</Text>
					{isApproved ? (
						<Text>
							Please find your official Letter of Acceptance attached to this email
							{apcCharged
								? ", together with the Article Processing Charge (APC) invoice."
								: "."}
						</Text>
					) : null}
					{decisionNotes ? (
						<Text>
							<strong>Editorial notes:</strong> {decisionNotes}
						</Text>
					) : null}
				</Container>
			</Body>
		</Html>
	);
}

export interface ReviewerAssignedEmailProps {
	dueAt: string;
	journalName: string;
	reviewerName: string;
	section: string;
	title: string;
}

export function ReviewerAssignedEmail({
	dueAt,
	journalName,
	reviewerName,
	section,
	title,
}: ReviewerAssignedEmailProps) {
	return (
		<Html>
			<Head />
			<Preview>Peer review invitation — {title}</Preview>
			<Body style={{ backgroundColor: "#f8fafc", fontFamily: "sans-serif", padding: "24px" }}>
				<Container style={{ backgroundColor: "#ffffff", borderRadius: "8px", padding: "24px" }}>
					<Heading as="h2" style={{ color: "#1e293b", marginBottom: "12px" }}>
						{journalName}
					</Heading>
					<Text>Dear {reviewerName},</Text>
					<Text>
						You have been invited to conduct a double-blind peer review for the manuscript{" "}
						<strong>“{title}”</strong> ({section}).
					</Text>
					<Text>
						<strong>Review due date:</strong> {dueAt.slice(0, 10)}
					</Text>
				</Container>
			</Body>
		</Html>
	);
}
