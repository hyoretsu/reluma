import { mkdir } from "node:fs/promises";
import { BrandingController } from "./modules/branding/infra/elysia/BrandingController";
import { ExampleController } from "./modules/example/infra";
import { IssueController } from "./modules/issues/infra/elysia/IssueController";
import { NewsController } from "./modules/news/infra/elysia/NewsController";
import { SubmissionController } from "./modules/submissions/infra/elysia/SubmissionController";
import { UserManagementController } from "./modules/users/infra/elysia/UserManagementController";
import { VariantController } from "./modules/variants/infra/elysia/VariantController";
import { app } from "./shared/infra/elysia";

await mkdir(process.env.STATIC_DIR!, { recursive: true });

export const server = app.use([
	ExampleController,
	VariantController,
	BrandingController,
	IssueController,
	NewsController,
	SubmissionController,
	UserManagementController,
]);
