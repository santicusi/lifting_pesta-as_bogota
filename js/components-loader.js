/* ============================================================
   components-loader.js
   Carga modular de navbar, footer y WhatsApp vía fetch().
   Incluye fix CORS (file://): se inicializa la interactividad
   con un setTimeout de 50ms tras Promise.allSettled().
   Recomendado abrir con Live Server para evitar bloqueos.
   ============================================================ */

async function inject(slotId, file){
  const slot = document.getElementById(slotId);
  if(!slot) return;
  try{
    const res = await fetch(file);
    if(!res.ok) throw new Error(res.status);
    slot.innerHTML = await res.text();
  }catch(e){
    console.warn('No se pudo cargar', file, '· usa Live Server si abres con file://', e);
  }
}

function initNav(){
  const nav = document.getElementById('nav');
  const burger = document.getElementById('navBurger');
  const menu = document.getElementById('navMenu');

  // Scroll: fondo sólido al bajar
  const onScroll = () => {
    if(!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  // Menú móvil
  if(burger && menu){
    burger.addEventListener('click', () => {
      burger.classList.toggle('open');
      menu.classList.toggle('open');
      document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
    });
    // Cerrar al hacer clic en un enlace final
    menu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', e => {
        const parent = a.closest('.has-sub');
        // En móvil, primer toque a categoría abre submenú
        if(parent && a.classList.contains('nav__link') && window.innerWidth <= 980 && !parent.classList.contains('open-sub')){
          e.preventDefault();
          parent.classList.add('open-sub');
          return;
        }
        burger.classList.remove('open');
        menu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // Marcar enlace activo
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link').forEach(l => {
    const href = l.getAttribute('href');
    if(href === path) l.classList.add('active');
  });
}

function initReveal(){
  const els = document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){ els.forEach(e=>e.classList.add('in')); return; }
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target);} });
  },{threshold:.12, rootMargin:'0px 0px -8% 0px'});
  els.forEach(e=>io.observe(e));
}

document.addEventListener('DOMContentLoaded', () => {
  Promise.allSettled([
    inject('navbar-slot','navbar.html'),
    inject('footer-slot','footer.html'),
    inject('wa-slot','whatsapp.html')
  ]).then(() => {
    // Fix CORS: pequeño delay antes de inicializar interactividad
    setTimeout(() => {
      initNav();
      initReveal();
    }, 50);
  });
});
