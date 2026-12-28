import type { ArticleRepository } from "@/modules/issues/repositories/ArticleRepository";
import type { IssueRepository } from "@/modules/issues/repositories/IssueRepository";
import type { NewsRepository } from "@/modules/news/repositories/NewsRepository";
import type { VariantRepository } from "@/modules/variants/repositories/VariantRepository";
import type { PrismaOutbox } from "@/shared/infra/outbox/PrismaOutbox";
import type { TxClient, UnitOfWork } from "./UnitOfWork";
export interface Repositories {
	articles: ArticleRepository;
	db: TxClient;
	issues: IssueRepository;
	news: NewsRepository;
	outbox: PrismaOutbox;
	variants: VariantRepository;
}
export type KernelUnitOfWork = UnitOfWork<Repositories>;
export type { UnitOfWork } from "./UnitOfWork";
