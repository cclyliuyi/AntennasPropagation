import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeUnifiedKgLayout,
  getNodeCausality,
  parseChapterFromRef,
  parseSectionOrder,
  validateUnifiedKg,
} from './knowledgeGraphLayout.ts';
import {
  computeReviewStats,
  filterReviewCards,
  getReviewStorageKey,
  loadMasteredIds,
  saveMasteredIds,
  type StorageLike,
} from './reviewCardProgress.ts';
import { ALL_CHAPTER_REVIEW_BUNDLES } from '../data/unifiedBookReviewData.ts';

describe('Unified Knowledge Graph layout and validation across all 12 chapters', () => {
  it('contains valid review bundles for all 12 chapters with unified 3-lane structure', () => {
    for (let ch = 1; ch <= 12; ch++) {
      const bundle = ALL_CHAPTER_REVIEW_BUNDLES[ch];
      assert.ok(bundle, `Chapter ${ch} bundle should exist`);
      assert.equal(bundle.chapter, ch);
      assert.equal(
        bundle.lanes.length,
        3,
        `Chapter ${ch} should have exactly 3 narrative lanes`
      );
      assert.ok(
        bundle.nodes.length >= 10,
        `Chapter ${ch} should have at least 10 concept nodes`
      );
      assert.ok(
        bundle.edges.length >= 10,
        `Chapter ${ch} should have at least 10 causal edges`
      );
      assert.ok(
        bundle.cards.length >= 10,
        `Chapter ${ch} should have at least 10 review cards`
      );
    }
  });

  it('has 0 dangling edges, 0 duplicate node IDs, and 0 overlapping node rects in all 12 chapters', () => {
    for (let ch = 1; ch <= 12; ch++) {
      const { lanes, nodes, edges } = ALL_CHAPTER_REVIEW_BUNDLES[ch];
      const check = validateUnifiedKg(lanes, nodes, edges);
      assert.deepEqual(
        check.danglingEdges,
        [],
        `Chapter ${ch} has dangling edges`
      );
      assert.deepEqual(
        check.duplicateIds,
        [],
        `Chapter ${ch} has duplicate node IDs`
      );
      assert.deepEqual(
        check.overlappingPairs,
        [],
        `Chapter ${ch} has overlapping node rects`
      );
      assert.equal(check.valid, true, `Chapter ${ch} graph should be valid`);
    }
  });

  it('computes non-empty upstream/downstream causality for default selected nodes', () => {
    for (let ch = 1; ch <= 12; ch++) {
      const bundle = ALL_CHAPTER_REVIEW_BUNDLES[ch];
      const layout = computeUnifiedKgLayout(
        bundle.lanes,
        bundle.nodes,
        bundle.edges
      );
      assert.ok(layout.width === 1080);
      assert.ok(layout.height > 200);
      assert.equal(layout.laneColumns.length, 3);

      const targetId = bundle.defaultSelectedId ?? bundle.nodes[0].id;
      const causality = getNodeCausality(targetId, bundle.nodes, bundle.edges);
      assert.ok(causality.node, `Chapter ${ch} default node ${targetId} must exist`);
      assert.ok(
        causality.upstream.length + causality.downstream.length > 0,
        `Chapter ${ch} default node ${targetId} should have causal links`
      );
    }
  });

  it('parses section numbers and cross-chapter references deterministically', () => {
    assert.equal(parseSectionOrder('5.1'), 501);
    assert.equal(parseSectionOrder('§12.10'), 1210);
    assert.equal(parseChapterFromRef('ch03.c.friis'), 3);
    assert.equal(parseChapterFromRef('第 12 章'), 12);
    assert.equal(parseChapterFromRef('先修'), undefined);
  });
});

describe('Unified Review Cards state, filtering, and persistence', () => {
  it('every review card across all 12 chapters has unique id and non-empty front/back', () => {
    for (let ch = 1; ch <= 12; ch++) {
      const { cards } = ALL_CHAPTER_REVIEW_BUNDLES[ch];
      const ids = new Set<string>();
      for (const card of cards) {
        assert.ok(card.id.trim().length > 0);
        assert.ok(!ids.has(card.id), `Duplicate card id ${card.id} in Ch${ch}`);
        ids.add(card.id);
        assert.ok(card.front.trim().length > 0, `Empty front in Ch${ch} ${card.id}`);
        assert.ok(card.back.trim().length > 0, `Empty back in Ch${ch} ${card.id}`);
      }
    }
  });

  it('filters cards and persists mastered progress per chapter', () => {
    const store = new Map<string, string>();
    const fakeStorage: StorageLike = {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => {
        store.set(k, v);
      },
    };

    const ch05Cards = ALL_CHAPTER_REVIEW_BUNDLES[5].cards;
    assert.equal(getReviewStorageKey(5), 'em_srs_mastery_ch05_v1');

    saveMasteredIds(5, [ch05Cards[0].id, ch05Cards[1].id], fakeStorage);
    const loaded = loadMasteredIds(5, fakeStorage);
    assert.equal(loaded.size, 2);

    const stats = computeReviewStats(ch05Cards, loaded);
    assert.equal(stats.total, 16);
    assert.equal(stats.mastered, 2);
    assert.equal(stats.remaining, 14);
    assert.equal(stats.percent, 13);

    assert.equal(filterReviewCards(ch05Cards, loaded, 'all').length, 16);
    assert.equal(filterReviewCards(ch05Cards, loaded, 'mastered').length, 2);
    assert.equal(filterReviewCards(ch05Cards, loaded, 'unmastered').length, 14);
  });
});
