#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/578e9acc1c1b4ae48c4e3b2d3e3b7e32b3b94bfe339514da1d02d3ef88883653/contract';
import startContract from '../../snapshots/578e9acc1c1b4ae48c4e3b2d3e3b7e32b3b94bfe339514da1d02d3ef88883653/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/ca8fa191638444b70d57dfa6f253a6c0fc3e72480f9ec5d08670fbf3d2391d12/contract';
import endContract from '../../snapshots/ca8fa191638444b70d57dfa6f253a6c0fc3e72480f9ec5d08670fbf3d2391d12/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'Article',
        columns: [
          col('abstract', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('authors', 'text[]', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1', many: true },
          }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('doi', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('fullText', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('issueId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('keywords', 'text[]', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1', many: true },
          }),
          col('pages', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('pdfUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('position', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('publishedAt', 'timestamp(3)', {
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('section', 'text', {
            notNull: true,
            default: lit('ARTICLES'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('views', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Article_authors_elem_not_null_2033f92a',
            sql`array_position("authors", NULL) IS NULL`,
          ),
          checkExpression(
            'Article_keywords_elem_not_null_f10c6f3f',
            sql`array_position("keywords", NULL) IS NULL`,
          ),
          checkExpression('Article_position_non_negative_check_cab1487e', sql`("position" >= 0)`),
          checkExpression(
            'Article_section_check_9da7ce49',
            sql`"section" IN ('EDITORIAL', 'ARTICLES', 'INTERVIEWS', 'TRANSLATIONS', 'REVIEWS')`,
          ),
          checkExpression('Article_views_non_negative_check_c4631e0d', sql`(views >= 0)`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'Issue',
        columns: [
          col('coverUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isCurrent', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('issueLabel', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('number', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('publishedAt', 'timestamp(3)', {
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('subtitle', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('volume', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('year', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('Issue_number_positive_check_2332d9d1', sql`(number > 0)`),
          checkExpression('Issue_volume_positive_check_4be00d29', sql`(volume > 0)`),
          checkExpression('Issue_year_min_check_921c56f3', sql`(year >= 1900)`),
        ],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Article',
        index: 'Article_doi_key',
        columns: ['doi'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'Article',
        index: 'Article_issueId_section_position_idx',
        columns: ['issueId', 'section', 'position'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Issue',
        index: 'Issue_isCurrent_idx',
        columns: ['isCurrent'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Issue',
        index: 'Issue_number_key',
        columns: ['number'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'Issue',
        index: 'Issue_publishedAt_idx',
        columns: ['publishedAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Issue',
        index: 'Issue_single_current_key_e19f1f4e',
        columns: ['isCurrent'],
        extras: { where: sql`("isCurrent" = true)`, unique: true },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Article',
        foreignKey: {
          name: 'Article_issueId_fkey',
          columns: ['issueId'],
          references: { schema: 'public', table: 'Issue', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
