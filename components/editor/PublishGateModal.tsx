"use client";

interface PublishGateModalProps {
  errors: string[];
  warnings: string[];
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * When any error exists (including H1), the Confirm/Publish button is disabled.
 * Only warnings are confirmable. No override for errors.
 */
export function PublishGateModal({
  errors,
  warnings,
  onConfirm,
  onCancel,
}: PublishGateModalProps) {
  const hasErrors = errors.length > 0;
  const canPublish = !hasErrors;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-auto rounded-lg bg-white p-6 shadow-xl dark:bg-zinc-900">
        <h2 className="mb-4 text-xl font-semibold">Publish check</h2>

        {hasErrors && (
          <div className="mb-4">
            <h3 className="mb-2 font-medium text-red-600 dark:text-red-400">
              Errors (fix before publishing)
            </h3>
            <ul className="list-inside list-disc space-y-1 text-sm">
              {errors.map((msg, i) => (
                <li key={i}>{msg}</li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-zinc-500">
              Publish is blocked until all errors are fixed. There is no
              override for errors.
            </p>
          </div>
        )}

        {warnings.length > 0 && (
          <div className="mb-4">
            <h3 className="mb-2 font-medium text-amber-600 dark:text-amber-400">
              Warnings (you can still publish)
            </h3>
            <ul className="list-inside list-disc space-y-1 text-sm">
              {warnings.map((msg, i) => (
                <li key={i}>{msg}</li>
              ))}
            </ul>
          </div>
        )}

        {!hasErrors && warnings.length === 0 && (
          <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
            No issues found. You can publish.
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-zinc-300 px-4 py-2 dark:border-zinc-600"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={!canPublish}
            className="rounded bg-blue-600 px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {hasErrors ? "Fix errors to publish" : "Publish"}
          </button>
        </div>
      </div>
    </div>
  );
}
