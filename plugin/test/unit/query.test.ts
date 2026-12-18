import { describe, it, expect } from 'vitest';
import { parseModuleId, isDtsImporter, makeSvgDtsId, parseSvgDtsId, type SvgImport } from '../../src/core/query.ts';
import { SVG_ID_FILTER } from '../../src/core/constants.ts';
import { resolveOptions, type SvgJarTarget } from '../../src/core/options.ts';

const TARGETS: SvgJarTarget[] = ['dom', 'ember', 'react', 'preact', 'vue', 'solid', 'web-component'];

const options = resolveOptions();

function parseSvgImport(id: string, svgOptions = options): SvgImport {
  const svgImport = parseModuleId(id, svgOptions);
  if (!svgImport) throw new Error(`Not an SVG import: ${id}`);
  return svgImport;
}

describe('parseModuleId', () => {
  describe('non-SVG module IDs', () => {
    it('returns null for non-svg files', () => {
      expect(parseModuleId('/project/icon.png', options)).toBeNull();
      expect(parseModuleId('/project/component.ts', options)).toBeNull();
    });

    it('returns null for files that contain svg but do not end with .svg', () => {
      expect(parseModuleId('/project/svg-utils.ts', options)).toBeNull();
    });
  });

  describe('import mode', () => {
    it('defaults to sprite mode with no query string', () => {
      const result = parseSvgImport('/project/icon.svg');

      expect(result.mode).toBe('sprite');
      expect(result.filePath).toBe('/project/icon.svg');
    });

    it('parses ?unsafe-inline as inline mode', () => {
      const result = parseSvgImport('/project/icon.svg?unsafe-inline');

      expect(result.mode).toBe('inline');
    });

    it('parses ?file as file mode', () => {
      const result = parseSvgImport('/project/icon.svg?file');

      expect(result.mode).toBe('file');
    });
  });

  describe('sprite name', () => {
    it('uses the defaultSprite option when no ?sprite query', () => {
      expect(parseSvgImport('/project/icon.svg').spriteName).toBe('sprite');
      expect(parseSvgImport('/project/icon.svg', resolveOptions({ defaultSprite: 'icons' })).spriteName).toBe('icons');
    });

    it('parses ?sprite=nav as a named sprite', () => {
      const result = parseSvgImport('/project/icon.svg?sprite=nav');

      expect(result.spriteName).toBe('nav');
    });
  });

  describe('currentColor', () => {
    it('uses the currentColor option when no currentColor query', () => {
      expect(parseSvgImport('/project/icon.svg').currentColor).toBe(false);
      expect(parseSvgImport('/project/icon.svg', resolveOptions({ currentColor: true })).currentColor).toBe(true);
    });

    it('parses ?current-color as true', () => {
      const result = parseSvgImport('/project/icon.svg?current-color');

      expect(result.currentColor).toBe(true);
    });

    it('parses ?skip-current-color as false', () => {
      const result = parseSvgImport('/project/icon.svg?skip-current-color', resolveOptions({ currentColor: true }));

      expect(result.currentColor).toBe(false);
    });
  });

  describe('target', () => {
    it('uses the target option when no ?target query', () => {
      expect(parseSvgImport('/project/icon.svg').target).toBe('dom');
      expect(parseSvgImport('/project/icon.svg', resolveOptions({ target: 'react' })).target).toBe('react');
    });

    it('parses ?target with each supported target', () => {
      for (const target of TARGETS) {
        expect(parseSvgImport(`/project/icon.svg?target=${target}`).target).toBe(target);
      }
    });

    it('throws for an unknown target', () => {
      expect(() => parseModuleId('/project/icon.svg?target=svelte', options)).toThrow(
        'Unknown target "svelte" in "/project/icon.svg?target=svelte". Use one of: dom, ember, react, preact, vue, solid, web-component.',
      );
    });

    it('throws for an empty target', () => {
      expect(() => parseModuleId('/project/icon.svg?target', options)).toThrow('Unknown target ""');
    });
  });

  describe('combined query strings', () => {
    it('handles ?unsafe-inline&target=dom', () => {
      const result = parseSvgImport('/project/icon.svg?unsafe-inline&target=dom', resolveOptions({ target: 'react' }));

      expect(result.mode).toBe('inline');
      expect(result.target).toBe('dom');
    });

    it('handles ?sprite=nav&current-color', () => {
      const result = parseSvgImport('/project/icon.svg?sprite=nav&current-color');

      expect(result.mode).toBe('sprite');
      expect(result.spriteName).toBe('nav');
      expect(result.currentColor).toBe(true);
    });

    it('handles ?unsafe-inline&skip-current-color', () => {
      const result = parseSvgImport('/project/icon.svg?unsafe-inline&skip-current-color');

      expect(result.mode).toBe('inline');
      expect(result.currentColor).toBe(false);
    });
  });

  describe('file path and query', () => {
    it('splits the file path from the query string', () => {
      const result = parseSvgImport('/project/icons/arrow.svg?sprite=nav&current-color');

      expect(result.filePath).toBe('/project/icons/arrow.svg');
      expect(result.query).toBe('?sprite=nav&current-color');
    });

    it('handles paths with no query string', () => {
      const result = parseSvgImport('/project/icons/arrow.svg');

      expect(result.filePath).toBe('/project/icons/arrow.svg');
      expect(result.query).toBe('');
    });

    it('parses bare and relative import specifiers', () => {
      expect(parseSvgImport('some-package/icon.svg?file').filePath).toBe('some-package/icon.svg');
      expect(parseSvgImport('./icon.svg?target=dom').filePath).toBe('./icon.svg');
    });
  });
});

