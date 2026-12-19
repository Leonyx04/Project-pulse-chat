import { TriangleAlert } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore.js";

// Shown on the login and sign-up pages when the server or its database can't be reached,
// so the problem is visible instead of a vague error after pressing the button.
export default function ServerNotice() {
  const issue = useAuthStore((s) => s.serverIssue);
  const checkAgain = useAuthStore((s) => s.checkAuth);

  if (!issue) return null;

  return (
    <div role="alert" className="alert alert-warning mt-6 items-start text-sm">
      <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-medium">{issue}</p>
        <button type="button" onClick={checkAgain} className="link mt-1 font-medium">
          Check again
        </button>
      </div>
    </div>
  );
}
