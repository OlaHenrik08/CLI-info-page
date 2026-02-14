// CLI Command Search Functionality
let commandsData = [];
let searchResultsContainer = null;

// Load commands from JSON
async function loadCommands() {
    try {
        const response = await fetch('./data/commands.json');
        if (!response.ok) {
            // Try alternative path for pages in subdirectory
            const altResponse = await fetch('../data/commands.json');
            if (altResponse.ok) {
                const data = await altResponse.json();
                commandsData = data.commands;
                return;
            }
        }
        const data = await response.json();
        commandsData = data.commands;
    } catch (error) {
        console.error('Could not load commands:', error);
    }
}

// Search functionality with scoring
function searchCommands(query) {
    if (!query || query.length < 2) {
        return [];
    }
    
    query = query.toLowerCase();
    
    return commandsData
        .map(cmd => {
            let score = 0;
            const name = cmd.name.toLowerCase();
            const fullName = cmd.fullName.toLowerCase();
            const description = cmd.description.toLowerCase();
            
            // Exact name match gets highest score
            if (name === query) score += 100;
            // Name starts with query
            else if (name.startsWith(query)) score += 50;
            // Name contains query
            else if (name.includes(query)) score += 25;
            
            // Full name matches
            if (fullName.includes(query)) score += 15;
            
            // Description matches
            if (description.includes(query)) score += 10;
            
            // Category matches
            if (cmd.category.toLowerCase().includes(query)) score += 5;
            
            return { ...cmd, score };
        })
        .filter(cmd => cmd.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 8); // Limit to top 8 results
}

// Display search results
function displayResults(results) {
    if (!searchResultsContainer) return;
    
    if (results.length === 0) {
        searchResultsContainer.innerHTML = `
            <article class="no-results">
                <p>No commands found. Try another search term.</p>
                <p style="margin-top: 0.5rem; font-size: 0.85rem; color: var(--text-dim);">
                    Try: "list", "copy", "git", "remove"
                </p>
            </article>
        `;
        searchResultsContainer.style.display = 'block';
        return;
    }
    
    const html = results.map(cmd => {
        const categoryPage = getCategoryPage(cmd.category);
        const icon = getCategoryIcon(cmd.category);
        
        return `
            <article class="search-result-card" role="article">
                <header class="result-header">
                    <code class="result-command">${icon} ${cmd.name}</code>
                    <span class="result-category">${cmd.category}</span>
                </header>
                <p class="result-description">${highlightQuery(cmd.description, getLastQuery())}</p>
                ${cmd.example ? `<code class="result-example">$ ${cmd.example}</code>` : ''}
                <a href="pages/${categoryPage}" class="result-link" aria-label="Learn more about ${cmd.name}">
                    Learn more →
                </a>
            </article>
        `;
    }).join('');
    
    searchResultsContainer.innerHTML = html;
    searchResultsContainer.style.display = 'block';
}

// Get the correct page for a category
function getCategoryPage(category) {
    const categoryMap = {
        'navigation': 'basics.html',
        'file-system': 'file-system.html',
        'git': 'git.html'
    };
    return categoryMap[category] || 'basics.html';
}

// Get icon for category
function getCategoryIcon(category) {
    const iconMap = {
        'navigation': '📁',
        'file-system': '🗂️',
        'git': '🔀'
    };
    return iconMap[category] || '💻';
}

// Highlight search query in text
let lastQuery = '';
function getLastQuery() {
    return lastQuery;
}

function highlightQuery(text, query) {
    if (!query || query.length < 2) return text;
    
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark style="background: rgba(0, 255, 65, 0.2); color: var(--terminal-green); padding: 0 0.2em; border-radius: 2px;">$1</mark>');
}

// Clear search results
function clearResults() {
    if (searchResultsContainer) {
        searchResultsContainer.style.display = 'none';
        searchResultsContainer.innerHTML = '';
    }
}

