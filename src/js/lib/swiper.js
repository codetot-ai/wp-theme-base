/**
 * Swiper Component Wrapper
 *
 * Wraps the Swiper library with a clean API. Only imports Swiper
 * when this module is used — if no block imports it, Vite tree-shakes
 * the entire Swiper dependency from the production bundle.
 *
 * Usage:
 *   import createSwiper from 'lib/swiper'
 *   const swiper = createSwiper('.my-slider', { loop: true, autoplay: true })
 *   swiper.destroy()
 *
 * HTML structure expected:
 *   <div class="swiper">
 *     <div class="swiper-wrapper">
 *       <div class="swiper-slide">Slide 1</div>
 *       <div class="swiper-slide">Slide 2</div>
 *     </div>
 *     <div class="swiper-pagination"></div>
 *     <div class="swiper-button-prev"></div>
 *     <div class="swiper-button-next"></div>
 *   </div>
 *
 * @package codetot
 */

import Swiper from 'swiper'

/**
 * Initialize a Swiper slider.
 *
 * @param {string|HTMLElement} el           CSS selector or element
 * @param {Object}              userOptions  Swiper configuration overrides
 * @return {Object} { swiper, destroy }
 */
export default (el, userOptions = {}) => {
  if (!el) return { swiper: null, destroy: () => {} }

  const defaultOptions = {
    speed: 400,
    spaceBetween: 0,
    slidesPerView: 1,
    watchSlidesProgress: true,
    observer: true,
    observeParents: true,
  }

  const options = { ...defaultOptions, ...userOptions }

  const swiper = new Swiper(el, options)

  return {
    swiper,
    destroy: () => {
      if (swiper && swiper.destroy) {
        swiper.destroy(true, false)
      }
    }
  }
}
