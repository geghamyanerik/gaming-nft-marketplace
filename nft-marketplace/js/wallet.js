// Ընտրությունը պահվում է բրաուզերում․ սա ուսումնական դրամապանակ է։
const walletButton = document.querySelector('#wallet');
const walletDialog = document.querySelector('#wallet-dialog');
const disconnect = document.querySelector('#disconnect');

function updateWallet() {
  const provider = localStorage.getItem('gamevault-wallet');
  walletButton.textContent = provider ? '0x4f3e…a2b7' : 'Connect Wallet';
  disconnect.hidden = !provider;
  const account = document.querySelector('#account');
  if (account && provider) account.textContent = provider + ' · 0x4f3e…a2b7';
  if (account && !provider) account.textContent = 'Choose a provider to connect.';
}

walletButton.onclick = () => walletDialog.showModal();
for (const button of document.querySelectorAll('[data-open-wallet]')) {
  button.onclick = () => walletDialog.showModal();
}
for (const button of walletDialog.querySelectorAll('[data-provider]')) {
  button.onclick = () => {
    localStorage.setItem('gamevault-wallet', button.dataset.provider);
    walletDialog.close();
    updateWallet();
  };
}
disconnect.onclick = () => {
  localStorage.removeItem('gamevault-wallet');
  walletDialog.close();
  updateWallet();
};
window.addEventListener('pageshow', updateWallet);
