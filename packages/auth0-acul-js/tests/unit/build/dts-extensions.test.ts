// typescript is a devDependency of the repo root shared by the workspaces, not of this package.
// eslint-disable-next-line import/no-extraneous-dependencies
import ts from 'typescript';

interface BundleFile {
  type: 'asset' | 'chunk';
  fileName: string;
  source?: string | Uint8Array;
  code?: string;
}

interface DtsExtensions {
  rewriteDeclaration: (code: string, fileName: string, declarations: Set<string>) => string;
  dtsExtensions: () => {
    name: string;
    generateBundle: (
      this: { error: (message: string) => never },
      outputOptions: object,
      bundle: Record<string, BundleFile>
    ) => void;
  };
}

// scripts/ is CommonJS tooling shared by both rollup configs, so it is loaded rather than imported.
const { rewriteDeclaration, dtsExtensions } = jest.requireActual<DtsExtensions>(
  '../../../../../scripts/dts-extensions.cjs'
);

const importer = 'types/src/screens/login-id/index.d.ts';
const declarations = new Set([
  'types/src/index.d.ts',
  importer,
  'types/src/screens/index.d.ts',
  'types/src/models/base-context.d.ts',
  'types/src/shared.d.ts',
  'types/src/shared/index.d.ts',
  'types/interfaces/utils/polling-control.d.ts',
]);

const rewrite = (code: string, fileName = importer): string =>
  rewriteDeclaration(code, fileName, declarations);

describe('rewriteDeclaration', () => {
  it('should append .js to a relative import of a file', () => {
    expect(rewrite("import { BaseContext } from '../../models/base-context';")).toBe(
      "import { BaseContext } from '../../models/base-context.js';"
    );
  });

  it('should point a relative import of a directory at its index file', () => {
    expect(rewrite("export * from '../../screens';")).toBe("export * from '../../screens/index.js';");
  });

  it.each([
    ['.', './index.js'],
    ['./', './index.js'],
    ['..', '../index.js'],
    ['../', '../index.js'],
  ])("should treat '%s' as a directory, never as a sibling file", (specifier, expected) => {
    // Both directories also have a sibling file of the same name, which must not be picked.
    const withSiblings = new Set([...declarations, 'types/src/screens.d.ts', 'types/src.d.ts']);

    expect(
      rewriteDeclaration(`export * from '${specifier}';`, 'types/src/screens/index.d.ts', withSiblings)
    ).toBe(`export * from '${expected}';`);
  });

  it('should prefer a file over a directory index of the same name', () => {
    expect(rewrite("export * from '../../shared';")).toBe("export * from '../../shared.js';");
  });

  it('should rewrite every kind of statement that carries a specifier', () => {
    const code = [
      "import './../../models/base-context';",
      'import type { A } from "../../models/base-context";',
      'import {',
      '  B,',
      "} from '../../screens';",
      "export { C as D } from '../../screens';",
      "export type * from '../../models/base-context';",
      'export declare const e: import("../../models/base-context").BaseContext;',
      "export type F = typeof import('../../screens');",
    ].join('\n');

    expect(rewrite(code)).toBe(
      [
        "import './../../models/base-context.js';",
        'import type { A } from "../../models/base-context.js";',
        'import {',
        '  B,',
        "} from '../../screens/index.js';",
        "export { C as D } from '../../screens/index.js';",
        "export type * from '../../models/base-context.js';",
        'export declare const e: import("../../models/base-context.js").BaseContext;',
        "export type F = typeof import('../../screens/index.js');",
      ].join('\n')
    );
  });

  it('should rewrite an explicit .ts extension to .js', () => {
    expect(rewrite("import type { P } from '../../../interfaces/utils/polling-control.ts';")).toBe(
      "import type { P } from '../../../interfaces/utils/polling-control.js';"
    );
  });

  it.each([
    "import { x } from '@auth0/auth0-acul-js/login-id';",
    "import { y } from 'react';",
    "import type { IdentifierType } from 'interfaces/utils';",
    "import { a } from './already.js';",
    "import { b } from './already.mjs';",
    "import { c } from './already.cjs';",
    "import data from './data.json';",
  ])('should leave %s as it is', (statement) => {
    expect(rewrite(statement)).toBe(statement);
  });

  it('should not touch text that only looks like an import', () => {
    const code = [
      '/**',
      " * @example import { Screen } from './screens';",
      ' */',
      "// export * from './screens';",
      "export declare const sample = \"import x from './screens'\";",
    ].join('\n');

    expect(rewrite(code)).toBe(code);
  });

  it('should resolve imports of a declaration emitted at the output root', () => {
    const rootDeclarations = new Set(['index.d.ts', 'telemetry.d.ts', 'screens/login-id.d.ts']);

    expect(
      rewriteDeclaration(
        "import './telemetry';\nexport { useLoginId } from './screens/login-id';",
        'index.d.ts',
        rootDeclarations
      )
    ).toBe("import './telemetry.js';\nexport { useLoginId } from './screens/login-id.js';");
  });

  it('should be idempotent', () => {
    const once = rewrite("export * from '../../screens';\nimport '../../models/base-context';");

    expect(rewrite(once)).toBe(once);
  });

  it('should throw for a relative import that matches no emitted declaration file', () => {
    expect(() => rewrite("export * from './missing';")).toThrow(
      `${importer} imports './missing', which matches no emitted declaration file`
    );
  });
});

