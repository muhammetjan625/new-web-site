// Menu toggle and navigation behavior for the portfolio site
document.addEventListener('DOMContentLoaded', () => {
    const menuBtn = document.getElementById('menuBtn');
    const navMenu = document.getElementById('navMenu');
    const yearEl = document.getElementById('year');
    const palette = document.getElementById('palette');

    // Available theme keys (must match CSS theme classes)
    const THEMES = ['red','blue','green','orange'];

    // Set current year in footer
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // Toggle menu open/close with aria attributes for accessibility
    function setMenuOpen(open){
        navMenu.dataset.open = open ? 'true' : 'false';
        if(menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if(open) navMenu.classList.add('open'); else navMenu.classList.remove('open');
    }

    // Click handler for menu button
    if(menuBtn){
        menuBtn.addEventListener('click', (e) => {
            const isOpen = navMenu.dataset.open === 'true';
            setMenuOpen(!isOpen);
        });
    }

        // THEME / PALETTE HANDLING
        function applyTheme(theme){
            // remove previous theme classes from <html>
            const root = document.documentElement;
            THEMES.forEach(t => root.classList.remove('theme-' + t));
            if(!theme) return;
            if(THEMES.includes(theme)){
                root.classList.add('theme-' + theme);
                try{ localStorage.setItem('site-theme', theme); } catch(e){}
            }
        }

        // init theme from localStorage
        try{
            const saved = localStorage.getItem('site-theme');
            if(saved && THEMES.includes(saved)) applyTheme(saved);
        } catch(e){}
            // visual helper: mark selected palette button
            function markSelectedButton(theme){
                if(!palette) return;
                palette.querySelectorAll('.pal-btn').forEach(b => {
                    if(b.dataset.color === theme) b.classList.add('selected'); else b.classList.remove('selected');
                });
            }

            // init selected button after applying saved theme
            try{
                const saved = localStorage.getItem('site-theme');
                if(saved && THEMES.includes(saved)) markSelectedButton(saved);
            } catch(e){}

            // palette click handling
            if(palette){
                palette.addEventListener('click', (e) => {
                    const btn = e.target.closest('.pal-btn');
                    if(!btn) return;
                    const color = btn.dataset.color;
                    applyTheme(color);
                    markSelectedButton(color);
                });
            }

                // MODAL - project details
                const modal = document.getElementById('modal');
                const modalTitle = document.getElementById('modal-title');
                const modalTech = document.getElementById('modal-tech');
                const modalDesc = document.getElementById('modal-desc');
                const modalImage = document.getElementById('modal-image');
                const modalDemo = document.getElementById('modal-demo');
                const modalRepo = document.getElementById('modal-repo');

                // Projects data (edit or extend). Each project may include multiple images.
                const projects = [
                    {
                        id: 'proj-1',
                        title: 'Awesome Portfolio',
                        tech: 'HTML, CSS, JavaScript',
                        desc: 'A modern portfolio template showcasing projects with a dark theme and accent colors.',
                        thumb: 'https://via.placeholder.com/600x360?text=Portfolio',
                        images: [
                            'https://via.placeholder.com/900x500?text=Portfolio+1',
                            'https://via.placeholder.com/900x500?text=Portfolio+2'
                        ],
                        demo: '#',
                        repo: '#'
                    },
                    {
                        id: 'proj-2',
                        title: 'Task Manager App',
                        tech: 'React, Node.js',
                        desc: 'A simple task manager with authentication and persistence.',
                        thumb: 'https://via.placeholder.com/600x360?text=Tasks',
                        images: [
                            'https://via.placeholder.com/900x500?text=Tasks+1',
                            'https://via.placeholder.com/900x500?text=Tasks+2',
                            'https://via.placeholder.com/900x500?text=Tasks+3'
                        ],
                        demo: '#',
                        repo: '#'
                    },
                    {
                        id: 'proj-3',
                        title: 'E-commerce UI',
                        tech: 'Vue, Tailwind',
                        desc: 'A clean product listing and checkout UI with animations.',
                        thumb: 'https://via.placeholder.com/600x360?text=Shop',
                        images: [
                            'https://via.placeholder.com/900x500?text=Shop+1'
                        ],
                        demo: '#',
                        repo: '#'
                    }
                ];

                // State for currently opened project in modal
                let currentProject = null;
                let currentImageIndex = 0;

                // Render projects list into the grid from an array (works with Supabase or local data)
                function renderProjectsFromArray(projectArray){
                    const grid = document.getElementById('projectGrid');
                    if(!grid) return;
                    grid.innerHTML = '';
                    projectArray.forEach(p => {
                        const card = document.createElement('article');
                        card.className = 'project-card';
                        card.dataset.id = p.id || (p.title || '').replace(/\s+/g,'-').toLowerCase();
                        card.dataset.title = p.title || '';
                        card.dataset.tech = p.tech || '';
                        card.dataset.desc = p.desc || p.description || '';
                        card.dataset.images = JSON.stringify(p.images || p.images_list || []);
                        card.dataset.demo = p.demo || p.demo_url || '';
                        card.dataset.repo = p.repo || p.repo_url || '';

                        const thumb = p.thumb || p.thumb_url || 'https://via.placeholder.com/600x360?text=Project';

                        card.innerHTML = `\n                            <div class="thumb" style="background-image:url('${thumb}')" aria-hidden></div>\n                            <div class="card-body">\n                                <h3>${escapeHtml(p.title || '')}</h3>\n                                <p class="muted">${escapeHtml(p.tech || '')}</p>\n                                <p class="muted small">${escapeHtml(p.desc || p.description || '')}</p>\n                                <div class="card-actions">\n                                    <button class="btn ghost" data-action="open-detail" title="Detayları görüntüle">View More</button>\n                                </div>\n                            </div>\n                        `;
                        grid.appendChild(card);
                    });
                }

                // ESCAPE helper to avoid injecting HTML from external sources
                function escapeHtml(str){
                    return String(str || '').replace(/[&<>"'`]/g, (s) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;","`":"&#96;"})[s]);
                }

                // Supabase client fetch: try to get projects from Supabase; fall back to local `projects` array
                const SUPABASE_URL = 'https://zdadnszpdnirkebtiwoq.supabase.co'; // your Supabase project URL
                const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkYWRuc3pwZG5pcmtlYnRpd29xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk1ODIxMzQsImV4cCI6MjA3NTE1ODEzNH0.-zTpVgRHLHxMDCFA6x1sSQGLvtkvG6SgZSnHSAYIZE8';

                async function fetchProjectsFromSupabase(){
                    if(!SUPABASE_URL || SUPABASE_URL.includes('<YOUR_')) return null;
                    try{
                        const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm');
                        const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
                        const { data, error } = await supabase
                            .from('projects')
                            .select('*')
                            .order('inserted_at', { ascending: false });
                        if(error) throw error;
                        // normalize rows to expected shape
                        return (data || []).map(r => ({
                            id: r.id,
                            title: r.title,
                            tech: r.tech,
                            desc: r.description || r.desc,
                            thumb: r.thumb,
                            images: Array.isArray(r.images) ? r.images : (r.images || []),
                            demo: r.demo_url || r.demo,
                            repo: r.repo_url || r.repo
                        }));
                    }catch(err){
                        console.warn('Supabase fetch failed, falling back to local projects:', err);
                        return null;
                    }
                }

                // initial render: attempt Supabase, otherwise use local `projects` array
                (async function initProjects(){
                    let data = await fetchProjectsFromSupabase();
                    if(!data || !data.length) data = projects;
                    renderProjectsFromArray(data);
                })();

                // Populate modal and show it (loads images, demo/repo links)
                function openModalFromCard(card){
                    if(!modal) return;
                    const id = card.dataset.id;
                    const title = card.dataset.title || card.querySelector('h3')?.innerText || 'Project';
                    const tech = card.dataset.tech || '';
                    const desc = card.dataset.desc || card.querySelector('.muted')?.innerText || '';
                    const images = JSON.parse(card.dataset.images || '[]');
                    const demo = card.dataset.demo || '';
                    const repo = card.dataset.repo || '';

                    currentProject = { id, images };
                    currentImageIndex = 0;

                    if(modalTitle) modalTitle.textContent = title;
                    if(modalTech) modalTech.textContent = tech;
                    if(modalDesc) modalDesc.textContent = desc;
                    if(modalImage) modalImage.style.backgroundImage = `url('${images[0] || 'https://via.placeholder.com/900x500?text=Project'}')`;

                    if(modalDemo){
                        if(demo) { modalDemo.href = demo; modalDemo.style.display = ''; } else { modalDemo.style.display = 'none'; }
                    }
                    if(modalRepo){
                        if(repo) { modalRepo.href = repo; modalRepo.style.display = ''; } else { modalRepo.style.display = 'none'; }
                    }

                    modal.setAttribute('aria-hidden', 'false');
                    modal.classList.add('open');
                    document.body.style.overflow = 'hidden';
                }

                function closeModal(){
                    if(!modal) return;
                    modal.setAttribute('aria-hidden','true');
                    modal.classList.remove('open');
                    document.body.style.overflow = '';
                    currentProject = null;
                    currentImageIndex = 0;
                }

                // Carousel navigation
                function carouselStep(dir){
                    if(!currentProject) return;
                    const imgs = currentProject.images || [];
                    if(!imgs.length) return;
                    currentImageIndex = (currentImageIndex + dir + imgs.length) % imgs.length;
                    if(modalImage) modalImage.style.backgroundImage = `url('${imgs[currentImageIndex]}')`;
                }

                // Touch / swipe support for modal carousel (simple threshold)
                (function attachSwipe(){
                    let startX = 0; let startY = 0; let isTouch = false;
                    const threshold = 40; // px
                    const el = document.querySelector('.modal-content');
                    if(!el) return;
                    el.addEventListener('touchstart', (ev) => {
                        isTouch = true;
                        const t = ev.touches[0]; startX = t.clientX; startY = t.clientY;
                    }, {passive:true});
                    el.addEventListener('touchend', (ev) => {
                        if(!isTouch) return; isTouch = false;
                        const t = (ev.changedTouches && ev.changedTouches[0]) || {};
                        const dx = t.clientX - startX; const dy = t.clientY - startY;
                        if(Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > threshold){
                            if(dx < 0) carouselStep(1); else carouselStep(-1);
                        }
                    }, {passive:true});
                })();

                // Wire carousel prev/next buttons
                document.body.addEventListener('click', (e) => {
                    const prev = e.target.closest('[data-action="prev"]');
                    const next = e.target.closest('[data-action="next"]');
                    if(prev) { carouselStep(-1); }
                    if(next) { carouselStep(1); }
                });

                // delegated click for view-more buttons
                document.body.addEventListener('click', (e) => {
                    const btn = e.target.closest('[data-action="open-detail"]');
                    if(btn){
                        const card = btn.closest('.project-card');
                        if(card) openModalFromCard(card);
                    }
                    // modal close actions
                    if(e.target.closest('[data-action="close-modal"]') || e.target.classList.contains('modal-backdrop')){
                        closeModal();
                    }
                });

                // close modal on Escape
                document.addEventListener('keydown', (e) => {
                    if(e.key === 'Escape') closeModal();
                    // left/right arrows for carousel when modal open
                    if(modal && modal.classList.contains('open')){
                        if(e.key === 'ArrowLeft') carouselStep(-1);
                        if(e.key === 'ArrowRight') carouselStep(1);
                    }
                });

                // Reveal sections when they scroll into view
                const observer = new IntersectionObserver((entries) =>{
                    entries.forEach(entry => {
                        if(entry.isIntersecting) entry.target.classList.add('in-view');
                    });
                }, {threshold:0.12});
                document.querySelectorAll('.section').forEach(s => observer.observe(s));

                // Skill bars: animate fills when skills section becomes visible
                const skillsSection = document.getElementById('skills');
                if(skillsSection){
                    const skillObserver = new IntersectionObserver((entries, obs) => {
                        entries.forEach(entry => {
                            if(entry.isIntersecting){
                                // find each skill and animate
                                entry.target.querySelectorAll('.skill').forEach(skill => {
                                    const fill = skill.querySelector('.skill-fill');
                                    const pct = skill.dataset.level ? parseInt(skill.dataset.level,10) : (fill ? parseInt(fill.dataset.target||0,10) : 0);
                                    // set width with small timeout for nicer transition
                                    requestAnimationFrame(() => {
                                        if(fill) fill.style.width = pct + '%';
                                        // update percent text smoothly
                                        const pctEl = skill.querySelector('.skill-percent');
                                        if(pctEl){
                                            let start = 0; const duration = 900; const step = 16;
                                            const inc = Math.max(1, Math.round((pct / (duration/step))));
                                            const timer = setInterval(() => {
                                                start = Math.min(pct, start + inc);
                                                pctEl.textContent = start + '%';
                                                if(start >= pct) clearInterval(timer);
                                            }, step);
                                        }
                                        skill.classList.add('in-view');
                                    });
                                });
                                // unobserve after first reveal
                                obs.unobserve(entry.target);
                            }
                        });
                    }, {threshold:0.18});
                    skillObserver.observe(skillsSection);
                }

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if(!navMenu.contains(e.target) && !menuBtn.contains(e.target)){
            setMenuOpen(false);
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if(e.key === 'Escape') setMenuOpen(false);
    });

    // Smooth scrolling for internal links - improves UX
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e){
            const href = this.getAttribute('href');
            if(href.length > 1 && href.startsWith('#')){
                e.preventDefault();
                const target = document.querySelector(href);
                if(target){
                    const navOffset = document.querySelector('.nav-spacer').offsetHeight || 64;
                    const top = target.getBoundingClientRect().top + window.pageYOffset - navOffset + 8;
                    window.scrollTo({top, behavior:'smooth'});
                }
                // close menu on mobile after clicking
                setMenuOpen(false);
            }
        });
    });
});
