import { Send } from "lucide-react";
import { THEMES } from "../constants/index.js";
import { themeLabel } from "../lib/utils.js";
import { useThemeStore } from "../store/useThemeStore.js";

const PREVIEW_MESSAGES = [
  { id: 1, text: "Are we still on for lunch?", mine: false },
  { id: 2, text: "Yes, see you at noon.", mine: true },
];

export default function SettingsPage() {
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">Settings</h1>

      <section className="mt-8" aria-labelledby="theme-heading">
        <h2 id="theme-heading" className="text-xl font-semibold">
          Theme
        </h2>
        <p className="mt-1 text-base-content/70">Choose how Pulse looks. Your choice is saved on this device.</p>

        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">
          {THEMES.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setTheme(name)}
              aria-pressed={theme === name}
              className={`flex flex-col gap-1.5 rounded-lg border-2 p-1.5 text-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                theme === name ? "border-primary bg-base-200" : "border-transparent hover:bg-base-200"
              }`}
            >
              <span
                data-theme={name}
                className="grid h-9 w-full grid-cols-4 gap-0.5 overflow-hidden rounded-md border border-base-300 bg-base-100 p-1"
                aria-hidden="true"
              >
                <span className="rounded-sm bg-primary" />
                <span className="rounded-sm bg-secondary" />
                <span className="rounded-sm bg-accent" />
                <span className="rounded-sm bg-neutral" />
              </span>
              <span className="w-full truncate text-xs font-medium">{themeLabel(name)}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="mt-10" aria-labelledby="preview-heading">
        <h2 id="preview-heading" className="text-xl font-semibold">
          Preview
        </h2>
        <div className="mt-4 max-w-md overflow-hidden rounded-box border border-base-300 bg-base-100">
          <div className="border-b border-base-300 px-4 py-3 font-semibold">Jordan Lee</div>
          <div className="space-y-1 p-4">
            {PREVIEW_MESSAGES.map((message) => (
              <div key={message.id} className={`chat ${message.mine ? "chat-end" : "chat-start"}`}>
                <div className={`chat-bubble ${message.mine ? "chat-bubble-primary" : ""}`}>{message.text}</div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 border-t border-base-300 p-3">
            <input
              type="text"
              className="input input-bordered input-sm w-full"
              value="This is a preview"
              readOnly
              aria-label="Preview message field"
            />
            <span className="btn btn-primary btn-circle btn-sm" aria-hidden="true">
              <Send className="size-4" />
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
