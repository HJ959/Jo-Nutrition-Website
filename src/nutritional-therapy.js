// generic normalize styles
import './normalize.css'
// global site css 
import './main.css'
// specific css for home page
import './nutritional-therapy.css'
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

const arrows = document.getElementById("arrow")
function arrowHider(event) {
    arrows.style.display = "none"    
}
document.addEventListener("scroll", arrowHider)

let timer;
document.addEventListener("scroll", function() {
    clearTimeout(timer);
    timer = setTimeout(arrowHider, 150);
});