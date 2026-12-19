import { Camera, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import Avatar from "../components/Avatar.jsx";
import { formatMemberSince, readImageFile } from "../lib/utils.js";
import { useAuthStore } from "../store/useAuthStore.js";

export default function ProfilePage() {
  const authUser = useAuthStore((s) => s.authUser);
  const isUpdatingProfile = useAuthStore((s) => s.isUpdatingProfile);
  const updateProfile = useAuthStore((s) => s.updateProfile);

  const handleImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const profilePic = await readImageFile(file);
      await updateProfile({ profilePic });
    } catch (error) {
      toast.error(error.message);
    }
  };

  const details = [
    { label: "Full name", value: authUser.fullName },
    { label: "Email", value: authUser.email },
    { label: "Member since", value: formatMemberSince(authUser.createdAt) },
  ];

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="text-3xl font-bold">Your profile</h1>
      <p className="mt-2 text-base-content/70">People you chat with see this photo next to your name.</p>

      <div className="mt-8 flex items-center gap-5">
        <div className="relative">
          <Avatar user={authUser} size="size-28" textSize="text-3xl" />
          {isUpdatingProfile && (
            <div className="absolute inset-0 grid place-items-center rounded-full bg-base-100/70">
              <Loader2 className="size-6 animate-spin text-primary" aria-label="Uploading" />
            </div>
          )}
          <label className="btn btn-primary btn-circle btn-sm absolute bottom-0 right-0 cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary">
            <Camera className="size-4" />
            <span className="sr-only">Change profile photo</span>
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleImage}
              disabled={isUpdatingProfile}
            />
          </label>
        </div>
        <p className="text-sm text-base-content/70">
          {isUpdatingProfile ? "Uploading your photo" : "Use the camera button to upload a new photo."}
        </p>
      </div>

      <dl className="mt-8 divide-y divide-base-300 rounded-box border border-base-300">
        {details.map(({ label, value }) => (
          <div key={label} className="px-4 py-3">
            <dt className="text-sm text-base-content/60">{label}</dt>
            <dd className="mt-0.5 break-words font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
