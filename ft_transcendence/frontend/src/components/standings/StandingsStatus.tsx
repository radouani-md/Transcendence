// Message shown in place of the table while loading or after an error.
export default function StandingsStatus({
  failed,
  loadingText,
  errorText,
  retryText,
  onRetry,
}: {
  // True when the table could not be loaded.
  failed: boolean;
  loadingText: string;
  errorText: string;
  retryText: string;
  // Called by the "try again" button.
  onRetry: () => void;
}) {
  return (
    <div
      // Screen readers read the message when it changes.
      role="status"
      // Fixed minimum height, so the page does not jump.
      className="flex min-h-80 flex-col items-center justify-center gap-4 px-6 py-10 text-center text-gray-500"
    >
      <p>{failed ? errorText : loadingText}</p>

      {/* The button is only useful after an error. */}
      {failed && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg bg-[#155DFB] px-5 py-2 font-semibold text-white transition hover:bg-blue-700"
        >
          {retryText}
        </button>
      )}
    </div>
  );
}