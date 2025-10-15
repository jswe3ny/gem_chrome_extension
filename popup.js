// popup.js (Updated)

document.addEventListener('DOMContentLoaded', () => {

  // --- Helper function to convert hex color to rgba ---
  function hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  // --- Helper function to create a full theme object from a base color ---
  function createThemeObject(color) {
    return {
      inactive: hexToRgba(color, 0.15),
      active: hexToRgba(color, 0.3),
      borderColor: color,
      fontColor: {
        inactive: 'rgba(255, 255, 255, .3)',
        active: 'rgba(255, 255, 255, .9)',
      }
    };
  }

  // --- Default Themes using the new detailed structure ---
  const defaultThemes = {
    'school-work': { label: 'School Work', ...createThemeObject('#2979ff') }, // Blue
    'coding-projects': { label: 'Coding Projects', ...createThemeObject('#00e676') }, // Green
    'personal': { label: 'Personal', ...createThemeObject('#d500f9') }, // Purple
    'urgent': { label: 'Urgent', ...createThemeObject('#ff1744') } // Red
  };

  const applyGrid = document.getElementById('apply-grid');
  const filterGrid = document.getElementById('filter-grid');

  function renderThemes(themes) {
    applyGrid.innerHTML = '';
    filterGrid.innerHTML = '';

    for (const themeName in themes) {
      const theme = themes[themeName];
      // Use the main borderColor for the color swatch
      const itemHTML = `
        <div class="color-item" data-theme="${themeName}">
          <div class="color-box" style="background-color:${theme.borderColor};"></div>
          <div class="color-label">${theme.label}</div>
        </div>
      `;
      applyGrid.insertAdjacentHTML('beforeend', itemHTML);
      filterGrid.insertAdjacentHTML('beforeend', itemHTML);
    }
    addEventListeners(themes);
  }

  function addEventListeners(themes) {
    document.querySelectorAll('.color-item').forEach(item => {
      item.addEventListener('click', () => {
        const themeName = item.dataset.theme;
        const gridId = item.parentElement.id;
        if (gridId === 'apply-grid') {
          sendMessageToContentScript({ action: 'setTheme', theme: themeName });
        } else if (gridId === 'filter-grid') {
          sendMessageToContentScript({ action: 'filterByTheme', theme: themeName });
        }
      });
    });
  }
  
  document.getElementById('show-all-button').addEventListener('click', () => {
    sendMessageToContentScript({ action: 'filterByTheme', theme: 'all' });
  });

  // --- NEW: Event Listener for the Clear button ---
  document.getElementById('clear-all-button').addEventListener('click', () => {
    if (confirm('Are you sure you want to remove all color assignments from your chats?')) {
        sendMessageToContentScript({ action: 'clearAll' });
    }
  });

  document.getElementById('add-new-button').addEventListener('click', () => {
    const labelInput = document.getElementById('new-label-input');
    const colorInput = document.getElementById('new-color-input');
    const label = labelInput.value.trim();
    const color = colorInput.value;
    
    if (!label) {
      alert('Please enter a category name.');
      return;
    }
    
    // Create a URL-friendly theme name (e.g., "My Project" -> "my-project")
    const themeName = label.toLowerCase().replace(/\s+/g, '-');
    const newTheme = { label: label, ...createThemeObject(color) };

    chrome.storage.sync.get({ organizerThemes: defaultThemes }, (data) => {
      const themes = data.organizerThemes;
      themes[themeName] = newTheme;
      chrome.storage.sync.set({ organizerThemes: themes }, () => {
        renderThemes(themes);
        labelInput.value = '';
        alert(`Category "${label}" added!`);
      });
    });
  });

  // Place this with your other event listeners in popup.js

document.getElementById('reset-defaults-button').addEventListener('click', () => {
    if (confirm('This will delete all your custom themes and assignments. Are you sure?')) {
        // First, clear everything
        chrome.storage.sync.clear(() => {
            // Then, immediately re-save the default themes
            chrome.storage.sync.set({ organizerThemes: defaultThemes }, () => {
                console.log('Extension has been reset to defaults.');
                renderThemes(defaultThemes); // Re-render the UI
                // Optionally, tell content script to refresh
                sendMessageToContentScript({ action: 'filterByTheme', theme: 'all' });
                alert('Organizer has been reset to defaults!');
            });
        });
    }
});

  document.querySelectorAll('.tab-button').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.tab-button, .tab-panel').forEach(el => el.classList.remove('active'));
      button.classList.add('active');
      document.getElementById(button.dataset.tab).classList.add('active');
    });
  });

  function sendMessageToContentScript(message) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if(tabs[0]?.id) {
            chrome.tabs.sendMessage(tabs[0].id, message);
            window.close(); // Close popup after action
        }
    });
  }

  // --- Initial Load ---
  // This ensures the popup always shows the latest themes, even if added on another computer.
  chrome.storage.sync.get({ organizerThemes: defaultThemes }, (data) => {
    // Also, if this is the first run, we set the defaults into storage.
    chrome.storage.sync.set({ organizerThemes: data.organizerThemes });
    renderThemes(data.organizerThemes);
  });
});