// generic normalize styles
import './normalize.css'
// global site css 
import './main.css'
// specific css for home page
import './eating-disorders.css'
// import some useful UX scripts
import { init } from './scripts';

// Ensure the DOM is fully loaded before running the script
document.addEventListener('DOMContentLoaded', init);

if (module.hot) {
    module.hot.accept();
}
