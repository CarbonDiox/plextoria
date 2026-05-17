import { defaultAvatar } from "./Avatar";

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

export function AvatarHead({
  data,
  size = 40,
}: {
  data?: Partial<AvatarData>;
  size?: number;
}) {
  const d = { ...defaultAvatar, ...data };
  const hasHairTop = d.hairStyle === "short" || d.hairStyle === "long";
  const hasMohawk = d.hairStyle === "mohawk";
  const hasCap = d.hatStyle === "cap";

  return (
    <svg viewBox="0 0 26 32" width={size} height={size}>
      {/* Cap */}
      {hasCap && (
        <>
          <rect x="0" y="0" width="26" height="8" fill={d.hatColor} rx="2" />
          <rect x="-2" y="6" width="30" height="3" fill={d.hatColor} rx="1" />
        </>
      )}

      {/* Mohawk */}
      {hasMohawk && (
        <rect x="9" y="0" width="8" height="6" fill={d.hair} rx="1" />
      )}

      {/* Head */}
      <rect x="0" y="6" width="26" height="26" fill={d.skin} rx="3" />

      {/* Hair top */}
      {hasHairTop && (
        <rect x="0" y="6" width="26" height="7" fill={d.hair} rx="3" />
      )}

      {/* Hair sides */}
      {d.hairStyle === "long" && (
        <>
          <rect x="0" y="13" width="4" height="10" fill={d.hair} />
          <rect x="22" y="13" width="4" height="10" fill={d.hair} />
        </>
      )}

      {/* Eyes */}
      <rect x="5" y="17" width="5" height="5" fill="#2c2c2c" rx="1" />
      <rect x="16" y="17" width="5" height="5" fill="#2c2c2c" rx="1" />

      {/* Mouth */}
      <rect x="8" y="25" width="10" height="3" fill="#c0392b" rx="1" />

      {/* Glasses */}
      {d.glasses && (
        <>
          <rect x="3" y="15" width="9" height="9" fill="none" stroke="#e8e6f0" strokeWidth="1.5" rx="1" />
          <rect x="14" y="15" width="9" height="9" fill="none" stroke="#e8e6f0" strokeWidth="1.5" rx="1" />
          <line x1="12" y1="19" x2="14" y2="19" stroke="#e8e6f0" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
}
