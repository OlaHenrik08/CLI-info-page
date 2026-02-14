// Main JavaScript for CLI Guide
// Additional interactivity and features

// Utility function to add class with animation
function animateElement(element, animationClass, duration = 600) {
    element.classList.add(animationClass);
    setTimeout(() => element.classList.remove(animationClass), duration);
}

// Initialize all features when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initSmoothScrolling();
    initCodeCopyButtons();
    initScrollAnimations();
    initKeyboardShortcuts();
    initActiveNavigation();
    addConsoleEasterEgg();
});

// Smooth scrolling for anchor links
function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Add copy functionality to code blocks
function initCodeCopyButtons() {
    document.querySelectorAll('.code-block').forEach(codeBlock => {
        // Create copy button
        const copyBtn = document.createElement('button');
        copyBtn.className = 'copy-btn';
        copyBtn.innerHTML = '📋 Copy';
        copyBtn.title = 'Copy code';
        copyBtn.setAttribute('aria-label', 'Copy code to clipboard');
        
        // Style the button
        copyBtn.style.cssText = `
            position: absolute;
            top: 0.5rem;
            right: 0.5rem;
            background: var(--terminal-green);
            color: var(--bg-primary);
            border: none;
            padding: 0.4rem 0.8rem;
            border-radius: var(--radius-sm);
            font-family: var(--font-mono);
            font-size: 0.75rem;
            cursor: pointer;
            opacity: 0;
            transition: all 0.2s ease;
            font-weight: 600;
            z-index: 10;
        `;
        
        // Make code block relative for absolute positioning
        codeBlock.style.position = 'relative';
        
        // Show button on hover
        codeBlock.addEventListener('mouseenter', () => {
            copyBtn.style.opacity = '1';
        });
        
        codeBlock.addEventListener('mouseleave', () => {
            if (copyBtn.innerHTML !== '✓ Copied!') {
                copyBtn.style.opacity = '0';
            }
        });
        
        // Copy functionality
        copyBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const code = codeBlock.querySelector('code');
            
            // Extract only the commands, not comments or output
            const lines = code.textContent.split('\n');
            const commands = lines
                .filter(line => line.trim().startsWith('$'))
                .map(line => line.replace(/^\$\s*/, '').trim())
                .join('\n');
            
            try {
                await navigator.clipboard.writeText(commands || code.textContent);
                copyBtn.innerHTML = '✓ Copied!';
                copyBtn.style.background = 'var(--terminal-cyan)';
                copyBtn.style.opacity = '1';
                
                setTimeout(() => {
                    copyBtn.innerHTML = '📋 Copy';
                    copyBtn.style.background = 'var(--terminal-green)';
                }, 2000);
            } catch (err) {
                console.error('Failed to copy:', err);
                copyBtn.innerHTML = '✗ Failed';
                setTimeout(() => {
                    copyBtn.innerHTML = '📋 Copy';
                }, 2000);
            }
        });
        
        codeBlock.appendChild(copyBtn);
    });
}

// Add animations on scroll
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, observerOptions);
    
    // Observe all cards
    document.querySelectorAll('.command-card, .tip-card, .pro-tip-card').forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = `opacity 0.5s ease ${index * 0.1}s, transform 0.5s ease ${index * 0.1}s`;
        observer.observe(card);
    });
}

// Keyboard shortcuts
function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + K to focus search
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            const searchBox = document.getElementById('commandSearch');
            if (searchBox) {
                searchBox.focus();
                searchBox.select();
            }
        }
        
        // Escape to clear search
        if (e.key === 'Escape') {
            const searchBox = document.getElementById('commandSearch');
            if (searchBox && document.activeElement === searchBox) {
                searchBox.value = '';
                searchBox.blur();
                
                // Trigger input event to clear results
                const event = new Event('input', { bubbles: true });
                searchBox.dispatchEvent(event);
            }
        }
        
        // Alt + H for home
        if (e.altKey && e.key === 'h') {
            e.preventDefault();
            window.location.href = '/index.html';
        }
    });
    
    // Display keyboard shortcut hint
    const searchBox = document.getElementById('commandSearch');
    if (searchBox) {
        const hint = document.createElement('span');
        hint.className = 'keyboard-hint';
        hint.textContent = 'Ctrl+K';
        hint.style.cssText = `
            position: absolute;
            right: 1rem;
            top: 50%;
            transform: translateY(-50%);
            font-size: 0.75rem;
            color: var(--text-dim);
            font-family: var(--font-mono);
            pointer-events: none;
        `;
        searchBox.parentElement.style.position = 'relative';
        searchBox.parentElement.appendChild(hint);
        
        // Hide hint when focused
        searchBox.addEventListener('focus', () => hint.style.opacity = '0');
        searchBox.addEventListener('blur', () => hint.style.opacity = '1');
    }
}

// Update active navigation based on current page
function initActiveNavigation() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    document.querySelectorAll('nav a').forEach(link => {
        link.classList.remove('active');
        const href = link.getAttribute('href');
        
        if (href) {
            const linkPage = href.split('/').pop();
            if (linkPage === currentPage || 
                (currentPage === '' && linkPage === 'index.html') ||
                (currentPage === 'index.html' && linkPage === 'index.html')) {
                link.classList.add('active');
            }
        }
    });
}

// Console Easter egg
function addConsoleEasterEgg() {
    const styles = [
        'color: #00ff41',
        'font-family: monospace',
        'font-size: 12px',
        'line-height: 1.5'
    ].join(';');
    
    console.log(`%c
╔═══════════════════════════════════════════╗
║                                           ║
║          CLI GUIDE - Terminal             ║
║          Made by students                 ║
║          for students                     ║
║                                           ║
║  Keyboard Shortcuts:                      ║
║  • Ctrl+K : Focus search                  ║
║  • Escape : Clear search                  ║
║  • Alt+H  : Go to home                    ║
║                                           ║
╚═══════════════════════════════════════════╝
    `, styles);
    
    console.log('%c> Welcome to CLI Guide!', 'color: #00d9ff; font-family: monospace; font-size: 14px; font-weight: bold;');
    console.log('%c> Check out the code on GitHub', 'color: #9ca3af; font-family: monospace;');
}

// Utility: Debounce function for performance
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Export functions for use in other scripts if needed
window.CLIGuide = {
    animateElement,
    debounce
};
