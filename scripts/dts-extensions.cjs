'use strict';

const path = require('path');
const ts = require('typescript');

// Both packages are native ESM ("type": "module"), so TypeScript only follows a relative import in
// their .d.ts files under moduleResolution node16/nodenext when it carries an explicit extension.
// tsc copies the specifiers as written in the sources ('./screens', '../models/base-context'),
// which resolve for "bundler" but not for node16/nodenext: the re-exports are silently dropped and
// the types they carry degrade to `any`. This Rollup plugin rewrites them to the emitted file
// ('./screens/index.js') after @rollup/plugin-typescript has emitted the declarations.

const DECLARATION_FILE = /\.d\.ts$/;
// Already valid under node16/nodenext, so left as written.
const RUNTIME_EXTENSION = /\.(?:[cm]?js|json)$/;
// Some interface files spell an import with its '.ts' extension (../utils/polling-control.ts).
const TS_EXTENSION = /\.ts$/;

const isRelative = (specifier) => /^\.\.?(?:\/|$)/.test(specifier);

// Maps a relative specifier written against the sources to one that resolves under node16/nodenext
// by appending the extension, e.g. './screens' -> './screens/index.js'. `declarations` holds the
// bundle-relative names of every emitted .d.ts file.
function toExplicitSpecifier(specifier, importer, declarations) {
  if (!isRelative(specifier) || RUNTIME_EXTENSION.test(specifier)) {
    return specifier;
  }

  const stem = specifier.replace(TS_EXTENSION, '').replace(/\/$/, '');
  const base = path.posix.join(path.posix.dirname(importer), stem);
  // '.', '..' and a trailing slash name a directory, never a sibling file.
  const namesDirectory = /(?:^|\/)\.{0,2}$/.test(specifier);

  // A file wins over a directory index, as it did when tsc resolved the sources.
  if (!namesDirectory && declarations.has(`${base}.d.ts`)) {
    return `${stem}.js`;
  }
  if (declarations.has(`${base}/index.d.ts`)) {
    return `${stem}/index.js`;
  }
  throw new Error(`${importer} imports '${specifier}', which matches no emitted declaration file`);
}

function moduleSpecifierOf(node) {
  if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier) {
    return node.moduleSpecifier;
  }
  if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
    return node.argument.literal;
  }
  return undefined;
}

// Rewrites every relative module specifier in one declaration file. It works on the syntax tree so
// that text which only looks like an import (a JSDoc example, say) is never touched.
function rewriteDeclaration(code, fileName, declarations) {
  const source = ts.createSourceFile(
    fileName,
    code,
    ts.ScriptTarget.Latest,
    false,
    ts.ScriptKind.TS
  );
  const edits = [];

  const visit = (node) => {
    const literal = moduleSpecifierOf(node);
    if (literal && ts.isStringLiteral(literal)) {
      const specifier = toExplicitSpecifier(literal.text, fileName, declarations);
      if (specifier !== literal.text) {
        // Skip the quotes so each keeps its original style.
        edits.push({ start: literal.getStart(source) + 1, end: literal.getEnd() - 1, specifier });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);

  // Apply back to front so the offsets of the remaining edits stay valid.
  return edits
    .sort((a, b) => a.start - b.start)
    .reduceRight(
      (text, { start, end, specifier }) => text.slice(0, start) + specifier + text.slice(end),
      code
    );
}

// Must be listed after @rollup/plugin-typescript, which emits the declaration files as assets.
function dtsExtensions() {
  return {
    name: 'dts-extensions',
    generateBundle(_outputOptions, bundle) {
      const assets = Object.values(bundle).filter(
        (file) => file.type === 'asset' && DECLARATION_FILE.test(file.fileName)
      );
      const declarations = new Set(assets.map((asset) => asset.fileName));

      for (const asset of assets) {
        const code =
          typeof asset.source === 'string'
            ? asset.source
            : Buffer.from(asset.source).toString('utf-8');
        try {
          asset.source = rewriteDeclaration(code, asset.fileName, declarations);
        } catch (error) {
          this.error(error.message);
        }
      }
    },
  };
}

module.exports = { dtsExtensions, rewriteDeclaration };
