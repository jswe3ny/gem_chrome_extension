// Define our color themes
const COLOR_THEMES = {
    neonRed: {
      inactive: 'rgba(255, 23, 68, 0.15)',
      active: 'rgba(255, 23, 68, 0.3)',
      borderColor: '#ff1744',
      fontColor: {
        inactive: 'rgba(255, 255, 255, .3)',
        active: 'rgba(255, 255, 255, .9)',
      }
    },
    neonGreen: {
      inactive: 'rgba(0, 230, 118, 0.15)',
      active: 'rgba(0, 230, 118, 0.3)',
      borderColor: '#00e676',
      fontColor: {
        inactive: 'rgba(255, 255, 255, .3)',
        active: 'rgba(255, 255, 255, .9)',
      }
    },
    neonBlue: {
      inactive: 'rgba(41, 121, 255, 0.15)',
      active: 'rgba(41, 121, 255, 0.3)',
      borderColor: '#2979ff',
      fontColor: {
        inactive: 'rgba(255, 255, 255, .3)',
        active: 'rgba(255, 255, 255, .9)',
      }
    },
    neonPurple: {
      inactive: 'rgba(213, 0, 249, 0.15)',
      active: 'rgba(213, 0, 249, 0.3)',
      borderColor: '#d500f9',
      fontColor: {
        inactive: 'rgba(255, 255, 255, .3)',
        active: 'rgba(255, 255, 255, .9)',
      }
    }
};

// --- CHANGE 1: Add a variable to track the current filter ---
let activeFilter = 'all';

/**
 * The filter function now just updates the filter state
 * and calls the main styling function.
 */
function filterChats(themeName) {
  activeFilter = themeName;
  applyAllSavedStyles();
}

/**
 * This function now handles BOTH styling and filtering.
 */
function applyAllSavedStyles() {
    const allChatDivs = document.querySelectorAll('div[data-test-id="conversation"]');
  
    chrome.storage.sync.get(null, (allData) => {
      allChatDivs.forEach(chatDiv => {
        chatDiv.style.margin = '3px 0';
  
        const jslog = chatDiv.getAttribute('jslog');
        if (!jslog) return;
        const uniqueIdMatch = jslog.match(/c_([a-zA-Z0-9]{15,})/);
        const uniqueId = uniqueIdMatch ? uniqueIdMatch[0] : null;

        const savedTheme = allData[uniqueId]?.theme;
        
        // --- CHANGE 2: Add the filtering logic directly inside this function ---
        const shouldBeVisible = (activeFilter === 'all') || (savedTheme === activeFilter);
        chatDiv.style.display = shouldBeVisible ? 'flex' : 'none';
        
        // --- The rest of the styling logic is the same ---
        const hasTheme = uniqueId && savedTheme;
        const theme = hasTheme ? COLOR_THEMES[savedTheme] : null;

        if (hasTheme) {
          const isSelected = chatDiv.classList.contains('selected');
          if (isSelected) {
            chatDiv.style.backgroundColor = theme.active;
            chatDiv.style.borderLeft = `3px solid ${theme.borderColor}`;
            chatDiv.style.color = theme.fontColor.active;
          } else {
            chatDiv.style.backgroundColor = theme.inactive;
            chatDiv.style.borderLeft = `3px solid transparent`;
            chatDiv.style.color = theme.fontColor.inactive;
          }
        } else {
          chatDiv.style.backgroundColor = '';
          chatDiv.style.borderLeft = '';
          chatDiv.style.color = '';
        }
      });
    });
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'setTheme') {
      const activeChatDiv = document.querySelector('div[data-test-id="conversation"].selected');
      if (activeChatDiv) {
        const jslog = activeChatDiv.getAttribute('jslog');
        const uniqueIdMatch = jslog.match(/c_([a-zA-Z0-9]{15,})/);
        const uniqueId = uniqueIdMatch ? uniqueIdMatch[0] : null;
  
        if (uniqueId) {
          const dataToSave = { theme: request.theme };
          chrome.storage.sync.set({ [uniqueId]: dataToSave }, applyAllSavedStyles);
        }
      }
    }
  
    // --- CHANGE 3: Make sure the action name matches your popup.js ---
    if (request.action === 'filterChats') {
      filterChats(request.theme); 
    }

    if (request.action === 'clearAll') {
      chrome.storage.sync.clear(applyAllSavedStyles);
    }
});
  
// --- Run on page load and on changes ---
applyAllSavedStyles();
const observer = new MutationObserver(applyAllSavedStyles);
observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });