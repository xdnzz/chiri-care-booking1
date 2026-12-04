export const iconSize = { width: 32, height: 32 };

export const iconContentType = "image/svg+xml";

const maple = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="10" fill="#f6f3ec"/>
  <path fill="#1c2f26" d="M16 6.4c2.4 2.6 6.2 4.6 7 8.8.7 3.4-.8 6.8-3.8 8.1 1.1.9 1.8 2 1.8 3.3H11.4c.2-1.3.9-2.4 2-3.2-2.8-1.1-4.6-4.1-4.1-7.6.6-4.4 4-6.8 6.7-9.4z"/>
  <path d="M16 11.2v11.2" stroke="#f6f3ec" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M16 15.4c-1.7.9-2.8 1.1-3.8.7" stroke="#f6f3ec" stroke-width="1.15" stroke-linecap="round"/>
  <path d="M16 18.6c1.5.8 2.6 1 3.6.5" stroke="#f6f3ec" stroke-width="1.15" stroke-linecap="round"/>
</svg>`;

const pulse = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" fill="#f5f6f8"/>
  <path d="M4 16H10L13.5 9.5L18.5 22.5L22 16H28" fill="none" stroke="#0f1115" stroke-width="2.75" stroke-linejoin="miter" stroke-miterlimit="3.2" stroke-linecap="square"/>
</svg>`;

export function brandIcon(id: string) {
  return id === "pulse" ? pulse : maple;
}

export function iconResponse(svg: string) {
  return new Response(svg, {
    headers: { "Content-Type": iconContentType },
  });
}
