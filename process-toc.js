(() => {
  const wide = matchMedia('(min-width:1280px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const labels = {ko:'제작 과정',en:'Process',ja:'制作過程'};
  for (const page of document.querySelectorAll('.detail-page')) {
    const panel = document.createElement('details');
    panel.className = 'process-toc'; panel.hidden = true;
    const summary = document.createElement('summary');
    const nav = document.createElement('nav');
    const list = document.createElement('ol');
    nav.append(list); panel.append(summary,nav); document.body.append(panel);
    let headings=[], links=[], signature='', frame=0;
    function highlight() {
      if(panel.hidden || !headings.length) return;
      const line=page.getBoundingClientRect().top+Math.min(180,page.clientHeight*.22);
      let active=0;
      headings.forEach((h,i)=>{if(h.getBoundingClientRect().top<=line)active=i;});
      if(page.scrollTop>0 && page.scrollTop+page.clientHeight>=page.scrollHeight-3)active=headings.length-1;
      links.forEach((link,i)=>{if(i===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
    }
    function rebuild() {
      frame=0;
      const visible=page.classList.contains('is-open');
      const lang=document.documentElement.lang || 'en';
      const title=labels[lang] || labels.en;
      summary.textContent=title;nav.setAttribute('aria-label',title);
      headings=[...page.querySelectorAll('.detail-chapter h2,.qc-step h2')].filter(h=>h.textContent.trim());
      panel.hidden=!visible || !headings.length;
      if(page.classList.contains('has-process-toc')===panel.hidden)page.classList.toggle('has-process-toc',!panel.hidden);
      const next=lang+'|'+headings.map(h=>h.textContent).join('|');
      if(next!==signature || headings.some((h,i)=>h.id!==page.id+'-process-'+i)) {
        signature=next;list.replaceChildren();links=[];
        headings.forEach((heading,i)=>{
          heading.id=page.id+'-process-'+i;
          const li=document.createElement('li'),link=document.createElement('a');
          link.href='#'+heading.id;link.textContent=heading.textContent.trim();link.title=link.textContent;
          link.addEventListener('click',event=>{
            event.preventDefault();
            const target=headings[i];if(!target)return;
            if(!wide.matches)panel.open=false;
            target.setAttribute('tabindex','-1');target.focus({preventScroll:true});
            page.scrollTo({top:page.scrollTop+target.getBoundingClientRect().top-page.getBoundingClientRect().top-(wide.matches?35:88),behavior:reduced.matches?'instant':'smooth'});
          });
          li.append(link);list.append(li);links.push(link);
        });
        panel.open=wide.matches;
      }
      highlight();
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(rebuild);}
    new MutationObserver(schedule).observe(page,{subtree:true,childList:true,characterData:true});
    new MutationObserver(schedule).observe(page,{attributes:true,attributeFilter:['class','aria-hidden']});
    new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    page.addEventListener('scroll',highlight,{passive:true});
    wide.addEventListener('change',()=>{panel.open=wide.matches;highlight();});
    panel.addEventListener('keydown',event=>{if(event.key==='Escape'&&!wide.matches){event.stopPropagation();panel.open=false;summary.focus();}});
    window.addEventListener('resize',highlight,{passive:true});
    rebuild();
  }
})();
