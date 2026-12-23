import { initializeAccountShell } from './account-shell.js';

window.addEventListener('DOMContentLoaded', () => {
  if (window.songsketchApp) {
    initializeAccountShell(window.songsketchApp).catch(error => {
      console.error('SongSketch account initialization failed:', error);
    });
  }
});
