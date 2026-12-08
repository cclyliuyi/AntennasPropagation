import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ANTENNA_GALLERY_LIST,
  ANTENNA_GALLERY_CATALOG,
  ANTENNA_FAMILIES,
  getAntennasByChapter,
  getAntennaById,
  getPrimaryImagePlate,
} from './antennaGalleryData';

test('every physical antenna chapter (Ch02, Ch04, Ch05, Ch06, Ch07, Ch08, Ch12) has dedicated showcase entries', () => {
  const expectedChapters = [2, 4, 5, 6, 7, 8, 12];
  for (const ch of expectedChapters) {
    const items = getAntennasByChapter(ch);
    assert.ok(items.length >= 1, `Chapter ${ch} should have at least one antenna showcase entry`);
  }
  assert.equal(ANTENNA_GALLERY_LIST.length, 15, 'Textbook should contain all 15 core antenna & measurement showcase entries');
});

test('every antenna entry has at least 2 visual plates (at least 1 photorealistic render + 1 companion diagram) and unique figure codes', () => {
  const seenCodes = new Set<string>();
  for (const entry of ANTENNA_GALLERY_LIST) {
    assert.ok(
      entry.plates.length >= 2,
      `Entry ${entry.id} must have at least 2 plates (hardware + scenario), got ${entry.plates.length}`,
    );
    const hasPhoto = entry.plates.some((p) => p.kind === 'image' && Boolean(p.imageSrc));
    assert.ok(hasPhoto, `Entry ${entry.id} must include at least one photorealistic generated render`);
    for (const plate of entry.plates) {
      assert.ok(plate.title.trim().length > 0, `Plate ${plate.figureCode} must have a non-empty title`);
      assert.ok(plate.caption.trim().length >= 20, `Plate ${plate.figureCode} must have a detailed caption`);
      assert.ok(plate.alt.trim().length > 0, `Plate ${plate.figureCode} must have accessible alt text`);
      assert.ok(!seenCodes.has(plate.figureCode), `Duplicate figureCode detected: ${plate.figureCode}`);
      seenCodes.add(plate.figureCode);
    }
  }
  assert.equal(seenCodes.size, 30, '15 entries x 2 plates should yield 30 unique figure codes');
});

test('every antenna entry provides structured distinctive features, reading guide, and valid family metadata', () => {
  const validFamilies = new Set<string>(ANTENNA_FAMILIES);
  for (const entry of ANTENNA_GALLERY_LIST) {
    assert.ok(validFamilies.has(entry.family), `${entry.id} must belong to a valid family`);
    assert.ok(entry.sectionAnchor.trim().length >= 3, `${entry.id} needs a sectionAnchor for TOC jumping`);
    assert.ok(entry.readingGuide.trim().length >= 12, `${entry.id} needs a pedagogical readingGuide`);
    assert.ok(entry.distinctive.band.trim().length > 0, `${entry.id} needs band`);
    assert.ok(entry.distinctive.gain.trim().length > 0, `${entry.id} needs gain`);
    assert.ok(entry.distinctive.polarization.trim().length > 0, `${entry.id} needs polarization`);
    assert.ok(entry.distinctive.signature.trim().length >= 12, `${entry.id} needs distinctive signature`);
    assert.ok(entry.distinctive.strengths.length >= 2, `${entry.id} needs at least 2 engineering strengths`);
    assert.ok(entry.distinctive.tradeoff.trim().length >= 10, `${entry.id} needs physical tradeoff`);
    const primary = getPrimaryImagePlate(entry);
    assert.equal(primary.kind, 'image', `${entry.id} primary plate should resolve to its photorealistic render`);
  }
});

test('all 20 Banana-generated photorealistic image assets exist on disk and are non-empty', () => {
  const rootDir = process.cwd();
  const imagePlates = ANTENNA_GALLERY_LIST.flatMap((entry) =>
    entry.plates.filter((p) => p.kind === 'image'),
  );
  assert.equal(imagePlates.length, 20, 'Expected exactly 20 Banana-generated photorealistic image plates');

  const uniquePaths = new Set<string>();
  for (const plate of imagePlates) {
    assert.ok(plate.imageSrc, `Image plate ${plate.figureCode} missing imageSrc`);
    assert.ok(
      plate.imageSrc.startsWith('/src/assets/images/'),
      `Image path ${plate.imageSrc} must be rooted at /src/assets/images/`,
    );
    assert.ok(!uniquePaths.has(plate.imageSrc), `Image asset reused across multiple entries: ${plate.imageSrc}`);
    uniquePaths.add(plate.imageSrc);
    const absPath = path.join(rootDir, plate.imageSrc.slice(1));
    assert.ok(fs.existsSync(absPath), `Generated image file missing on disk: ${absPath}`);
    const stat = fs.statSync(absPath);
    assert.ok(stat.size > 10_000, `Generated image ${absPath} unexpectedly small (${stat.size} bytes)`);
  }

  const imagesDir = path.join(rootDir, 'src', 'assets', 'images');
  const diskImages = fs.readdirSync(imagesDir).filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f));
  assert.equal(
    diskImages.length,
    uniquePaths.size,
    `Expected exact 1:1 match between disk images (${diskImages.length}) and catalog image plates (${uniquePaths.size})`,
  );

  // Verify first 5 dual-photo spreads (close-up + real-world scene + schematic toggle)
  for (const id of ['dipole-loop', 'monopole-ground', 'helical-axial', 'log-periodic', 'phased-array']) {
    const entry = getAntennaById(id);
    assert.ok(entry, `Missing entry ${id}`);
    assert.equal(
      entry.plates.every((p) => p.kind === 'image' && Boolean(p.imageSrc)),
      true,
      `${id} should have photorealistic renders for both close-up and application scene`,
    );
    assert.equal(entry.plates[1].hasSchematicToggle, true, `${id} scene plate should retain schematic toggle`);
  }

  assert.equal(getAntennaById('log-periodic')?.chapter, 4);
  assert.equal(getAntennaById('offset-parabolic')?.chapter, 6);
  assert.equal(getAntennaById('slotted-waveguide')?.chapter, 6);
  assert.equal(getAntennaById('anechoic-chamber')?.chapter, 8);
  assert.equal(getAntennaById('ris-metasurface')?.chapter, 12);
  assert.equal(getAntennaById('nonexistent'), undefined);
});
