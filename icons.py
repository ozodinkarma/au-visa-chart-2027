"""Original minimalist line icons (24x24 grid, 1.8 stroke, round caps). Drawn for this app; not Apple assets."""
P = {
 "check":   '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.6 2.6L16.5 9"/>',
 "chart":   '<rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>',
 "points":  '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
 "cost":    '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10h18M7 14.5h3"/>',
 "naati":   '<path d="M4 6h9M8.5 4v2M6 6c.6 3 2.6 5.4 5.5 6.5M11 6c-.6 3-2.8 5.6-6 7"/><path d="M13 20l3.5-8 3.5 8M14.2 17.5h4.6"/>',
 "agent":   '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/><path d="M17.5 4.5l1 1 2-2"/>',
 "install": '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M12 7v7M9.2 11.4L12 14.2l2.8-2.8M10.5 18.5h3"/>',
 "news":    '<path d="M5 4.5h11a2 2 0 0 1 2 2V19a1.5 1.5 0 0 0 3 0V9h-3"/><path d="M5 4.5V18a1.5 1.5 0 0 0 1.5 1.5H19.5"/><path d="M8 8.5h6M8 12h6M8 15.5h4"/>',
 "aus":     '<path d="M12 3.5l1 2.4 2.5.2-1.9 1.6.6 2.5L12 8.9l-2.2 1.3.6-2.5-1.9-1.6 2.5-.2z"/><path d="M6 11.5l.7 1.6 1.7.1-1.3 1.1.4 1.7L6 15.1l-1.5.9.4-1.7-1.3-1.1 1.7-.1z"/><path d="M18 11.5l.7 1.6 1.7.1-1.3 1.1.4 1.7-1.5-.9-1.5.9.4-1.7-1.3-1.1 1.7-.1z"/><path d="M12 15.5l.7 1.6 1.7.1-1.3 1.1.4 1.7-1.5-.9-1.5.9.4-1.7-1.3-1.1 1.7-.1z"/>',
 "data":    '<path d="M4 20h16"/><rect x="5.5" y="11" width="3" height="6.5" rx="1"/><rect x="10.5" y="6.5" width="3" height="11" rx="1"/><rect x="15.5" y="13.5" width="3" height="4" rx="1"/>',
 "trend":   '<path d="M3.5 17l5.5-5.5 3.5 3.5 7-7"/><path d="M15 8h4.5v4.5"/>',
 "map":     '<path d="M9 4.5L3.5 6.5v13l5.5-2 6 2 5.5-2v-13l-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
 "doc":     '<path d="M7 3.5h7l4.5 4.5v12.5H7z"/><path d="M14 3.5V8h4.5M9.5 12.5h6M9.5 16h4"/>',
 "people":  '<circle cx="9" cy="9" r="3"/><circle cx="16.5" cy="10" r="2.3"/><path d="M3.5 19c.6-3 2.8-4.6 5.5-4.6s4.9 1.6 5.5 4.6M14.5 15.2c2.6-.4 5 .9 5.8 3.8"/>',
 "pin":     '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
 "area":    '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M4 9h16M9 4v16"/>',
 "globe":   '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 3.6 5.6 3.6 8.5s-1 5.9-3.6 8.5c-2.6-2.6-3.6-5.6-3.6-8.5s1-5.9 3.6-8.5z"/>',
 "flag":    '<path d="M5.5 21V4M5.5 4.5h11l-2 3.5 2 3.5h-11"/>',
 "heart":   '<path d="M12 19.5s-7.5-4.6-7.5-10A4 4 0 0 1 12 7.2a4 4 0 0 1 7.5 2.3c0 5.4-7.5 10-7.5 10z"/>',
 "coin":    '<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.2c-.5-.9-1.4-1.4-2.5-1.4-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2.1 2.6.9 2.6 2.1-1.1 2.1-2.6 2.1c-1.1 0-2-.5-2.6-1.4M12 6.5v1.3M12 16.2v1.3"/>',
 "smile":   '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14c.9 1.4 2.1 2 3.5 2s2.6-.6 3.5-2"/><path d="M9 9.5v.5M15 9.5v.5"/>',
 "spark":   '<path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8z"/><path d="M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
 "moon":    '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/><path d="M16 4.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/>',
 "game":    '<rect x="3" y="7.5" width="18" height="10" rx="5"/><path d="M7.5 11v3M6 12.5h3"/><circle cx="15.5" cy="11.5" r=".6"/><circle cx="17.5" cy="13.5" r=".6"/>',
 "case":    '<path d="M4 7.5h6l1.5 2H20v9.5H4z"/><circle cx="12.5" cy="14" r="2.6"/><path d="M14.4 15.9l2.1 2.1"/>',
 "comic":   '<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M12 4v16M3.5 12h8.5"/><path d="M14.5 9.5h4l-1.2 1.6M14.8 15.5c1.2 1 2.6 1 3.7 0"/>',
 "home":    '<path d="M4 11l8-6.5 8 6.5"/><path d="M6.5 9.5V20h11V9.5"/><path d="M10 20v-5h4v5"/>',
 "chat":    '<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4.5 3.5v-3.5h0a2 2 0 0 1-2-2z"/><path d="M9 10.5h.01M12 10.5h.01M15 10.5h.01"/>',
 "scale":   '<path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7l-2.5 6a2.5 2.5 0 0 0 5 0zM19 7l-2.5 6a2.5 2.5 0 0 0 5 0z"/>',
 "lock":    '<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><path d="M12 14.5v2"/>',
 "clock":   '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 "share":   '<path d="M12 3.5v11M8 7.5l4-4 4 4"/><path d="M6 11.5v7a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5v-7"/>',
}


def svg(name, size=28, stroke="currentColor", width=1.8):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="{stroke}" '
            f'stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{P.get(name, P["spark"])}</svg>')
