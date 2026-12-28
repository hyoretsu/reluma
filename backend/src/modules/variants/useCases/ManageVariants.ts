import { invalidateVariantOriginsCache } from "@/shared/infra/elysia/corsOrigins";
import type { KernelUnitOfWork } from "@/shared/repositories";
import type { CreateVariantBody, UpdateVariantBody } from "../dtos";

export class ManageVariants {
	constructor(private readonly uow: KernelUnitOfWork) {}
	list() {
		return this.uow.repos.variants.list();
	}
	find(id: string) {
		return this.uow.repos.variants.find(id);
	}
	create(data: CreateVariantBody) {
		return this.uow.run(async ({ variants }) => {
			const created = await variants.create(data);
			invalidateVariantOriginsCache();
			return created;
		});
	}
	update(id: string, data: UpdateVariantBody) {
		return this.uow.run(async ({ variants }) => {
			const updated = await variants.update(id, data);
			invalidateVariantOriginsCache();
			return updated;
		});
	}
	delete(id: string) {
		return this.uow.run(async ({ variants }) => {
			const deleted = await variants.delete(id);
			invalidateVariantOriginsCache();
			return deleted;
		});
	}
}
