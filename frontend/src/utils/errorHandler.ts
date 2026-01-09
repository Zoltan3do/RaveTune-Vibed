// Simple error handler to replace alert() calls
export function showError(message: string) {
  // Create a simple toast-like notification
  const toast = document.createElement('div')
  toast.textContent = message
  toast.className = 'fixed top-4 right-4 bg-red-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-in slide-in-from-top'
  toast.style.animation = 'slideIn 0.3s ease-out'
  
  document.body.appendChild(toast)
  
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease-out'
    setTimeout(() => {
      document.body.removeChild(toast)
    }, 300)
  }, 3000)
}

// Add CSS animation if not exists
if (!document.getElementById('error-toast-styles')) {
  const style = document.createElement('style')
  style.id = 'error-toast-styles'
  style.textContent = `
    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    @keyframes slideOut {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(100%);
        opacity: 0;
      }
    }
  `
  document.head.appendChild(style)
}

