/**
 * Modal Component
 *
 * A11y-compliant modal with focus trapping, ESC close, scroll lock.
 *
 * Usage:
 *   import createModal from 'lib/modal'
 *   const modal = createModal(document.getElementById('my-modal'))
 *   modal.open()
 *
 * HTML structure expected:
 *   <div class="modal" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="modal-title">
 *     <div class="modal__backdrop" data-modal-close></div>
 *     <div class="modal__container">
 *       <button class="modal__close" data-modal-close aria-label="Close">&times;</button>
 *       <div class="modal__content">
 *         <h2 id="modal-title">Title</h2>
 *         <p>Content</p>
 *       </div>
 *     </div>
 *   </div>
 *
 * @package codetot
 */

import {
  on,
  selectAll,
  addClass,
  removeClass,
  setAttribute,
  getAttribute
} from './dom'

const OPEN_CLASS = 'is-open'
const BODY_MODAL_OPEN_CLASS = 'has-modal-open'
const CLOSE_SELECTOR = '[data-modal-close]'
const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Create a modal instance.
 *
 * @param {HTMLElement} el      The modal root element
 * @param {Object}       options
 * @param {boolean}      options.closeOnBackdrop Click backdrop to close (default: true)
 * @param {boolean}      options.closeOnEscape   Press ESC to close (default: true)
 * @param {Function}     options.onOpen          Callback after open
 * @param {Function}     options.onClose         Callback after close
 * @return {Object} { open, close, toggle, destroy }
 */
export default (el, customOptions = {}) => {
  const options = {
    closeOnBackdrop: true,
    closeOnEscape: true,
    onOpen: () => {},
    onClose: () => {},
    ...customOptions
  }

  let previouslyFocused = null
  let listenerCleanup = []

  const getFocusableElements = () => selectAll(FOCUSABLE_SELECTOR, el)

  const focusFirst = () => {
    const focusable = getFocusableElements()
    if (focusable.length) {
      focusable[0].focus()
    }
  }

  const trapFocus = (e) => {
    if (e.key !== 'Tab') return

    const focusable = getFocusableElements()
    if (!focusable.length) {
      e.preventDefault()
      return
    }

    const first = focusable[0]
    const last = focusable[focusable.length - 1]

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault()
        last.focus()
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }

  const open = () => {
    previouslyFocused = document.activeElement

    setAttribute('aria-hidden', 'false', el)
    removeClass(OPEN_CLASS, el)
    // Force display
    el.style.display = ''

    // Lock body scroll
    document.body.classList.add(BODY_MODAL_OPEN_CLASS)

    // Focus first element
    requestAnimationFrame(() => focusFirst())

    // Attach focus trap
    document.addEventListener('keydown', trapFocus)
    listenerCleanup.push(() => document.removeEventListener('keydown', trapFocus))

    // ESC close
    if (options.closeOnEscape) {
      const escHandler = (e) => {
        if (e.key === 'Escape') {
          close()
        }
      }
      document.addEventListener('keydown', escHandler)
      listenerCleanup.push(() => document.removeEventListener('keydown', escHandler))
    }

    options.onOpen(el)
  }

  const close = () => {
    setAttribute('aria-hidden', 'true', el)
    addClass(OPEN_CLASS, el)
    el.style.display = 'none'

    // Restore scroll
    document.body.classList.remove(BODY_MODAL_OPEN_CLASS)

    // Restore focus
    if (previouslyFocused) {
      previouslyFocused.focus()
      previouslyFocused = null
    }

    // Cleanup listeners
    listenerCleanup.forEach((fn) => fn())
    listenerCleanup = []

    options.onClose(el)
  }

  const toggle = () => {
    if (getAttribute('aria-hidden', el) === 'false') {
      close()
    } else {
      open()
    }
  }

  // Click on close elements (backdrop, close buttons)
  if (options.closeOnBackdrop) {
    const closeEls = selectAll(CLOSE_SELECTOR, el)
    on('click', () => close(), closeEls)
  }

  return {
    open,
    close,
    toggle,
    destroy: () => {
      close()
      listenerCleanup.forEach((fn) => fn())
      listenerCleanup = []
    }
  }
}