describe('SVG_ID_FILTER', () => {
  const ids = [
    '/project/icon.svg',
    '/project/icon.svg?unsafe-inline&target=dom',
    './icon.svg?file',
    'some-package/icon.svg',
    '/project/icon.svg?sprite=a.svg',
    '/project/icon.png',
    '/project/svg-utils.ts',
    '/project/icon.svg.ts',
    '/project/icons.svg/index.ts',
    '/project/page.ts?raw=icon.svg',
  ];

  it('matches every ID that parseModuleId accepts', () => {
    for (const id of ids) {
      if (parseModuleId(id, options)) expect(SVG_ID_FILTER.test(id), id).toBe(true);
    }
  });

  it('does not match IDs that are not .svg files', () => {
    expect(SVG_ID_FILTER.test('/project/icon.png')).toBe(false);
    expect(SVG_ID_FILTER.test('/project/icon.svg.ts')).toBe(false);
    expect(SVG_ID_FILTER.test('/project/icons.svg/index.ts')).toBe(false);
  });
});

describe('isDtsImporter', () => {
  it('returns true for .d.ts, .d.mts, and .d.cts importers', () => {
    expect(isDtsImporter('/project/src/index.d.ts')).toBe(true);
    expect(isDtsImporter('/project/src/index.d.mts')).toBe(true);
    expect(isDtsImporter('/project/src/index.d.cts')).toBe(true);
  });

  it('returns false for source modules and missing importers', () => {
    expect(isDtsImporter('/project/src/index.ts')).toBe(false);
    expect(isDtsImporter('/project/src/index.js')).toBe(false);
    expect(isDtsImporter(undefined)).toBe(false);
  });
});

describe('makeSvgDtsId / parseSvgDtsId', () => {
  it('round-trips a component declaration module ID', () => {
    const id = makeSvgDtsId('/project/icon.svg', 'component');

    expect(id).toBe('/project/icon.svg.svg-jar.d.ts');
    expect(parseSvgDtsId(id)).toBe('component');
  });

  it('round-trips a declaration module ID for each target', () => {
    for (const target of TARGETS) {
      const id = makeSvgDtsId('/project/icon.svg', target);

      expect(id).toBe(`/project/icon.svg.svg-jar-${target}.d.ts`);
      expect(parseSvgDtsId(id)).toBe(target);
    }
  });

  it('round-trips a file declaration module ID', () => {
    const id = makeSvgDtsId('/project/icon.svg', 'file');

    expect(id).toBe('/project/icon.svg.svg-jar-file.d.ts');
    expect(parseSvgDtsId(id)).toBe('file');
  });

  it('declaration module IDs do not look like SVG imports', () => {
    expect(parseModuleId(makeSvgDtsId('/project/icon.svg', 'component'), options)).toBeNull();
    expect(parseModuleId(makeSvgDtsId('/project/icon.svg', 'file'), options)).toBeNull();
  });

  it('returns null for regular module IDs', () => {
    expect(parseSvgDtsId('/project/icon.svg')).toBeNull();
    expect(parseSvgDtsId('/project/icon.svg?file')).toBeNull();
    expect(parseSvgDtsId('/project/src/index.d.ts')).toBeNull();
    expect(parseSvgDtsId('/project/icon.svg.svg-jar-other.d.ts')).toBeNull();
  });
});
