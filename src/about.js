// generic normalize styles
import './normalize.css'
// global site css 
import './main.css'
// specific css for about page
import './about.css'
import './arrow.css'
// import some useful UX scripts
import { init, initScrollArrow } from './scripts';

// Ensure the DOM is fully loaded before running the script
document.addEventListener('DOMContentLoaded', function () {
    init();
    initScrollArrow();
});

if (module.hot) {
    module.hot.accept();
}
