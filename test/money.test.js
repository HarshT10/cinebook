import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseAmount, formatCents } from '../src/money.js';
import { LedgerError } from '../src/errors.js';

test('money: parses whole number', () => assert.equal(parseAmount('12'), 1200));
test('money: parses one decimal', () => assert.equal(parseAmount('12.5'), 1250));
test('money: parses two decimals', () => assert.equal(parseAmount('0.07'), 7));
test('money: avoids float error (19.99)', () => assert.equal(parseAmount('19.99'), 1999));
test('money: rejects abc', () => assert.throws(() => parseAmount('abc'), LedgerError));
test('money: rejects zero', () => assert.throws(() => parseAmount('0'), LedgerError));
test('money: rejects negative', () => assert.throws(() => parseAmount('-5'), LedgerError));
test('money: rejects 3 decimals', () => assert.throws(() => parseAmount('1.234'), LedgerError));
test('money: rejects empty', () => assert.throws(() => parseAmount(''), LedgerError));
test('money: formats cents', () => assert.equal(formatCents(1250), '12.50'));
test('money: formats small', () => assert.equal(formatCents(5), '0.05'));
test('money: formats negative', () => assert.equal(formatCents(-1999), '-19.99'));
