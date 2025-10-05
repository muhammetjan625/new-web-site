const metaUrl = document.querySelector('meta[name="supabase-url"]').content;
const metaKey = document.querySelector('meta[name="supabase-anon-key"]').content;

import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm').then(({createClient}) => {
  // const supabase = createClient(metaUrl, metaKey); // Fazladan tanım kaldırıldı
  const supabase = createClient(metaUrl, metaKey);
  const loginForm = document.getElementById('loginForm');
  const emailEl = document.getElementById('email');
  const passEl = document.getElementById('password');
  const signOutBtn = document.getElementById('signOutBtn');
  const adminArea = document.getElementById('adminArea');
  const projectList = document.getElementById('projectList');
  const btnNew = document.getElementById('btnNew');
  const projectForm = document.getElementById('projectForm');
  const saveBtn = document.getElementById('saveBtn');
  const cancelBtn = document.getElementById('cancelBtn');

  let editingId = null;


  async function refreshProjects(){
    const { data, error } = await supabase.from('projects').select('*').order('inserted_at', {ascending:false});
    if(error) return console.error(error);
    projectList.innerHTML = '';
    data.forEach(p => {
      const el = document.createElement('div'); el.className = 'card item';
      el.innerHTML = `<h4>${escapeHtml(p.title)}</h4>
        <p class="muted small">${escapeHtml(p.tech||'')}</p>
        <div class="row actions"><button data-id="${p.id}" class="btn edit">Düzenle</button><button data-id="${p.id}" class="btn ghost del">Sil</button></div>`;
      projectList.appendChild(el);
    });
  }

  function escapeHtml(s){ return String(s||'').replace(/[&<>'"`]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":"&#39;",'"':'&quot;',"`":"&#96;"})[c]); }

  // auth state
  supabase.auth.getSession().then(({ data }) => {
    const session = data.session;
    if(session) onSignedIn();
  });

  supabase.auth.onAuthStateChange((event, session) => {
    if(session) onSignedIn(); else onSignedOut();
  });

  async function onSignedIn(){
    document.getElementById('loginForm').style.display = 'none';
    signOutBtn.style.display = '';
    adminArea.classList.remove('hidden');
    await refreshProjects();
  }
  function onSignedOut(){
    document.getElementById('loginForm').style.display = '';
    signOutBtn.style.display = 'none';
    adminArea.classList.add('hidden');
  }

  // sign in
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = emailEl.value; const password = passEl.value;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if(error){ alert('Giriş hatası: '+error.message); return; }
    // onSignedIn will be triggered by auth state change
  });

  signOutBtn.addEventListener('click', async () => { await supabase.auth.signOut(); });

  // CRUD handlers
  btnNew.addEventListener('click', () => { editingId = null; projectForm.classList.remove('hidden'); document.getElementById('formTitle').innerText='Yeni Proje'; });
  cancelBtn.addEventListener('click', () => { projectForm.classList.add('hidden'); });

  projectList.addEventListener('click', async (e) => {
    const edit = e.target.closest('.edit');
    const del = e.target.closest('.del');
    if(edit){
      const id = edit.dataset.id;
      const { data } = await supabase.from('projects').select('*').eq('id', id).single();
      if(data){ editingId = id; projectForm.classList.remove('hidden'); document.getElementById('formTitle').innerText='Düzenle Proje'; document.getElementById('p_title').value=data.title||''; document.getElementById('p_tech').value=data.tech||''; document.getElementById('p_desc').value=data.description||''; document.getElementById('p_thumb').value=data.thumb||''; document.getElementById('p_images').value = (Array.isArray(data.images)?data.images.join(','):(data.images||'').toString()); document.getElementById('p_demo').value=data.demo_url||''; document.getElementById('p_repo').value=data.repo_url||''; }
    }
    if(del){ if(confirm('Silinsin mi?')){ const id = del.dataset.id; const { error } = await supabase.from('projects').delete().eq('id', id); if(error) return alert('Silme hatası: '+error.message); await refreshProjects(); }}
  });

  saveBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    const payload = {
      title: document.getElementById('p_title').value,
      tech: document.getElementById('p_tech').value,
      description: document.getElementById('p_desc').value,
      thumb: document.getElementById('p_thumb').value,
      images: document.getElementById('p_images').value.split(',').map(s=>s.trim()).filter(Boolean),
      demo_url: document.getElementById('p_demo').value,
      repo_url: document.getElementById('p_repo').value
    };
    if(editingId){
      const { error } = await supabase.from('projects').update(payload).eq('id', editingId);
      if(error) return alert('Güncelleme hatası: '+error.message);
    } else {
      const { error } = await supabase.from('projects').insert(payload);
      if(error) return alert('Ekleme hatası: '+error.message);
    }
    projectForm.classList.add('hidden');
    await refreshProjects();
  });

}).catch(err=>{ console.error('Supabase load failed', err); alert('Supabase client yüklenemedi.'); });
