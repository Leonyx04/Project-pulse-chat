import PulseLine from "./PulseLine.jsx";

export default function NoChatSelected() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
      <PulseLine className="h-16 w-full max-w-xs text-primary" />
      <div>
        <h2 className="font-display text-2xl font-bold">Pick a conversation</h2>
        <p className="mt-2 text-base-content/70">
          Choose someone from your contacts to start chatting.
        </p>
      </div>
    </div>
  );
}
