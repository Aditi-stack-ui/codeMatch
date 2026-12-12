export default function Avatar({ user, size = 40 }) {
  const initials = (user?.name || '?')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const style = { width: size, height: size, fontSize: size * 0.4 };

  return user?.avatar ? (
    <img className="avatar" src={user.avatar} alt={user.name} style={style} />
  ) : (
    <div className="avatar fallback" style={style}>{initials}</div>
  );
}