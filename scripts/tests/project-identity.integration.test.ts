import { expect, test } from "bun:test";
import { join } from "node:path";

const root = join(import.meta.dir, "../..");

/** Shared names would make this project and the template manage the same OpenTofu state, namespaces and containers. */
test("infrastructure never uses the template's identity", async () => {
	const files = [
		"compose.yaml",
		"compose.production.yaml",
		...new Bun.Glob("{infra,observability}/**/*.{tf,yaml,json}").scanSync({ cwd: root }),
	].filter(file => !file.includes(".terraform"));
	expect(files.length).toBeGreaterThan(20);
	const contents = await Promise.all(files.map(file => Bun.file(join(root, file)).text()));
	expect(
		files.filter((_, index) => /ts-monorepo|^name: template|"uid": "template-/m.test(contents[index]!)),
	).toEqual([]);
});
