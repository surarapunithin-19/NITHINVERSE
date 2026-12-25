import test from 'node:test';
import assert from 'node:assert/strict';
import { parseChatHistoryJson, SAMPLE_EXPORT_TEMPLATE } from './chatImportParser';

test('parseChatHistoryJson rejects empty input', () => {
  const res = parseChatHistoryJson('   ');
  assert.equal(res.ok, false);
});

test('parseChatHistoryJson rejects invalid JSON', () => {
  const res = parseChatHistoryJson('{ bad json');
  assert.equal(res.ok, false);
});

test('parseChatHistoryJson parses ChatGPT conversations array accurately', () => {
  const chatGptPayload = JSON.stringify([
    { title: 'First', mapping: {}, current_node: 'n1', is_starred: true },
    { title: 'Second', mapping: {}, current_node: 'n2' },
    { title: 'Third', mapping: {}, current_node: 'n3', is_shared: true },
  ]);
  const res = parseChatHistoryJson(chatGptPayload);
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.stats.totalConversations, 3);
    assert.equal(res.stats.importantConversations, 1);
    assert.equal(res.stats.sharedProjects, 1);
    assert.equal(res.stats.toolCounts['ChatGPT'], 3);
  }
});

test('parseChatHistoryJson parses sample multi-tool template accurately', () => {
  const res = parseChatHistoryJson(SAMPLE_EXPORT_TEMPLATE);
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.stats.totalConversations, 5);
    assert.equal(res.stats.importantConversations, 3);
    assert.equal(res.stats.sharedProjects, 2);
    assert.equal(res.stats.toolCounts['Claude'], 1);
    assert.equal(res.stats.toolCounts['Google Gemini'], 1);
    assert.equal(res.stats.toolCounts['ChatGPT'], 1);
    assert.equal(res.stats.toolCounts['Codex'], 1);
    assert.equal(res.stats.toolCounts['Google Antigravity'], 1);
  }
});
