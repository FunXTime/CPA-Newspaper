export default function PageSeparator({ config }) {
  const { x, y, width, height, gray, darkGray, veryDarkGray } = config;

  return (
    <svg
      aria-hidden
      viewBox="0 0 72 810"
      preserveAspectRatio="none"
      className="pointer-events-none absolute z-[998] select-none"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: `${width}%`,
        height: `${height}%`
      }}
    >
      <path
        fill={gray}
        d="M0 0C14 1 26 6 36 16C46 6 58 1 72 0C66 120 58 200 58 405C58 610 66 690 72 810C58 809 46 804 36 794C26 804 14 809 0 810C6 690 14 610 14 405C14 200 6 120 0 0Z"
      />
      <path
        fill={darkGray}
        d="M11 2C20 5 28 9 36 16C44 9 52 5 61 2C56 120 50 200 50 405C50 610 56 690 61 808C52 805 44 801 36 794C28 801 20 805 11 808C16 690 22 610 22 405C22 200 16 120 11 2Z"
      />
      <path
        fill="none"
        stroke={veryDarkGray}
        strokeWidth="1.25"
        strokeLinecap="round"
        d="M36 16V794"
      />
    </svg>
  );
}
