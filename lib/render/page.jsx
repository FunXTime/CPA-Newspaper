import renderElement from "./element";

export default function renderPage(page, context = {}) {
  return Object.entries(page.elements).map(([id, element]) =>
    renderElement({
      id,
      ...element
    }, context)
  );
}
