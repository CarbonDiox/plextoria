type AvatarData = {
  skin: string;
  hair: string;
  hairStyle: string;
  shirt: string;
  pants: string;
  shoes: string;
  hatStyle: string;
  hatColor: string;
  glasses: boolean;
};

export const defaultAvatar: AvatarData = {
  skin: "#f5c07a",
  hair: "#5c3d11",
  hairStyle: "short",
  shirt: "#4a90d9",
  pants: "#2c5282",
  shoes: "#1a1a1a",
  hatStyle: "none",
  hatColor: "#333333",
  glasses: false,
};

export function AvatarSvg({
  data,
  width = 80,
  height = 105,
}: {
  data: AvatarData;
  width?: number;
  height?: number;
}) {
  const hasHairTop = data.hairStyle === "short" || data.hairStyle === "long";
  const hasHairSides = data.hairStyle === "long";
  const hasMohawk = data.hairStyle === "mohawk";
  const hasCap = data.hatStyle === "cap";

  return (
    <svg viewBox="0 0 80 105" width={width} height={height}>
      {/* Hat */}
      {hasCap && (
        <>
          <rect x="27" y="2" width="26" height="14" fill={data.hatColor} rx="2" />
          <rect x="18" y="14" width="44" height="5" fill={data.hatColor} rx="1" />
        </>
      )}

      {/* Mohawk */}
      {hasMohawk && (
        <rect x="36" y="2" width="8" height="14" fill={data.hair} rx="1" />
      )}

      {/* Head */}
      <rect x="27" y="10" width="26" height="26" fill={data.skin} rx="2" />

      {/* Hair top */}
      {hasHairTop && (
        <rect x="27" y="10" width="26" height="8" fill={data.hair} rx="2" />
      )}

      {/* Hair sides */}
      {hasHairSides && (
        <>
          <rect x="27" y="18" width="5" height="14" fill={data.hair} />
          <rect x="48" y="18" width="5" height="14" fill={data.hair} />
        </>
      )}

      {/* Eyes */}
      <rect x="33" y="21" width="5" height="5" fill="#2c2c2c" rx="1" />
      <rect x="42" y="21" width="5" height="5" fill="#2c2c2c" rx="1" />

      {/* Mouth */}
      <rect x="35" y="30" width="10" height="3" fill="#c0392b" rx="1" />

      {/* Glasses */}
      {data.glasses && (
        <>
          <rect x="30" y="19" width="11" height="10" fill="none" stroke="#e8e6f0" strokeWidth="1.5" rx="1" />
          <rect x="43" y="19" width="11" height="10" fill="none" stroke="#e8e6f0" strokeWidth="1.5" rx="1" />
          <line x1="41" y1="24" x2="43" y2="24" stroke="#e8e6f0" strokeWidth="1.5" />
        </>
      )}

      {/* Body */}
      <rect x="22" y="38" width="36" height="26" fill={data.shirt} />

      {/* Arms */}
      <rect x="8" y="38" width="14" height="26" fill={data.shirt} />
      <rect x="58" y="38" width="14" height="26" fill={data.shirt} />

      {/* Legs */}
      <rect x="22" y="64" width="16" height="26" fill={data.pants} />
      <rect x="42" y="64" width="16" height="26" fill={data.pants} />

      {/* Shoes */}
      <rect x="20" y="87" width="19" height="8" fill={data.shoes} rx="1" />
      <rect x="41" y="87" width="19" height="8" fill={data.shoes} rx="1" />
    </svg>
  );
}
