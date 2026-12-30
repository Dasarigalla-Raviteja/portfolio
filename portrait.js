(() => {
  const hero = document.querySelector('.hero')
  const replay = hero.querySelector('.replay')
  replay.hidden = false
  replay.addEventListener('click', () => {
    window.scrollTo({top: 0, behavior: 'instant'})
    hero.classList.add('reset')
    void hero.offsetWidth
    hero.classList.remove('reset')
  })
})()
