// generic normalize styles
import './normalize.css'
// global site css 
import './main.css'
// specific css for home page
import './nutritional-therapy.css'
import './arrow.css'
// import some useful UX scripts
import './carousel.css'
import { init, initScrollArrow } from './scripts';
import { initCarousels } from './carousel';

// Ensure the DOM is fully loaded before running the script
document.addEventListener('DOMContentLoaded', function () {
    init();
    initScrollArrow();
    initCarousels();
});

if (module.hot) {
    module.hot.accept();
}
