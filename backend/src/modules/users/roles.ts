export const USER_ROLES = ["user", "author", "reviewer", "editor", "admin", "editor_in_chief"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export function isEditorialRole(role: string | null | undefined): boolean {
	return role === "editor" || role === "admin" || role === "editor_in_chief";
}

export function isAdminRole(role: string | null | undefined): boolean {
	return role === "admin" || role === "editor_in_chief";
}

export function isEditorInChief(role: string | null | undefined): boolean {
	return role === "editor_in_chief";
}

export function isReviewerRole(role: string | null | undefined): boolean {
	return role === "reviewer" || isEditorialRole(role);
}
