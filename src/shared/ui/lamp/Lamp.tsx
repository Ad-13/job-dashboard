import styles from './Lamp.module.css';

/** Signal lamp: lit = act now, dim = worth a look, off = low priority. */
export function Lamp({ state, label }: { state: 'lit' | 'dim' | 'off'; label: string }) {
  return <span className={styles.lamp} data-state={state} role="img" aria-label={label} />;
}
