import { isRouteErrorResponse, Link, useRevalidator, useRouteError } from 'react-router';

/**
 * Shown in place of a page that failed. "Try again" re-runs the page's data loading
 * instead of reloading the document: reloading the Artifact frame breaks it.
 */
export function RouteError() {
  const error = useRouteError();
  const revalidator = useRevalidator();

  const title =
    isRouteErrorResponse(error) && error.status === 404
      ? 'Page not found'
      : 'This page could not load';
  const detail = isRouteErrorResponse(error)
    ? error.statusText
    : error instanceof Error
      ? error.message
      : 'Unknown error.';

  return (
    <section role="alert">
      <h1>{title}</h1>
      <p>{detail}</p>
      <button type="button" onClick={() => revalidator.revalidate()}>
        Try again
      </button>
      <Link to="/">Go to Today</Link>
    </section>
  );
}
