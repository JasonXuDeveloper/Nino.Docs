import { replaceSource } from 'fumadocs-core/mdx-plugins/stringifier';
import type { Root } from 'mdast';
import { visit } from 'unist-util-visit';
import type { VFile } from 'vfile';
import { analyzerRuleCount, lastAnalyzerRule } from './analyzer-count';
import { release } from './release';

/**
 * Replaces `%NINO_VERSION%` and `%NINO_OPENUPM_VERSION%` with the newest
 * release (./release), and `%NINO_RULE_COUNT%` and `%NINO_LAST_RULE%` with the
 * analyzer's rules (./analyzer-count), in code blocks, inline code and text, so
 * the pages follow each release and new rule without an edit. The frontmatter
 * goes through `fillPlaceholders` in source.config.ts; component attributes are
 * not read. An unknown `%NINO_...%` fails the build.
 */

const placeholders: Record<string, string> = {
  '%NINO_VERSION%': release.version,
  '%NINO_OPENUPM_VERSION%': release.openupm,
  '%NINO_RULE_COUNT%': String(analyzerRuleCount),
  '%NINO_LAST_RULE%': lastAnalyzerRule,
};

const pattern = /%NINO_[A-Z_]+%/g;

export function fillPlaceholders(value: string, file?: string) {
  return value.replace(pattern, (name) => {
    const text = placeholders[name];
    if (text === undefined)
      throw new Error(
        `${file ?? 'a page'}: unknown placeholder ${name} (known: ${Object.keys(placeholders).join(', ')})`,
      );
    return text;
  });
}

export function remarkReleaseVersion() {
  return (tree: Root, file: VFile) => {
    visit(tree, (node) => {
      if (
        (node.type === 'code' ||
          node.type === 'inlineCode' ||
          node.type === 'text') &&
        node.value.includes('%NINO_')
      ) {
        node.value = fillPlaceholders(node.value, file.path);
        // remarkStructure (the search index) reads the authored source.
        const start = node.position?.start.offset;
        const end = node.position?.end.offset;
        if (start !== undefined && end !== undefined)
          replaceSource(file, node, (s) =>
            fillPlaceholders(s.slice(start, end), file.path),
          );
      }
    });
  };
}
