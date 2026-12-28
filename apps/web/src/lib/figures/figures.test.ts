import assert from 'node:assert/strict';
import { closeSync, existsSync, openSync, readSync } from 'node:fs';
import test from 'node:test';
import { MODELS } from './models';

const inPublic = (path: string) => new URL(`../../../public${path}`, import.meta.url);

for (const model of MODELS)
  test(`${model.id}: có file GLB và ảnh thu nhỏ`, () => {
    const head = Buffer.alloc(4);
    const fd = openSync(inPublic(model.url), 'r');
    readSync(fd, head);
    closeSync(fd);
    assert.equal(head.toString(), 'glTF');
    assert.ok(existsSync(inPublic(`/figures/${model.id}.webp`)), 'thiếu ảnh thu nhỏ');
  });
