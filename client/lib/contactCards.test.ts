// Run: npm test --workspace=client
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { contactPreview, dialable, parseContactCards } from './contactCards';
import { filePreview, isMediaPlaceholder } from './media';

describe('shared contact cards', () => {
  test('one card per line: the name, then its numbers', () => {
    assert.deepEqual(parseContactCards('John Doe · +971 50 123 4567 · +971 4 123 4567\nSara Ali · +966500000001'), [
      { name: 'John Doe', phones: ['+971 50 123 4567', '+971 4 123 4567'] },
      { name: 'Sara Ali', phones: ['+966500000001'] },
    ]);
  });
  test('no name (just a number), no number, and old cards saved as "[contacts]"', () => {
    assert.deepEqual(parseContactCards('+44 7911 123456'), [{ name: null, phones: ['+44 7911 123456'] }]);
    assert.deepEqual(parseContactCards('TyresCart'), [{ name: 'TyresCart', phones: [] }]);
    assert.deepEqual(parseContactCards('[contacts]'), []);
    assert.deepEqual(parseContactCards(''), []);
  });
  test('previews: the chat list, reply quotes and notifications', () => {
    assert.equal(contactPreview('John Doe · +971 50 123 4567'), '👤 John Doe');
    assert.equal(contactPreview('John Doe · +971 50 123 4567\nSara Ali · +966500000001'), '👤 John Doe +1');
    assert.equal(contactPreview('+44 7911 123456'), '👤 +44 7911 123456');
    assert.equal(contactPreview('[contacts]'), '👤 Contact');
    assert.equal(filePreview({ type: 'contacts', body: '[contacts]' }), '👤 Contact');
    assert.equal(filePreview({ type: 'contacts', body: 'John Doe · +971 50 123 4567' }), '👤 John Doe');
    assert.ok(isMediaPlaceholder('[contacts]'));
  });
  test('numbers to copy or call', () => {
    assert.equal(dialable('+971 50 123 4567'), '+971501234567');
    assert.equal(dialable('050-123 4567'), '0501234567');
  });
});
