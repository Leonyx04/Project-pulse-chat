import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { Image as ImageIcon, Loader2, Send, X } from "lucide-react";
import { readImageFile } from "../lib/utils.js";
import { useChatStore } from "../store/useChatStore.js";

export default function MessageInput() {
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const fileInput = useRef(null);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const isSending = useChatStore((s) => s.isSending);

  const canSend = (text.trim() || image) && !isSending;

  const handleImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the same file be chosen again after removing it
    if (!file) return;
    try {
      setImage(await readImageFile(file));
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSend) return;
    const sent = await sendMessage({ text: text.trim(), image });
    if (sent) {
      setText("");
      setImage(null);
    }
  };

  return (
    <div className="border-t border-base-300 bg-base-100 p-3 sm:p-4">
      {image && (
        <div className="mb-3 flex">
          <div className="relative">
            <img src={image} alt="Attached preview" className="size-20 rounded-lg border border-base-300 object-cover" />
            <button
              type="button"
              onClick={() => setImage(null)}
              aria-label="Remove image"
              className="btn btn-circle btn-neutral btn-xs absolute -right-2 -top-2"
            >
              <X className="size-3" />
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input type="file" accept="image/*" ref={fileInput} onChange={handleImage} className="sr-only" tabIndex={-1} aria-hidden="true" />
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          aria-label="Attach an image"
          className="btn btn-ghost btn-circle btn-sm"
        >
          <ImageIcon className="size-5" />
        </button>

        <input
          type="text"
          className="input input-bordered w-full"
          placeholder="Write a message"
          aria-label="Message"
          maxLength={2000}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        <button type="submit" className="btn btn-primary btn-circle" disabled={!canSend} aria-label="Send message">
          {isSending ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5" />}
        </button>
      </form>
    </div>
  );
}
