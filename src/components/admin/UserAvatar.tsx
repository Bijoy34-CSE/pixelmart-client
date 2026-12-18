type AvatarUser = { name: string; image?: string | null };

export default function UserAvatar({ user, size = "size-9" }: { user: AvatarUser; size?: string }) {
  if (user.image) {
    // plain img: profile photos come from several hosts (google, imgbb)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={user.image} alt="" className={`${size} shrink-0 rounded-full object-cover`} />;
  }
  return (
    <span className={`${size} grid shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-ink`}>
      {user.name.slice(0, 2).toUpperCase()}
    </span>
  );
}