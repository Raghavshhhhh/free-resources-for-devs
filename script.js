(function(){
  'use strict';

  let resources = [];
  let activeCategory = 'all';
  let searchQuery = '';

  const grid = document.getElementById('resourcesGrid');
  const searchInput = document.getElementById('searchInput');
  const tabs = document.querySelectorAll('.tab');
  const emptyState = document.getElementById('emptyState');
  const resultsCount = document.getElementById('resultsCount');
  const totalCount = document.getElementById('totalCount');

  // Category icons (emoji fallback for JS)
  const categoryIcons = {
    'Free Domains': '🌐',
    'Free Hosting': '🚀',
    'Cloud Free Tiers': '☁️',
    'AI/ML Free Tools': '🤖',
    'APIs': '🔌',
    'CI/CD': '🔄',
    'Testing Tools': '🧪',
    'Design Resources': '🎨',
    'Databases': '🗄️',
    'Monitoring': '📊'
  };

  // Load resources
  function loadResources(){
    fetch('resources.json')
      .then(r => { if(!r.ok) throw new Error('HTTP '+r.status); return r.json() })
      .then(data => {
        resources = data;
        totalCount.textContent = resources.length;
        render();
      })
      .catch(err => {
        grid.innerHTML = '<div class="empty-state show"><h3>Failed to load resources</h3><p>Could not fetch resources.json. Make sure the file exists.</p></div>';
        console.error('Resources load error:', err);
      });
  }

  // Render cards
  function render(){
    const filtered = filterResources();
    if(filtered.length === 0){
      grid.innerHTML = '';
      emptyState.classList.add('show');
      resultsCount.textContent = '0 resources';
      return;
    }
    emptyState.classList.remove('show');

    let html = '';
    filtered.forEach(r => {
      const icon = categoryIcons[r.category] || '📦';
      const tagsHtml = (r.tags || []).slice(0,3).map(t => `<span class="card-tag">${t}</span>`).join('');
      html += `
        <div class="card" data-category="${r.category}">
          <span class="card-badge">Free</span>
          <span class="card-category">${icon} ${r.category}</span>
          <h3>${r.name}</h3>
          <p>${r.description}</p>
          ${r.free_tier_detail ? `<div class="card-free-detail">💡 ${r.free_tier_detail}</div>` : ''}
          <div class="card-footer">
            <a href="${r.url}" class="card-link" target="_blank" rel="noopener">
              Visit Site
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 7H11M11 7L8 4M11 7L8 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </a>
            <div class="card-tags">${tagsHtml}</div>
          </div>
        </div>
      `;
    });
    grid.innerHTML = html;
    resultsCount.textContent = `${filtered.length} resource${filtered.length !== 1 ? 's' : ''}`;
  }

  // Filter resources
  function filterResources(){
    let filtered = resources;
    if(activeCategory !== 'all'){
      filtered = filtered.filter(r => r.category === activeCategory);
    }
    if(searchQuery.trim()){
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(r =>
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        (r.tags || []).some(t => t.toLowerCase().includes(q)) ||
        (r.free_tier_detail || '').toLowerCase().includes(q)
      );
    }
    return filtered;
  }

  // Tab click handler
  tabs.forEach(tab => {
    tab.addEventListener('click', function(){
      tabs.forEach(t => t.classList.remove('active'));
      this.classList.add('active');
      activeCategory = this.dataset.category;
      render();
      // Scroll to grid on mobile
      if(window.innerWidth < 768){
        document.querySelector('.resources-section').scrollIntoView({behavior:'smooth',block:'start'});
      }
    });
  });

  // Search handler
  searchInput.addEventListener('input', function(){
    searchQuery = this.value;
    render();
  });

  // Keyboard shortcut: Ctrl+K / Cmd+K to focus search
  document.addEventListener('keydown', e => {
    if((e.ctrlKey || e.metaKey) && e.key === 'k'){
      e.preventDefault();
      searchInput.focus();
    }
  });

  // Load on DOM ready
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', loadResources);
  } else {
    loadResources();
  }
})();
