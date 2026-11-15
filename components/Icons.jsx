const defaultClassName = "h-4 w-4 inline-block align-middle";
const svgProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round",
  strokeLinejoin: "round"
};

function IconSVG({ name, className = "", variable }) {
  const svgClassName = `${defaultClassName} ${className}`.trim();

  switch (name) {
    case "el-heading":
      return (
        <svg className={svgClassName} viewBox="0 0 24 24" {...svgProps}>
          <path d="M4 5v14" />
          <path d="M20 5v14" />
          <path d="M4 12h16" />
        </svg>
      );

    case "el-text":
      return (
        <svg className={svgClassName} viewBox="0 0 24 24" {...svgProps}>
          <path d="M4 7V5h16v2" />
          <path d="M12 5v14" />
          <path d="M9 19h6" />
        </svg>
      );

    case "el-image":
      return (
        <svg className={svgClassName} viewBox="0 0 24 24" {...svgProps}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="m21 15-5-5L5 21" />
        </svg>
      );

    case "el-input":
      return (
        <svg className={svgClassName} viewBox="0 0 24 24" {...svgProps}>
          <rect x="2" y="8" width="20" height="8" rx="2" />
          <path d="M6 12h.01" />
        </svg>
      );

    case "el-button":
      return (
        <svg className={svgClassName} viewBox="0 0 24 24" {...svgProps}>
          <rect x="2" y="7" width="20" height="10" rx="3" />
          <path d="M12 11v2" />
          <path d="M10 12h4" />
        </svg>
      );

    case "el-clickbox":
      return (
        <svg className={svgClassName} viewBox="0 0 24 24" {...svgProps}>
          <rect x="3" y="3" width="18" height="18" rx="2" strokeDasharray="4 2" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );

    default:
      return null;
  }
}

export default function Icon(props) {
  if (props.inline == true) return (
    <span className="inline-flex items-center leading-none">
      <IconSVG {...props} className="inline-block align-middle translate-y-[3px]" />
    </span>
  );
  else return (
    <IconSVG {...props} />
  );
}