// Initialize search on page load
document.addEventListener('DOMContentLoaded', async () => {
    await loadCommands();
    
    const searchBox = document.getElementById('commandSearch');
    
    if (!searchBox) return;
    
    // Create results container if it doesn't exist
    searchResultsContainer = document.getElementById('searchResults');
    if (!searchResultsContainer) {
        searchResultsContainer = document.createElement('section');
        searchResultsContainer.id = 'searchResults';
        searchResultsContainer.className = 'search-results';
        searchResultsContainer.setAttribute('role', 'region');
        searchResultsContainer.setAttribute('aria-label', 'Search results');
        searchBox.parentElement.appendChild(searchResultsContainer);
    }
    
    let searchTimeout;
    
    // Live search with debouncing
    searchBox.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        const query = e.target.value.trim();
        lastQuery = query;
        
        if (query.length < 2) {
            clearResults();
            return;
        }
        
        // Show loading state
        searchResultsContainer.innerHTML = '<article class="loading-results"><p>Searching...</p></article>';
        searchResultsContainer.style.display = 'block';
        
        searchTimeout = setTimeout(() => {
            const results = searchCommands(query);
            displayResults(results);
        }, 300);
    });
    
    // Clear results when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')) {
            clearResults();
        }
    });
    
    // Prevent clearing when clicking inside search area
    searchBox.addEventListener('click', (e) => {
        e.stopPropagation();
        if (searchBox.value.length >= 2) {
            const results = searchCommands(searchBox.value);
            displayResults(results);
        }
    });
    
    // Arrow key navigation through results
    searchBox.addEventListener('keydown', (e) => {
        const results = searchResultsContainer.querySelectorAll('.search-result-card');
        if (results.length === 0) return;
        
        const currentFocus = document.activeElement;
        let currentIndex = Array.from(results).indexOf(currentFocus);
        
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (currentIndex < results.length - 1) {
                results[currentIndex + 1].querySelector('.result-link').focus();
            } else {
                results[0].querySelector('.result-link').focus();
            }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (currentIndex > 0) {
                results[currentIndex - 1].querySelector('.result-link').focus();
            } else {
                searchBox.focus();
            }
        }
    });
});

// Add CSS for search results dynamically
const searchStyles = document.createElement('style');
searchStyles.textContent = `
    .search-results {
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: var(--bg-card);
        border: 2px solid var(--terminal-green);
        border-radius: var(--radius-lg);
        margin-top: 0.5rem;
        max-height: 500px;
        overflow-y: auto;
        z-index: 1000;
        box-shadow: 0 10px 40px rgba(0, 255, 65, 0.3);
        display: none;
        animation: slideDown 0.3s ease-out;
    }
    
    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .search-result-card {
        padding: var(--spacing-md);
        border-bottom: 1px solid var(--border-color);
        transition: all 0.2s ease;
    }
    
    .search-result-card:last-child {
        border-bottom: none;
    }
    
    .search-result-card:hover {
        background: rgba(0, 255, 65, 0.05);
        padding-left: calc(var(--spacing-md) + 8px);
    }
    
    .result-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
    }
    
    .result-command {
        background: var(--code-bg);
        color: var(--terminal-green);
        padding: 0.25rem 0.75rem;
        border-radius: var(--radius-sm);
        font-family: var(--font-mono);
        font-weight: 600;
        border: 1px solid var(--terminal-green);
        font-size: 0.9rem;
    }
    
    .result-category {
        font-size: 0.7rem;
        color: var(--text-dim);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        font-weight: 600;
    }
    
    .result-description {
        color: var(--text-secondary);
        font-size: 0.9rem;
        margin-bottom: 0.5rem;
        line-height: 1.6;
    }
    
    .result-example {
        display: block;
        background: var(--code-bg);
        color: var(--terminal-cyan);
        padding: 0.4rem 0.6rem;
        border-radius: var(--radius-sm);
        font-size: 0.85rem;
        margin-bottom: 0.5rem;
        border: 1px solid rgba(0, 217, 255, 0.2);
    }
    
    .result-link {
        color: var(--terminal-cyan);
        text-decoration: none;
        font-size: 0.9rem;
        font-weight: 600;
        transition: all 0.2s ease;
        display: inline-block;
    }
    
    .result-link:hover {
        color: var(--terminal-green);
        transform: translateX(4px);
    }
    
    .result-link:focus {
        outline: 2px solid var(--terminal-cyan);
        outline-offset: 2px;
    }
    
    .no-results, .loading-results {
        padding: var(--spacing-lg);
        text-align: center;
        color: var(--text-secondary);
    }
    
    .loading-results {
        color: var(--terminal-cyan);
    }
    
    .search-container {
        position: relative;
    }
    
    .keyboard-hint {
        transition: opacity 0.2s ease;
    }
`;

document.head.appendChild(searchStyles);
