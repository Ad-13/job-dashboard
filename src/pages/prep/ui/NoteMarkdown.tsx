import Markdown, { type Components } from 'react-markdown';
import styles from './Dialogs.module.css';

// Links leave the artifact frame in a new tab instead of replacing the dashboard.
const components: Components = {
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noreferrer noopener">
      {children}
    </a>
  ),
};

/** Markdown for notes and chat entries: bold, lists, headings, links. Raw HTML is dropped. */
export function NoteMarkdown({ children }: { children: string }) {
  return (
    <div className={styles.markdown}>
      <Markdown skipHtml components={components}>
        {children}
      </Markdown>
    </div>
  );
}
