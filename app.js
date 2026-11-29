(() => {
  'use strict';
  const root = document.querySelector('#main'), dialog = document.querySelector('#work-dialog'), content = document.querySelector('#dialog-content');
  const data = window.PORTFOLIO;
  if (!data?.projects?.length) {root.innerHTML='<p class="loading">作品正在加载。</p>';return;}
  const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num = n => Number(n || 0).toLocaleString('zh-CN');
  const all=data.works, lookup=id=>all.find(w=>w.id===id), project=id=>data.projects.find(p=>p.id===id);
  const isPlayable=w=>w.type==='video'||w.type==='images';
  const aliases={hailuo:'ai-templates',bibi:'xingye-app',xingye:'xingye-app','hailuo-matrix':'hailuo-app'};
  const metricLabel=w=>({uses:'模板使用次数',views:'历史播放量',views_browses:'历史播放／浏览量',downloads:'平台下载次数'}[w.metric]);
  const metricValue=w=>(w.approximate?'约 ':'')+num(w.value);
  let archiveFilter='all',query='',galleryIndex=0,skillVideoIndex=0,selectedWork=null,lastTrigger=null;
  function workCard(w) {
    const skill=w.project==='skill';
    const kind=skill?'Skill 演示':{video:'视频作品',images:'图文作品',missing:'作品数据'}[w.type];
    const visual=w.cover&&isPlayable(w)
      ? '<div class="card-visual"><img src="'+esc(w.cover)+'" alt="'+esc(w.title)+'" loading="lazy" decoding="async"><span class="card-badge">'+kind+(w.type==='images'?' · '+w.images.length+' 张':'')+'</span><span class="card-count">'+metricValue(w)+' '+metricLabel(w)+'</span>'+(w.type==='video'?'<span class="play-circle card-play" aria-hidden="true"></span>':'')+'</div>'
      : '<div class="card-visual missing-visual"><span class="record-value">'+metricValue(w)+'</span><p>'+metricLabel(w)+'</p><small>作品数据</small></div>';
    return '<article class="work-card '+(skill?'skill-card':'')+'"><button class="work-button" data-work="'+esc(w.id)+'" aria-label="查看作品：'+esc(w.title)+'">'+visual+'<div class="card-meta"><span>'+esc(skill?w.category:project(w.project).name)+'</span><span>'+esc(skill?w.videos.length+' 段演示':kind)+'</span></div><h3>'+esc(w.title)+'</h3>'+(skill?'<p class="skill-card-summary">'+esc(w.summary)+'</p>':'')+'</button></article>';
  }
  function filters(active,scope) {
    return '<div class="filters" aria-label="按方向筛选"><button class="filter" data-'+scope+'="all" aria-pressed="'+(active==='all')+'">全部作品</button>'+data.projects.map(p=>'<button class="filter" data-'+scope+'="'+p.id+'" aria-pressed="'+(active===p.id)+'">'+esc(p.name)+'</button>').join('')+'</div>';
  }
  function projectRows() {
    return '<div class="project-list">'+data.projects.map(p=>'<a class="project-row" href="#project/'+p.id+'"><div><div class="project-mark">'+p.en+'</div><h3>'+esc(p.name)+'</h3></div><p>'+esc(p.summary)+'</p><div class="project-result"><strong>'+p.result+(p.unit?'<span class="result-unit"> '+p.unit+'</span>':'')+'</strong><span>'+esc(p.resultLabel)+'</span></div></a>').join('')+'</div>';
  }
  function poster(id,cls,label) {
    const w=lookup(id);return w?.cover?'<button class="hero-poster '+cls+'" data-work="'+id+'" aria-label="播放 '+esc(w.title)+'"><img src="'+esc(w.cover)+'" alt="'+esc(w.title)+'" fetchpriority="high"><span class="poster-caption"><b>'+label+'</b><span class="play-circle" aria-hidden="true"></span></span></button>':'';
  }
  function skillEmpty() {
    return '<div class="skill-empty"><div><p class="eyebrow">SKILL / COMING SOON</p><h3>把创作经验，整理成下一件作品。</h3><p>代表 Skill 与演示内容即将更新。</p></div><a class="button button-outline" href="#project/skill">查看 Skill 方向</a></div>';
  }
  function home() {
    root.innerHTML='<section class="hero"><div class="wrap hero-inner"><div class="hero-copy"><p class="eyebrow">HU YONGKE / CREATIVE PORTFOLIO</p><h1>胡咏轲<span class="accent">.</span></h1><h2>把想象，<br>做成有人看的内容。</h2><p class="hero-desc">从 AI 创意到短视频，从一个灵感到一次传播。这里是我关于内容的实践。</p><div class="hero-actions"><a class="button button-acid" href="#archive">探索作品</a><a class="text-link" href="#projects">四个创作方向</a></div></div><div class="hero-art hero-art-four">'+poster('hailuo-01','poster-a','AI 模板 · KBO')+poster('xingye-05','poster-b','星野 APP · 星野妹的四大狠人行为')+poster('hailuo-matrix-04','poster-c','海螺 APP · 船上一声巨响')+poster('skill-vibe-knowledge-film','poster-d','SKILL · Vibe 知识短片')+'</div></div><div class="wrap hero-bottom"><div class="hero-tags">'+data.projects.map(p=>'<span>'+esc(p.name)+'</span>').join('')+'</div><span class="mono">SELECTED WORKS · 2024—2026</span><span>'+all.length+' 件作品</span></div></section>'+
    '<div class="wrap"><section class="metrics" aria-label="四个方向">'+data.projects.map(p=>'<a class="metric '+(p.status==='coming-soon'?'metric-pending':'')+'" href="#project/'+p.id+'"><p class="metric-top">'+esc(p.name)+'</p><strong>'+p.result+(p.unit?'<em> '+p.unit+'</em>':'')+'</strong><span>'+esc(p.resultLabel)+'</span>'+(p.secondaryResult?'<span class="metric-secondary">'+esc(p.secondaryResult)+'</span>':'')+'</a>').join('')+'</section></div>'+
    '<section class="wrap section" id="selected"><div class="section-heading"><div><p class="eyebrow">SELECTED WORKS</p><h2>让作品说话<span style="color:#859652">.</span></h2><p>关于好奇心、情绪和表达的一些尝试。</p></div><a class="text-link" href="#archive">查看完整作品库</a></div>'+filters('all','featured')+'<div class="work-grid featured-grid" id="featured-grid"></div></section>'+
    '<section class="project-section"><div class="wrap section"><div class="section-heading"><div><p class="eyebrow">FOUR CREATIVE DIRECTIONS</p><h2>创意与内容，四个方向。</h2></div><p>从可复用的创意，<br>到与用户产生共鸣的内容。</p></div>'+projectRows()+'</div></section>'+
    '<section class="wrap section about-teaser"><div><p class="eyebrow">BEHIND THE WORK</p><h2>保持好奇，<br>也关注真实的反馈。</h2></div><div><p>我的工作涵盖 AI 模板、Skill 制作与产品内容运营。用具体的场景表达创意，通过使用量、播放和互动观察内容与人的关系。</p><div class="skill-tags"><span>热点选题</span><span>提示词与流程</span><span>剪映视频制作</span><span>多平台运营</span></div><a class="text-link" style="display:inline-block;margin-top:28px" href="#about">关于我的内容实践</a></div></section>';
    renderFeatured('all');
  }
  function renderFeatured(id) {
    const picks=['hailuo-01','skill-co-op-game-intro-generator','bibi-01','xingye-08','skill-minimalist-product-ad-generator','hailuo-matrix-01'];
    const list=id==='all'?picks.map(lookup).filter(Boolean):all.filter(w=>w.project===id&&isPlayable(w)).slice(0,6);
    document.querySelector('#featured-grid').innerHTML=list.length?list.map(workCard).join(''):skillEmpty();
    document.querySelectorAll('[data-featured]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.featured===id));
  }
  function projects() {
    root.innerHTML='<section class="wrap page-head"><p class="eyebrow">FOUR CREATIVE DIRECTIONS</p><h1 class="page-title">从创意到内容，<br>四个方向的实践。</h1><p class="lead">AI模板、Skill、星野APP与海螺APP。打开一个方向，了解内容、作品与成果。</p></section><section class="wrap" style="padding-bottom:100px">'+projectRows()+'</section>';
  }
  function archive(id) {
    archiveFilter=project(id)?id:'all';query='';
    root.innerHTML='<section class="wrap page-head"><p class="eyebrow">THE WORK ARCHIVE</p><h1 class="page-title">内容的不同切面。</h1><p class="lead">'+all.length+' 件作品，关于创意、表达与传播。</p></section><section class="wrap archive-body"><div class="archive-toolbar">'+filters(archiveFilter,'archive')+'<label class="search"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><path d="m12 12 6 6"/></svg><input id="work-search" type="search" placeholder="搜索作品名称" aria-label="搜索作品名称"></label></div><div class="archive-controls"><span id="results-count" role="status" aria-live="polite"></span></div><div id="archive-grid" class="work-grid"></div></section>';
    renderArchive();
  }
  function renderArchive() {
    const results=all.filter(w=>(archiveFilter==='all'||w.project===archiveFilter)&&(!query||(w.title+' '+project(w.project).name).toLowerCase().includes(query)));
    const pending=archiveFilter==='skill'&&!all.some(w=>w.project==='skill');
    document.querySelector('#results-count').textContent=pending?'Skill · 内容待更新':results.length+' 件作品';
    document.querySelector('#archive-grid').innerHTML=results.length?results.map(workCard).join(''):pending?skillEmpty():'<p class="empty-results">没有找到相关作品，试试其他关键词或筛选条件。</p>';
    document.querySelectorAll('[data-archive]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.archive===archiveFilter));
  }
  function skillPage() {
    const p=project('skill'),works=all.filter(w=>w.project==='skill');
    root.innerHTML='<section class="case-hero skill-hero"><div class="wrap"><a class="back-link" href="#projects">返回四个方向</a><div class="case-intro"><div><p class="eyebrow">'+esc(p.en)+'</p><h1>Skill</h1><p>'+esc(p.headline)+'</p><p>'+esc(p.summary)+'</p><div class="skill-hero-links"><a class="button button-acid" href="#archive/skill">浏览 8 个 Skill</a><span>创意 · 提示词 · 流程 · 测试</span></div></div>'+caseHero(lookup(p.hero))+'</div></div></section>'+
    '<div class="wrap"><div class="case-stats">'+p.stats.map(([n,l])=>'<div><strong>'+esc(n)+'</strong><span>'+esc(l)+'</span></div>').join('')+'</div><section class="case-body skill-process"><h2>'+esc(p.storyHeading)+'</h2><div class="case-narrative">'+p.stories.map(([h,b])=>'<article><h3>'+esc(h)+'</h3><p>'+esc(b)+'</p></article>').join('')+'</div></section></div>'+
    '<section class="wrap skill-showcase"><div class="section-heading"><div><p class="eyebrow">SELECTED SKILLS</p><h2>把流程做成Skill</h2><p>影视短剧、电商广告、3D建模与知识科普</p></div><a class="text-link" href="#archive/skill">查看完整 Skill 作品库</a></div><div class="work-grid skill-grid">'+works.map(workCard).join('')+'</div></section>';
  }
  function caseHero(w) {
    if (!w) return '';
    if (w.type === 'images') return '<button class="case-cover case-cover-gallery" data-work="'+w.id+'" aria-label="查看代表作品 '+esc(w.title)+'"><img src="'+esc(w.cover)+'" alt="'+esc(w.title)+'"><span class="case-gallery-caption"><b>'+esc(w.title)+'</b><span>图文作品 · '+w.images.length+' 张</span></span></button>';
    return '<button class="case-cover" data-work="'+w.id+'" aria-label="播放代表作品 '+esc(w.title)+'"><img src="'+esc(w.cover)+'" alt="'+esc(w.title)+'"><span class="card-count">'+esc(w.title)+'</span><span class="play-circle card-play" aria-hidden="true"></span></button>';
  }
  function casePage(id) {
    const p=project(id);if(!p){projects();return;}if(id==='skill'){skillPage();return;}
    const w=lookup(p.hero),works=all.filter(w=>w.project===id),available=works.filter(isPlayable);
    root.innerHTML='<section class="case-hero"><div class="wrap"><a class="back-link" href="#projects">返回四个方向</a><div class="case-intro"><div><p class="eyebrow">'+p.en+'</p><h1>'+esc(p.name)+'</h1><p>'+esc(p.headline)+'</p><p>'+esc(p.summary)+'</p></div>'+caseHero(w)+'</div></div></section><div class="wrap"><div class="case-stats '+(p.stats.length===2?'case-stats-two':'')+'">'+p.stats.map(([n,l])=>'<div><strong>'+esc(n)+'</strong><span>'+esc(l)+'</span></div>').join('')+'</div><section class="case-body"><h2>'+esc(p.storyHeading||'工作与表达')+'</h2><div><div class="case-narrative">'+p.stories.map(([h,b])=>'<article><h3>'+esc(h)+'</h3><p>'+esc(b)+'</p></article>').join('')+'</div></div></section><section class="case-work-section"><div class="section-heading"><div><p class="eyebrow">WORKS IN THIS DIRECTION</p><h2>代表作品</h2></div><a class="text-link" href="#archive/'+id+'">查看全部 '+works.length+' 件作品</a></div><div class="work-grid">'+available.map(workCard).join('')+'</div></section></div>';
  }
  function about() {
    root.innerHTML='<section class="about-banner"><div><p class="eyebrow">ABOUT HU YONGKE</p><h1>你好，我是胡咏轲。</h1><p>关注 AI 与内容表达，<br>也关心一个好点子如何走到人们面前。</p></div><div class="about-type" aria-hidden="true">MAKE<br>IT <em>real.</em></div></section><section class="wrap section"><div class="section-heading"><div><p class="eyebrow">MY CONTENT PRACTICE</p><h2>用内容，连接想象与体验。</h2></div></div><div class="about-grid"><article><h3>从创意到模板</h3><p>追踪海内外视频热点与 AI 创作潮流，结合模型能力，将灵感转化为可复用的创意模板。</p></article><article><h3>从经验到 Skill</h3><p>围绕创作需求组织提示词、执行流程与输出规范，探索 AI 内容生产的更多可能。</p></article><article><h3>从内容到传播</h3><p>围绕星野APP与海螺APP开展内容策划、剪辑和矩阵运营，关注播放、互动和用户反馈。</p></article></div><div class="about-evidence"><h3>四个方向，一份持续更新的作品集。</h3><p>AI模板、Skill、星野APP与海螺APP。目前收录 '+all.length+' 件作品，包含 8 个 Skill 与 13 段创作流程演示。</p><a class="button" href="#archive">进入作品库</a></div></section>';
  }
  function notes() {
    root.innerHTML='<section class="wrap page-head"><p class="eyebrow">PROJECT METRICS</p><h1 class="page-title">项目数据</h1><p class="lead">使用、播放与互动，记录内容获得的反馈。</p></section><div class="wrap notes-content">'+data.projects.map(p=>'<section class="note-block"><h2>'+esc(p.name)+'</h2>'+(p.stats.length?'<dl class="project-data-list">'+p.stats.map(([v,l])=>'<div><dt>'+esc(l)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>':'')+p.notes.map(n=>'<p>'+esc(n)+'</p>').join('')+'</section>').join('')+'<section class="note-block"><p>项目累计数据与本页精选作品范围不同。所有数值为历史统计，模板使用量与视频播放量分别呈现。</p></section></div>';
  }
  function renderRoute() {
    if(dialog.open)dialog.close();
    const [route,rawId]=location.hash.replace(/^#/,'').split('/'),r=route||'home',id=aliases[rawId]||rawId;
    if(rawId&&id!==rawId)history.replaceState(null,'','#'+r+'/'+id);
    if(r==='projects')projects();else if(r==='project')casePage(id);else if(r==='archive')archive(id);else if(r==='about')about();else if(r==='notes')notes();else home();
    const label=r==='project'?project(id)?.name:r==='archive'?'作品库':r==='projects'?'四个方向':r==='about'?'关于':r==='notes'?'项目数据':null;
    document.title='胡咏轲 · '+(label||'创意与内容作品集');
    document.querySelectorAll('[data-nav]').forEach(a=>a.classList.toggle('active',a.dataset.nav===(r==='project'?'projects':r)));window.scrollTo(0,0);
  }
  function publicUrl(url){try{const u=new URL(url);return u.protocol==='https:'?u.href:null;}catch{return null;}}
  function skillMedia(w,index) {
    const v=w.videos[index];
    return '<div class="skill-video-stage"><video controls playsinline preload="metadata" poster="'+esc(v.poster)+'" aria-label="'+esc(w.title)+'，演示 '+(index+1)+'"><source src="'+esc(v.src)+'" type="video/mp4">浏览器无法播放此视频。</video></div><div class="skill-video-toolbar"><span>'+w.videos.length+' 段作品演示</span><div class="skill-video-switch" role="group" aria-label="切换演示视频">'+w.videos.map((_,i)=>'<button data-skill-video="'+i+'" aria-pressed="'+(i===index)+'">演示 '+(i+1)+'</button>').join('')+'</div></div>';
  }
  function showSkillWork(w,trigger) {
    selectedWork=w;skillVideoIndex=0;lastTrigger=trigger;
    content.innerHTML='<div class="dialog-layout skill-dialog-layout"><div class="skill-dialog-media">'+skillMedia(w,0)+'</div><div class="dialog-info skill-dialog-info"><p class="eyebrow">SKILL · '+esc(w.category)+'</p><h2 id="dialog-title">'+esc(w.title)+'</h2><p class="skill-detail-summary">'+esc(w.summary)+'</p><div class="skill-detail-meta"><span>'+metricValue(w)+' 次平台下载</span></div><div class="skill-facts"><section><h3>适用场景</h3><p>'+w.bestFor.map(esc).join(' · ')+'</p></section><section><h3>输入与流程</h3><p>'+esc(w.howToUse)+'</p></section><section><h3>交付内容</h3><p>'+esc(w.outputs)+'</p></section></div><div class="skill-source-links"><a href="'+esc(w.sourceUrl)+'" target="_blank" rel="noopener noreferrer">MiniMax Design 作品页</a><a class="dialog-project" href="#project/skill">查看全部 Skill</a></div></div></div>';
    document.body.style.overflow='hidden';dialog.showModal();document.querySelector('.dialog-close').focus();
  }
  function changeSkillVideo(index) {
    if(selectedWork?.project!=='skill'||!Number.isInteger(index)||!selectedWork.videos[index])return;
    const panel=content.querySelector('.skill-dialog-media');panel.querySelector('video')?.pause();skillVideoIndex=index;panel.innerHTML=skillMedia(selectedWork,index);panel.querySelector('[data-skill-video="'+index+'"]').focus();
  }
  function metricGrid(items) {
    return '<dl class="work-metric-grid">'+items.map(item=>'<div><dt>'+esc(item.label)+'</dt><dd>'+esc(typeof item.value==='number'?num(item.value):item.value)+(item.unit?'<small>'+esc(item.unit)+'</small>':'')+'</dd></div>').join('')+'</dl>';
  }
  function workPerformance(w) {
    if(!w.performance?.length)return '';
    return '<section class="work-performance" aria-label="作品数据">'+w.performance.map(p=>'<section class="platform-performance"><div class="performance-heading"><h3>'+esc(p.platform)+'</h3><span>历史统计</span></div>'+metricGrid(p.history)+(p.snapshot?.length?'<details class="performance-snapshot"'+(p.history.length===1?' open':'')+'><summary>平台快照</summary>'+metricGrid(p.snapshot)+'</details>':'')+'</section>').join('')+'</section>';
  }
  function showWork(id,trigger) {
    const w=lookup(id);if(!w)return;if(w.project==='skill'){showSkillWork(w,trigger);return;}selectedWork=w;galleryIndex=0;lastTrigger=trigger;
    let media;
    if(w.type==='video'&&w.video)media='<video controls playsinline preload="metadata" poster="'+esc(w.cover)+'" aria-label="'+esc(w.title)+'"><source src="'+esc(w.video)+'" type="video/mp4">浏览器无法播放此视频。</video>';
    else if(w.type==='images'&&w.images.length)media='<img class="gallery-main" src="'+esc(w.images[0])+'" alt="'+esc(w.title)+'，第 1 张"><div class="gallery-controls"><button data-gallery="-1" aria-label="上一张" disabled>‹</button><span id="gallery-page">1 / '+w.images.length+'</span><button data-gallery="1" aria-label="下一张" '+(w.images.length<2?'disabled':'')+'>›</button></div>';
    else media='<div class="data-only"><p>'+metricLabel(w)+'</p><strong>'+metricValue(w)+'</strong></div>';
    const links=(w.posts||[]).filter(p=>publicUrl(p.url));
    content.innerHTML='<div class="dialog-layout'+(w.performance?.length?' performance-dialog':'')+'"><div class="dialog-media">'+media+'</div><div class="dialog-info"><p class="eyebrow">'+esc(project(w.project).name)+' · '+(w.type==='images'?'图文作品':w.type==='video'?'视频作品':'作品数据')+'</p><h2 id="dialog-title">'+esc(w.title)+'</h2><p class="dialog-stat">'+metricValue(w)+'<small>'+metricLabel(w)+'</small></p>'+(w.date?'<dl class="work-facts"><div><dt>发布日期</dt><dd><time datetime="'+esc(w.date)+'">'+esc(w.date)+'</time></dd></div></dl>':'')+workPerformance(w)+(links.length?'<div class="post-links">'+links.map(p=>'<a href="'+esc(publicUrl(p.url))+'" target="_blank" rel="noopener noreferrer">'+esc(p.platform)+'原帖</a>').join('')+'</div>':'')+'<a class="dialog-project" href="#project/'+w.project+'">查看'+esc(project(w.project).name)+'</a></div></div>';
    document.body.style.overflow='hidden';dialog.showModal();document.querySelector('.dialog-close').focus();
  }
  function changeImage(delta){
    if(!selectedWork?.images?.length)return;galleryIndex=Math.max(0,Math.min(selectedWork.images.length-1,galleryIndex+delta));
    const img=content.querySelector('.gallery-main');img.src=selectedWork.images[galleryIndex];img.alt=selectedWork.title+'，第 '+(galleryIndex+1)+' 张';
    content.querySelector('#gallery-page').textContent=(galleryIndex+1)+' / '+selectedWork.images.length;content.querySelector('[data-gallery="-1"]').disabled=galleryIndex===0;content.querySelector('[data-gallery="1"]').disabled=galleryIndex===selectedWork.images.length-1;
  }
  document.addEventListener('click',e=>{
    const work=e.target.closest('[data-work]');if(work){showWork(work.dataset.work,work);return;}
    const ft=e.target.closest('[data-featured]');if(ft){renderFeatured(ft.dataset.featured);return;}
    const ar=e.target.closest('[data-archive]');if(ar){archiveFilter=ar.dataset.archive;renderArchive();return;}
    const sv=e.target.closest('[data-skill-video]');if(sv){changeSkillVideo(Number(sv.dataset.skillVideo));return;}
    const gl=e.target.closest('[data-gallery]');if(gl){changeImage(Number(gl.dataset.gallery));return;}
    if(e.target.closest('.dialog-close')||e.target.closest('.dialog-project'))dialog.close();
  });
  root.addEventListener('input',e=>{if(e.target.id==='work-search'){query=e.target.value.trim().toLowerCase();renderArchive();}});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  dialog.addEventListener('close',()=>{content.querySelector('video')?.pause();content.innerHTML='';selectedWork=null;document.body.style.overflow='';if(lastTrigger?.isConnected)lastTrigger.focus();});
  dialog.addEventListener('keydown',e=>{if(selectedWork?.type==='images'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();changeImage(e.key==='ArrowLeft'?-1:1);}});
  window.addEventListener('hashchange',renderRoute);renderRoute();
})();

