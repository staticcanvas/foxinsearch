/**
 * Loads CSS from the provided theme object and caches it in localStorage.
 * It checks localStorage first for cached CSS to persist it across page loads.
 * @param {string} themeName The key in the theme object (e.g., 'themename').
 * @param {object} themeObject The object containing the CSS strings (e.g., FoxinThems).
 * @param {string} storageKey The key to use for localStorage (e.g., 'cachedThemeCSS').
 */
export function foxinLoadTheme(themeName, themeObject, storageKey = 'cachedThemeCSS') {
    // 1. Check if the style is already present (to prevent duplicates)
    if (document.getElementById(storageKey)) {
        console.log('CSS already loaded.');
        return;
    }

    let css = null;

    // 2. Attempt to load CSS from localStorage (caching across page loads)
    try {
        const cachedCss = localStorage.getItem(storageKey);
        if (cachedCss) {
            css = cachedCss;
            console.log('CSS loaded from localStorage.');
        }
    } catch (e) {
        console.warn('localStorage access denied or failed:', e);
    }

    // 3. If not in localStorage, load it from the object and cache it
    if (!css) {
        if (themeObject && themeObject[themeName]) {
            css = themeObject[themeName];
            console.log('CSS loaded from theme object.');

            try {
                localStorage.setItem(storageKey, css);
                console.log('CSS cached in localStorage.');
            } catch (e) {
                console.warn('Failed to cache CSS in localStorage:', e);
            }
        } else {
            console.error(`Theme name "${themeName}" not found in the theme object.`);
            return;
        }
    }

    // 4. Inject the CSS into the document's <head>
    const style = document.createElement('style');
    style.id = storageKey; // Use the storageKey as ID for easy lookup
    style.type = 'text/css';

    if (style.styleSheet) {
        // IE compatibility
        style.styleSheet.cssText = css;
    } else {
        // Standard browsers
        style.appendChild(document.createTextNode(css));
    }

    document.head.appendChild(style);
    console.log('Theme CSS injected into the page.');
}

