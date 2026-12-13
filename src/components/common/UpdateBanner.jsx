import useUpdateCheck from "../../hooks/useUpdateCheck";

// Shown when a newer version of the site is live. Refreshing is up to the visitor, so nothing is lost mid-edit.
export default function UpdateBanner() {
  const updateAvailable = useUpdateCheck();
  if (!updateAvailable) return null;
  return (
    <div className="update-banner" role="status">
      <span>A newer version of the site is available.</span>
      <button
        className="btn btn-primary"
        onClick={() => window.location.reload()}
      >
        Refresh
      </button>
    </div>
  );
}
