import type { Plugin } from 'vite';

/**
 * Artifact build only: inlines the JS bundle and the CSS (fonts included as data URIs)
 * into index.html. The Claude Artifact host then serves one self-contained page, and a
 * publish is one file instead of ~25. Deviation from the default code-split build,
 * on purpose: publishing cost and reliability matter more than lazy chunks for a
 * personal dashboard that loads from one host.
 */
export function singleFileArtifact(): Plugin {
  return {
    name: 'single-file-artifact',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlAsset = bundle['index.html'];
      if (htmlAsset?.type !== 'asset') return;
      let html = String(htmlAsset.source);

      for (const [fileName, output] of Object.entries(bundle)) {
        if (output.type === 'chunk') {
          // A literal U+FFFD (micromark keeps the replacement character as a constant) is
          // refused by the Artifact host as broken UTF-8. In JS strings, templates and regexes
          // the escape \uFFFD means the same character, so write that instead.
          const code = output.code
            .replace(/<\/script/gi, '<\\/script')
            .replace(/\uFFFD/g, '\\uFFFD');
          html = html.replace(
            new RegExp(`<script[^>]*src="\\./${fileName}"[^>]*></script>`),
            () => `<script type="module">${code}</script>`,
          );
          delete bundle[fileName];
        } else if (fileName.endsWith('.css')) {
          const css = String(output.source).replace(/<\/style/gi, '<\\/style');
          html = html.replace(
            new RegExp(`<link[^>]*href="\\./${fileName}"[^>]*>`),
            () => `<style>${css}</style>`,
          );
          delete bundle[fileName];
        }
      }
      htmlAsset.source = html;
    },
  };
}
