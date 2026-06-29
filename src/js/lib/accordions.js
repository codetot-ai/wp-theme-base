/**
 * Accordion Component
 *
 * A11y-compliant accordion with keyboard navigation.
 *
 * Usage:
 *   import accordion from 'lib/accordions'
 *   accordion(document.querySelector('.my-accordion'))
 *
 * HTML structure expected:
 *   <div class="accordion">
 *     <button class="accordion__trigger"
 *             aria-expanded="false"
 *             aria-controls="accordion-panel-1">
 *       Title
 *     </button>
 *     <div class="accordion__panel"
 *          id="accordion-panel-1"
 *          role="region"
 *          aria-hidden="true">
 *       Content
 *     </div>
 *   </div>
 *
 * @package codetot
 */

import {
  selectAll,
  on,
  addClass,
  removeClass,
  setAttribute,
  getAttribute
} from './dom'
const TRIGGER_SELECTOR = '.accordion__trigger'
const PANEL_SELECTOR = '.accordion__panel'
const ACTIVE_CLASS = 'is-active'

/**
 * Initialize an accordion component.
 *
 * @param {HTMLElement} el      The accordion root element
 * @param {Object}       options
 * @param {boolean}      options.collapsible  Allow all panels to close (default: true)
 * @param {boolean}      options.multiExpand  Allow multiple panels open (default: false)
 * @param {string}       options.activeClass  Class for active state (default: 'is-active')
 * @return {Object} { destroy }
 */
export default (el, customOptions = {}) => {
  const options = {
    collapsible: true,
    multiExpand: false,
    activeClass: ACTIVE_CLASS,
    ...customOptions
  }

  const triggers = selectAll(TRIGGER_SELECTOR, el)
  const panels = selectAll(PANEL_SELECTOR, el)

  if (!triggers.length || !panels.length) return { destroy: () => {} }

  const getPanelId = (trigger) => getAttribute('aria-controls', trigger) || ''
  const getPanel = (trigger) => {
    const id = getPanelId(trigger)
    return id ? el.querySelector(`#${id}`) : null
  }

  const openPanel = (trigger) => {
    const panel = getPanel(trigger)
    if (!panel) return

    setAttribute('aria-expanded', 'true', trigger)
    setAttribute('aria-hidden', 'false', panel)
    addClass(options.activeClass, trigger)
    addClass(options.activeClass, panel)
  }

  const closePanel = (trigger) => {
    const panel = getPanel(trigger)
    if (!panel) return

    setAttribute('aria-expanded', 'false', trigger)
    setAttribute('aria-hidden', 'true', panel)
    removeClass(options.activeClass, trigger)
    removeClass(options.activeClass, panel)
  }

  const togglePanel = (trigger) => {
    const isOpen = getAttribute('aria-expanded', trigger) === 'true'

    if (!options.multiExpand) {
      // Close all other panels
      triggers.forEach((otherTrigger) => {
        if (otherTrigger !== trigger && getAttribute('aria-expanded', otherTrigger) === 'true') {
          closePanel(otherTrigger)
        }
      })
    }

    if (isOpen) {
      if (options.collapsible) {
        closePanel(trigger)
      }
    } else {
      openPanel(trigger)
    }
  }

  // Click handler
  const clickHandler = (e, trigger) => {
    e.preventDefault()
    togglePanel(trigger)
  }

  // Keyboard navigation
  const keydownHandler = (e, trigger) => {
    const index = triggers.indexOf(trigger)

    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault()
        togglePanel(trigger)
        break

      case 'ArrowDown':
        e.preventDefault()
        if (index < triggers.length - 1) {
          triggers[index + 1].focus()
        }
        break

      case 'ArrowUp':
        e.preventDefault()
        if (index > 0) {
          triggers[index - 1].focus()
        }
        break

      case 'Home':
        e.preventDefault()
        triggers[0].focus()
        break

      case 'End':
        e.preventDefault()
        triggers[triggers.length - 1].focus()
        break
    }
  }

  // Attach events
  on('click', clickHandler, triggers)
  on('keydown', keydownHandler, triggers)

  return {
    destroy: () => {
      triggers.forEach((t) => {
        t.removeEventListener('click', clickHandler)
        t.removeEventListener('keydown', keydownHandler)
      })
    }
  }
}
