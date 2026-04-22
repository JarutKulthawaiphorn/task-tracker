import { USERS } from '@/lib/data';

interface AvatarProps {
  userId: string;
  size?: number;
}

/* Renders an initials-based colored circle avatar */
export default function Avatar({ userId, size = 28 }: AvatarProps) {
  const user = USERS.find((u) => u.id === userId) ?? { initials: '?', color: '#888', name: 'Unknown' };

  return (
    <div
      title={user.name}
      style={{
        width: size,
        height: size,
        borderRadius: size,
        background: user.color,
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.36,
        fontWeight: 600,
        flexShrink: 0,
        userSelect: 'none',
        border: '2px solid #fff',
      }}
    >
      {user.initials}
    </div>
  );
}