describe('dtsExtensions', () => {
  const context = {
    error: (message: string): never => {
      throw new Error(message);
    },
  };

  it('should rewrite the declaration assets of the bundle and nothing else', () => {
    const plugin = dtsExtensions();
    const chunk: BundleFile = {
      type: 'chunk',
      fileName: 'index.js',
      code: "export * from './screens';",
    };
    const map: BundleFile = {
      type: 'asset',
      fileName: 'types/src/index.d.ts.map',
      source: '{"sources":["../../src/index.ts"],"mappings":"AAAA"}',
    };
    const otherAsset: BundleFile = {
      type: 'asset',
      fileName: 'notes.txt',
      source: "export * from './screens';",
    };
    const bundle: Record<string, BundleFile> = {
      'index.js': chunk,
      'notes.txt': otherAsset,
      'types/src/index.d.ts': {
        type: 'asset',
        fileName: 'types/src/index.d.ts',
        source: "export * from './screens';\n//# sourceMappingURL=index.d.ts.map",
      },
      'types/src/screens/index.d.ts': {
        type: 'asset',
        fileName: 'types/src/screens/index.d.ts',
        source: "export { default as LoginId } from './login-id';",
      },
      'types/src/screens/login-id/index.d.ts': {
        type: 'asset',
        fileName: 'types/src/screens/login-id/index.d.ts',
        source: 'export default class LoginId {}',
      },
      'types/src/index.d.ts.map': map,
    };

    plugin.generateBundle.call(context, {}, bundle);

    expect(bundle['types/src/index.d.ts'].source).toBe(
      "export * from './screens/index.js';\n//# sourceMappingURL=index.d.ts.map"
    );
    expect(bundle['types/src/screens/index.d.ts'].source).toBe(
      "export { default as LoginId } from './login-id/index.js';"
    );
    expect(bundle['types/src/screens/login-id/index.d.ts'].source).toBe(
      'export default class LoginId {}'
    );
    expect(chunk.code).toBe("export * from './screens';");
    expect(map.source).toBe('{"sources":["../../src/index.ts"],"mappings":"AAAA"}');
    expect(otherAsset.source).toBe("export * from './screens';");
  });

  it('should accept declaration sources delivered as bytes', () => {
    const bundle: Record<string, BundleFile> = {
      'index.d.ts': {
        type: 'asset',
        fileName: 'index.d.ts',
        // A plain Uint8Array: unlike a Buffer, String() on it would not decode the text.
        source: Uint8Array.from(Buffer.from("export * from './screens';")),
      },
      'screens/index.d.ts': { type: 'asset', fileName: 'screens/index.d.ts', source: 'export {};' },
    };

    dtsExtensions().generateBundle.call(context, {}, bundle);

    expect(bundle['index.d.ts'].source).toBe("export * from './screens/index.js';");
  });

  it('should fail the build naming the declaration file and the specifier', () => {
    const bundle: Record<string, BundleFile> = {
      'index.d.ts': { type: 'asset', fileName: 'index.d.ts', source: "export * from './gone';" },
    };

    expect(() => dtsExtensions().generateBundle.call(context, {}, bundle)).toThrow(
      "index.d.ts imports './gone', which matches no emitted declaration file"
    );
  });
});

