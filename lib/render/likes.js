const LIKES_PATTERN = /\{([^{}]+) likes\}/g;

export function fillLikes(text, likes) {
  return text.replace(LIKES_PATTERN, (_, identifier) =>
    String(likes?.[identifier.trim()] ?? 0)
  );
}
