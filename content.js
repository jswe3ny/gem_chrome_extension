
let THEMES = {};
let activeFilter = 'all'; // Tracks the current filter

// --- Helper Functions ---
function getUniqueIdFromDiv(chatDiv) {
  const jslog = chatDiv.getAttribute('jslog');
  if (!jslog) return null;
  const uniqueIdMatch = jslog.match(/c_([a-f0-9]{16})/);
  return uniqueIdMatch ? uniqueIdMatch[0] : null;
}

// --- Main Styling and Filtering Function ---
// This single function handles both styling and filtering.
function applyStylesAndFilter() {
  chrome.storage.sync.get(null, (allData) => {
    // If our themes haven't been loaded from storage yet, do nothing.
    if (Object.keys(THEMES).length === 0) return;

    const allChatDivs = document.querySelectorAll('div[data-test-id="conversation"]');
    
    allChatDivs.forEach(chatDiv => {
      chatDiv.style.margin = '3px 0'; // A nice little margin for spacing

      const uniqueId = getUniqueIdFromDiv(chatDiv);
      const savedThemeName = allData[uniqueId]?.theme;
      
      // Determine if the chat should be visible based on the active filter
      const shouldBeVisible = (activeFilter === 'all') || (savedThemeName === activeFilter);
      chatDiv.style.display = shouldBeVisible ? 'flex' : 'none';
      
      const theme = savedThemeName ? THEMES[savedThemeName] : null;

      if (theme) {
        const isSelected = chatDiv.classList.contains('selected');
        // Apply styles for active (selected) or inactive chats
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

// --- Action Functions ---
function filterChats(themeName) {
  activeFilter = themeName;
  applyStylesAndFilter(); // Re-run the main function to apply the filter
}

// Clears ONLY chat assignments, not the theme definitions
function clearChatAssignments() {
  chrome.storage.sync.get(null, (allData) => {
    const keysToRemove = Object.keys(allData).filter(key => key.startsWith('c_'));
    if (keysToRemove.length > 0) {
      chrome.storage.sync.remove(keysToRemove, () => {
        console.log('All chat assignments cleared.');
        applyStylesAndFilter(); // Refresh UI
      });
    }
  });
}

// --- Listeners ---
chrome.runtime.onMessage.addListener((request) => {
    if (request.action === 'setTheme') {
      const activeChatDiv = document.querySelector('div[data-test-id="conversation"].selected');
      if (activeChatDiv) {
        const uniqueId = getUniqueIdFromDiv(activeChatDiv);
        if (uniqueId) {
          chrome.storage.sync.set({ [uniqueId]: { theme: request.theme } });
        }
      }
    } else if (request.action === 'filterByTheme') {
      filterChats(request.theme); 
    } else if (request.action === 'clearAll') {
      clearChatAssignments();
    }
});


// Listen for any changes in storage
chrome.storage.onChanged.addListener((changes, namespace) => {
  console.log('Storage changed, re-applying styles.');
  
  if (namespace === 'sync') {
    if (changes.organizerThemes) {
       initialize(); // This re-fetches themes and then applies styles
    } else {
       applyStylesAndFilter();
    }
  }
});

// --- Initialization ---
// Loads themes from storage and then applies them for the first time.
function initialize() {
    chrome.storage.sync.get('organizerThemes', (data) => {
        if (data.organizerThemes) {
            THEMES = data.organizerThemes;
            console.log('Themes loaded from storage.');
            applyStylesAndFilter();
        } else {
            console.log('No themes found in storage yet.');
        }
    });
}

// Use a MutationObserver to re-apply styles when Gemini's UI changes dynamically
const observer = new MutationObserver(() => {
    applyStylesAndFilter();
});
observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

// Start everything
initialize();