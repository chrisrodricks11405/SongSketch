import { AuthService } from './auth.js';
import { isSupabaseConfigured } from './supabase.js';
import { CloudProjectStore } from './project-storage.js';

export async function initializeAccountShell(app) {
  const auth = new AuthService();
  const projects = new CloudProjectStore();
  const actions = document.querySelector('.nav-actions');
  if (!actions) return;

  const accountButton = document.createElement('button');
  accountButton.className = 'btn btn-sm';
  accountButton.type = 'button';
  accountButton.textContent = 'Account';
  accountButton.setAttribute('aria-haspopup', 'dialog');
  actions.prepend(accountButton);

  const modal = document.createElement('section');
  modal.className = 'ss-account-overlay';
  modal.hidden = true;
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'ss-account-title');
  modal.innerHTML = `
    <div class="ss-account-card">
      <div class="ss-account-heading">
        <div><p class="ss-account-eyebrow">SONGSKETCH</p><h2 id="ss-account-title">Your account</h2></div>
        <button type="button" class="ss-account-close" aria-label="Close account panel">×</button>
      </div>
      <p class="ss-account-message" role="status" aria-live="polite"></p>
      <div class="ss-auth-forms">
        <label>Email<input class="ss-email" type="email" autocomplete="email" maxlength="254" required></label>
        <label>Password<input class="ss-password" type="password" autocomplete="current-password" minlength="8" required></label>
        <div class="ss-account-actions">
          <button type="button" class="btn btn-primary ss-signin">Sign in</button>
          <button type="button" class="btn ss-signup">Create account</button>
        </div>
        <button type="button" class="btn ss-google">Continue with Google</button>
        <button type="button" class="ss-reset">Forgot password?</button>
      </div>
      <div class="ss-authenticated" hidden>
        <p class="ss-user-email"></p>
        <div class="ss-account-actions">
          <button type="button" class="btn btn-primary ss-cloud-save">Save current song to cloud</button>
          <button type="button" class="btn ss-signout">Sign out</button>
        </div>
        <h3>Your cloud projects</h3><ul class="ss-project-list"></ul>
      </div>
      <p class="ss-account-footnote">Private projects are protected by database access policies. Keep your credentials private.</p>
    </div>`;
  document.body.append(modal);

  const $ = selector => modal.querySelector(selector);
  const showMessage = (value, error = false) => {
    $('.ss-account-message').textContent = value;
    $('.ss-account-message').classList.toggle('is-error', error);
  };
  const setBusy = busy => modal.querySelectorAll('button').forEach(button => { button.disabled = busy; });
  const closeModal = () => { modal.hidden = true; accountButton.focus(); };

  async function refreshProjects() {
    const list = $('.ss-project-list');
    list.replaceChildren();
    const items = await projects.listProjects();
    if (!items.length) {
      const empty = document.createElement('li');
      empty.textContent = 'No cloud projects yet.';
      list.append(empty);
      return;
    }
    for (const item of items) {
      const row = document.createElement('li');
      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'ss-project-open';
      open.textContent = item.title;
      open.addEventListener('click', () => run(async () => {
        const song = await projects.loadProject(item.id);
        app.normalizeImportedSong(song);
        app.renderHookpad();
        app.renderPianoKeyboard();
        app.updateMagicPalette();
        app.saveToStorage();
        app.showToast('Cloud project loaded.');
        closeModal();
      }));
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'ss-project-delete';
      remove.textContent = 'Delete';
      remove.setAttribute('aria-label', `Delete ${item.title}`);
      remove.addEventListener('click', () => run(async () => {
        if (!window.confirm(`Delete "${item.title}" from cloud storage? This cannot be undone.`)) return;
        await projects.deleteProject(item.id);
        await refreshProjects();
        showMessage('Project deleted.');
      }));
      row.append(open, remove);
      list.append(row);
    }
  }

  async function showSession(session) {
    const signedIn = Boolean(session?.user);
    $('.ss-auth-forms').hidden = signedIn;
    $('.ss-authenticated').hidden = !signedIn;
    accountButton.textContent = signedIn ? 'My Account' : 'Sign in';
    if (signedIn) {
      $('.ss-user-email').textContent = session.user.email || 'Signed in';
      try { await refreshProjects(); } catch (error) { showMessage(error.message, true); }
    }
  }

  async function run(operation) {
    setBusy(true);
    showMessage('');
    try { await operation(); }
    catch (error) { showMessage(error.message || 'Something went wrong.', true); }
    finally { setBusy(false); }
  }

  accountButton.addEventListener('click', async () => {
    modal.hidden = false;
    if (!isSupabaseConfigured) {
      showMessage('Cloud sign-in is not configured. Add your Supabase project URL and anon key to enable accounts.');
      return;
    }
    try { await showSession(await auth.getSession()); }
    catch (error) { showMessage(error.message, true); }
  });
  $('.ss-account-close').addEventListener('click', closeModal);
  modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !modal.hidden) closeModal(); });

  $('.ss-signin').addEventListener('click', () => run(async () => {
    await auth.signIn($('.ss-email').value, $('.ss-password').value);
    await showSession(await auth.getSession());
    showMessage('Signed in successfully.');
  }));
  $('.ss-signup').addEventListener('click', () => run(async () => {
    await auth.signUp($('.ss-email').value, $('.ss-password').value);
    showMessage('Account request submitted. Check your email to verify your address.');
  }));
  $('.ss-google').addEventListener('click', () => run(() => auth.signInWithGoogle()));
  $('.ss-reset').addEventListener('click', () => run(async () => {
    await auth.resetPassword($('.ss-email').value);
    showMessage('If an account exists for that email, a password reset link will arrive shortly.');
  }));
  $('.ss-signout').addEventListener('click', () => run(async () => {
    projects.activeProjectId = null;
    await auth.signOut();
    await showSession(null);
    showMessage('Signed out.');
  }));
  $('.ss-cloud-save').addEventListener('click', () => run(async () => {
    const saved = await projects.saveProject(app.song);
    showMessage(`Saved "${saved.title}" to your cloud projects.`);
    await refreshProjects();
  }));

  if (!isSupabaseConfigured) {
    showMessage('Cloud sign-in is not configured yet.');
    return;
  }
  try {
    await showSession(await auth.getSession());
    auth.onAuthStateChange(session => {
      showSession(session).catch(error => showMessage(error.message, true));
    });
  } catch (error) { showMessage(error.message, true); }
}
