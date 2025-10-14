document.addEventListener('DOMContentLoaded', () => {

    // --- 1. APPLY THEME LOGIC ---
    // FIXED: Selector is now more specific
    document.querySelectorAll('.apply-theme-controls .color-box').forEach(box => {
      box.addEventListener('click', () => {
        const theme = box.dataset.theme;
        sendMessageToContentScript({ action: 'setTheme', theme: theme });
      });
    });
  
    // --- 2. FILTER DROPDOWN LOGIC ---
    const filterMenuButton = document.getElementById('filter-menu-button');
    const filterDropdown = document.getElementById('filter-dropdown');
  
    filterMenuButton.addEventListener('click', () => {
      filterDropdown.classList.toggle('hidden');
      const isHidden = filterDropdown.classList.contains('hidden');
      filterMenuButton.textContent = isHidden ? 'Filter by Theme ▼' : 'Filter by Theme ▲';
    });
  
    document.querySelectorAll('.filter-box').forEach(box => {
      box.addEventListener('click', () => {
        const theme = box.dataset.theme;
        sendMessageToContentScript({ action: 'filterChats', theme: theme });
      });
    });
  
    document.getElementById('show-all-button').addEventListener('click', () => {
      sendMessageToContentScript({ action: 'filterChats', theme: 'all' });
    });
    
    // --- 3. CLEAR ALL LOGIC ---
    // FIXED: Listener for the Clear All button is back
    document.getElementById('clear-all-button').addEventListener('click', () => {
      sendMessageToContentScript({ action: 'clearAll' });
    });
  
    // --- 4. HELPER FUNCTION ---
    function sendMessageToContentScript(message) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, message);
          window.close();
        }
      });
    }
  });