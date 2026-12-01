import Markdown, { type Components } from 'react-markdown';
import { normalizeDriveMarkdown } from '../model/normalize';
import styles from './DocumentView.module.css';

/**
 * Links in a document open in a new tab, and only https ones become links.
 * react-markdown already strips javascript: URLs; this keeps every other scheme out too.
 */
const components: Components = {
  a: ({ href, children }) =>
    href?.startsWith('https://') ? (
      <a href={href} target="_blank" rel="noreferrer noopener">
        {children}
      </a>
    ) : (
      <span>{children}</span>
    ),
};

/**
 * A document rendered from markdown into React elements. No innerHTML anywhere:
 * `skipHtml` drops raw HTML in the source, so a doc cannot inject markup into the dashboard.
 */
export function DocumentView({ markdown }: { markdown: string }) {
  return (
    <article className={styles.document}>
      <Markdown skipHtml components={components}>
        {normalizeDriveMarkdown(markdown)}
      </Markdown>
    </article>
  );
}
