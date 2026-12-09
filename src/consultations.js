// generic normalize styles
import './normalize.css'
// global site css 
import './main.css'
// specific css for about page
import './consultations.css'
import './arrow.css'
// import some useful UX scripts
import './carousel.css'
import { init } from './scripts';
import { initCarousels } from './carousel';

// Ensure the DOM is fully loaded before running the script
document.addEventListener('DOMContentLoaded', function () {
    init();
    initCarousels();
});

if (module.hot) {
    module.hot.accept();
}

const arrows = document.getElementById("arrow");
let _scrollTimer;
document.addEventListener("scroll", function () {
  clearTimeout(_scrollTimer);
  _scrollTimer = setTimeout(() => {
    if (arrows) arrows.style.display = "none";
  }, 150);
});
