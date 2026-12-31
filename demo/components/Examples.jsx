import { Switch } from "@crab/ui";
export function Examples() {
  return (
    <div className="toolbar">
      <Switch label="Examples">
        <button data-example="paper" aria-pressed="true">
          Light &amp; dark
        </button>
        <button data-example="reverse" aria-pressed="false">
          Reverse
        </button>
        <button data-example="loss" aria-pressed="false">
          Contrast loss
        </button>
      </Switch>
      <button id="reset" aria-label="Reset" title="Reset">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 4v6h6M3 10a9 9 0 1 1 2 8" />
        </svg>
        <span>Reset</span>
      </button>
    </div>
  );
}
