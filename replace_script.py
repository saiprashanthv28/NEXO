import re

with open('script.js', 'r') as f:
    content = f.read()

helpers = """
// ==========================================
// Custom UI Components (Toasts & Modals)
// ==========================================

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => toast.remove());
  }, 3000);
}

function showConfirm(title, message, primaryBtnText, onConfirm) {
  const modal = document.getElementById('customConfirmModal');
  if (!modal) return;
  
  document.getElementById('customConfirmTitle').innerText = title;
  document.getElementById('customConfirmMessage').innerText = message;
  const primaryBtn = document.getElementById('customConfirmPrimaryBtn');
  primaryBtn.innerText = primaryBtnText;
  
  modal.style.display = 'flex';
  
  const handleConfirm = () => {
    modal.style.display = 'none';
    cleanup();
    onConfirm();
  };
  
  const handleCancel = () => {
    modal.style.display = 'none';
    cleanup();
  };
  
  primaryBtn.addEventListener('click', handleConfirm);
  document.getElementById('customConfirmSecondaryBtn').addEventListener('click', handleCancel);
  
  function cleanup() {
    primaryBtn.removeEventListener('click', handleConfirm);
    document.getElementById('customConfirmSecondaryBtn').removeEventListener('click', handleCancel);
  }
}
"""

content = content.replace("console.log(\"JS LOADED\");", f"console.log(\"JS LOADED\");\n{helpers}\n")

# Replace simple alerts
content = re.sub(r'alert\(("Event Created ✅"|\'You have joined the waiting list\.\'|"Join request sent to the team leader!"|`Cancelled registration for "\$\{eventName\}"`)\)', r'showToast(\1, "success")', content)
content = re.sub(r'alert\((.*?)\)', r'showToast(\1, "error")', content)

with open('script.js', 'w') as f:
    f.write(content)