describe('node16/nodenext resolution of the rewritten declarations', () => {
  // The declarations as tsc emits them for a package whose package.json says "type": "module".
  const emitted: Record<string, string> = {
    'types/src/index.d.ts': "export * from './screens';",
    'types/src/screens/index.d.ts': "export { default as LoginId } from './login-id';",
    'types/src/screens/login-id/index.d.ts': [
      "import { BaseContext } from '../../models/base-context';",
      'export default class LoginId extends BaseContext {}',
    ].join('\n'),
    'types/src/models/base-context.d.ts': 'export declare class BaseContext { getErrors(): string[]; }',
  };

  const resolutionErrors = (declarationFiles: Record<string, string>): number[] => {
    const packageRoot = '/consumer/node_modules/pkg';
    const files: Record<string, string> = {
      '/consumer/index.mts': "import { LoginId } from 'pkg';\nnew LoginId().getErrors();",
      [`${packageRoot}/package.json`]: JSON.stringify({
        name: 'pkg',
        type: 'module',
        exports: { '.': { types: './dist/types/src/index.d.ts' } },
      }),
    };
    Object.entries(declarationFiles).forEach(([name, source]) => {
      files[`${packageRoot}/dist/${name}`] = source;
    });

    const host: ts.CompilerHost = {
      getSourceFile: (fileName, languageVersion) =>
        fileName in files ? ts.createSourceFile(fileName, files[fileName], languageVersion) : undefined,
      getDefaultLibFileName: () => '/lib.d.ts',
      writeFile: () => undefined,
      getCurrentDirectory: () => '/consumer',
      getDirectories: () => [],
      fileExists: (fileName) => fileName in files,
      readFile: (fileName) => files[fileName],
      getCanonicalFileName: (fileName) => fileName,
      useCaseSensitiveFileNames: () => true,
      getNewLine: () => '\n',
    };
    const program = ts.createProgram(
      ['/consumer/index.mts'],
      {
        module: ts.ModuleKind.NodeNext,
        moduleResolution: ts.ModuleResolutionKind.NodeNext,
        strict: true,
        noEmit: true,
        noLib: true,
        types: [],
      },
      host
    );

    // Only the resolution failures of interest; noLib makes the global types report as missing.
    const resolution = [2305, 2307, 2339, 2834, 2835];
    return ts
      .getPreEmitDiagnostics(program)
      .map(({ code }) => code)
      .filter((code) => resolution.includes(code));
  };

  it('should fail to resolve the declarations exactly as tsc emits them', () => {
    expect(resolutionErrors(emitted)).not.toEqual([]);
  });

  it('should resolve every export once the plugin has rewritten them', () => {
    const bundle: Record<string, BundleFile> = {};
    Object.entries(emitted).forEach(([fileName, source]) => {
      bundle[fileName] = { type: 'asset', fileName, source };
    });

    dtsExtensions().generateBundle.call(
      {
        error: (message: string): never => {
          throw new Error(message);
        },
      },
      {},
      bundle
    );

    const rewritten = Object.fromEntries(
      Object.values(bundle).map(({ fileName, source }) => [fileName, source as string])
    );
    expect(resolutionErrors(rewritten)).toEqual([]);
  });
});
