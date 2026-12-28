import { ArticleRepository } from "@/modules/issues/repositories/ArticleRepository";
import { IssueRepository } from "@/modules/issues/repositories/IssueRepository";
import { NewsRepository } from "@/modules/news/repositories/NewsRepository";
import { VariantRepository } from "@/modules/variants/repositories/VariantRepository";
import { PrismaOutbox } from "@/shared/infra/outbox/PrismaOutbox";
import { afterCommit, type DatabaseClient, withTransaction } from "@/shared/infra/sql";
import type { KernelUnitOfWork, Repositories } from "@/shared/repositories";
import type { TxClient } from "@/shared/repositories/UnitOfWork";
export function buildPrismaRepositories(db: TxClient): Repositories {
	return {
		articles: new ArticleRepository(db),
		db,
		issues: new IssueRepository(db),
		news: new NewsRepository(db),
		outbox: new PrismaOutbox(db),
		variants: new VariantRepository(db),
	};
}
export function createPrismaUnitOfWork(db: DatabaseClient): KernelUnitOfWork {
	return {
		repos: buildPrismaRepositories(db),
		async run(fn) {
			return withTransaction(tx => fn(buildPrismaRepositories(tx), afterCommit));
		},
	};
}
