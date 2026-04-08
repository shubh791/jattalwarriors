export default function Avatar({ name = '?', color = '#f59e0b', size = 'md', imageUrl }) {
  const sizes = {
    sm: { outer: 28, font: 10 },
    md: { outer: 36, font: 13 },
    lg: { outer: 44, font: 16 },
  };
  const { outer, font } = sizes[size] || sizes.md;
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div
      style={{
        width: outer,
        height: outer,
        borderRadius: '50%',
        border: `2px solid ${color}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: font,
        fontWeight: 700,
        color: '#fff',
        background: imageUrl ? 'transparent' : `${color}30`,
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      {imageUrl ? (
        <img src={imageUrl} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        initials
      )}
    </div>
  );
}
