import {
  addClass,
  removeClass,
  hasClass,
  toggleClass,
  append,
  prepend,
  appendHtml,
  createNodes,
  setAttribute,
  getAttribute,
  getData,
  setData,
  setStyle,
  getStyle,
  on,
  select,
  selectAll,
  remove,
  scrollTop,
  getScrollTop,
  inViewPort,
  closest,
  delegate,
  matches,
  ready,
  getNoScriptContent,
  loadNoscriptContent,
  onFocus,
  onBlur,
  onEscape,
  onEnter,
  loadScript,
  preventDefault,
  appendNode,
  triggerReflow,
  createElement,
  getChildren,
  getParent,
  getHeight,
  hide,
  setHeight,
  clickOrTouchStart,
  onPassive
} from '../dom'
import { jest } from '@jest/globals'

describe('dom', () => {
  let container

  beforeEach(() => {
    container = document.createElement('div')
    document.body.appendChild(container)
  })

  afterEach(() => {
    document.body.removeChild(container)
    container = null
  })

  describe('class manipulation', () => {
    test('addClass adds class to element', () => {
      const el = document.createElement('div')
      addClass('test-class', el)
      expect(el.classList.contains('test-class')).toBe(true)
    })

    test('removeClass removes class from element', () => {
      const el = document.createElement('div')
      el.classList.add('test-class')
      removeClass('test-class', el)
      expect(el.classList.contains('test-class')).toBe(false)
    })

    test('hasClass checks if element has class', () => {
      const el = document.createElement('div')
      el.classList.add('test-class')
      expect(hasClass('test-class', el)).toBe(true)
      expect(hasClass('other-class', el)).toBe(false)
    })

    test('toggleClass toggles class', () => {
      const el = document.createElement('div')
      toggleClass('test-class', el)
      expect(el.classList.contains('test-class')).toBe(true)
      toggleClass('test-class', el)
      expect(el.classList.contains('test-class')).toBe(false)
    })
  })

  describe('DOM manipulation', () => {
    test('append appends element', () => {
      const el = document.createElement('div')
      const child = document.createElement('span')
      append(el, child)
      expect(el.lastChild).toBe(child)
    })

    test('prepend prepends element', () => {
      const el = document.createElement('div')
      const child1 = document.createElement('span')
      const child2 = document.createElement('p')
      append(el, child1)
      prepend(el, child2)
      expect(el.firstChild).toBe(child2)
    })

    test('appendHtml appends HTML string', () => {
      const el = document.createElement('div')
      appendHtml(el, '<span>test</span>')
      expect(el.innerHTML).toBe('<span>test</span>')
    })

    test('createNodes creates elements from HTML string', () => {
      const nodes = createNodes('<div>1</div><div>2</div>')
      expect(nodes.length).toBe(2)
      expect(nodes[0].tagName).toBe('DIV')
      expect(nodes[1].tagName).toBe('DIV')
    })

    test('remove removes element from parent', () => {
      const el = document.createElement('div')
      const child = document.createElement('span')
      el.appendChild(child)
      remove(child)
      expect(el.contains(child)).toBe(false)
    })
  })

  describe('attributes', () => {
    test('setAttribute sets attribute', () => {
      const el = document.createElement('div')
      setAttribute('id', 'test-id', el)
      expect(el.getAttribute('id')).toBe('test-id')
    })

    test('getAttribute gets attribute', () => {
      const el = document.createElement('div')
      el.setAttribute('id', 'test-id')
      expect(getAttribute('id', el)).toBe('test-id')
    })

    test('setData sets data attribute', () => {
      const el = document.createElement('div')
      setData('test', 'value', el)
      expect(el.getAttribute('data-test')).toBe('value')
    })

    test('getData gets data attribute', () => {
      const el = document.createElement('div')
      el.setAttribute('data-test', 'value')
      expect(getData('test', el)).toBe('value')
    })
  })

  describe('styles', () => {
    test('setStyle sets style', () => {
      const el = document.createElement('div')
      setStyle('color', 'red', el)
      expect(el.style.color).toBe('red')
    })
  })

  describe('events', () => {
    test('on attaches event listener', () => {
      const el = document.createElement('div')
      const handler = jest.fn()
      on('click', handler, el)
      el.click()
      expect(handler).toHaveBeenCalled()
    })
  })

  describe('selection', () => {
    test('select selects single element', () => {
      container.innerHTML = '<div class="test"></div>'
      const el = select('.test', container)
      expect(el).not.toBeNull()
      expect(el.className).toBe('test')
    })

    test('selectAll selects all elements', () => {
      container.innerHTML = '<div class="test"></div><div class="test"></div>'
      const els = selectAll('.test', container)
      expect(els.length).toBe(2)
    })
  })

  describe('scrollTop', () => {
    test('scrolls window when no element given', () => {
      const spy = jest.spyOn(window, 'scrollTo').mockImplementation(() => {})

      scrollTop(500)

      expect(spy).toHaveBeenCalledWith({ top: 500, behavior: 'smooth' })
      spy.mockRestore()
    })

    test('sets scrollTop on element', () => {
      const el = document.createElement('div')

      scrollTop(300, undefined, el)

      expect(el.scrollTop).toBe(300)
    })

    test('calls callback after scroll', () => {
      const callback = jest.fn()
      const spy = jest.spyOn(window, 'scrollTo').mockImplementation(() => {})

      scrollTop(100, callback)

      expect(callback).toHaveBeenCalled()
      spy.mockRestore()
    })
  })

  describe('getScrollTop', () => {
    test('returns window scroll position by default', () => {
      Object.defineProperty(window, 'pageYOffset', {
        value: 150,
        configurable: true,
        writable: true
      })

      const result = getScrollTop()

      expect(result).toBe(150)
    })

    test('returns element scrollTop when element provided', () => {
      const el = document.createElement('div')
      el.scrollTop = 75

      expect(getScrollTop(el)).toBe(75)
    })
  })

  describe('inViewPort', () => {
    test('returns true when element is in viewport', () => {
      const el = document.createElement('div')
      jest.spyOn(el, 'getBoundingClientRect').mockReturnValue({
        top: 100,
        left: 0,
        right: 500,
        bottom: 300,
        height: 200,
        width: 500
      })

      expect(inViewPort(el)).toBe(true)
    })

    test('returns false when element is above viewport', () => {
      const el = document.createElement('div')
      jest.spyOn(el, 'getBoundingClientRect').mockReturnValue({
        top: -200,
        left: 0,
        right: 500,
        bottom: -100,
        height: 100,
        width: 500
      })

      expect(inViewPort(el)).toBe(false)
    })
  })

  describe('matches', () => {
    test('returns true when element matches selector', () => {
      const el = document.createElement('div')
      el.className = 'my-class'

      expect(matches('.my-class', el)).toBe(true)
    })

    test('returns false when element does not match selector', () => {
      const el = document.createElement('div')

      expect(matches('.nonexistent', el)).toBe(false)
    })
  })

  describe('closest', () => {
    test('finds closest ancestor matching selector', () => {
      container.innerHTML = '<div class="parent"><div class="child"><span class="target"></span></div></div>'
      const target = container.querySelector('.target')

      const result = closest('.child', target)

      expect(result).toBe(container.querySelector('.child'))
    })

    test('returns null when no ancestor matches', () => {
      container.innerHTML = '<div><span class="target"></span></div>'
      const target = container.querySelector('.target')

      const result = closest('.nonexistent', target)

      expect(result).toBeNull()
    })
  })

  describe('delegate', () => {
    test('handles event on matching child element', () => {
      container.innerHTML = '<div class="item"><button class="btn">Click</button></div>'
      const handler = jest.fn()

      delegate('click', handler, '.btn', container)

      const btn = container.querySelector('.btn')
      btn.click()

      expect(handler).toHaveBeenCalled()
    })

    test('does not fire handler on non-matching element', () => {
      container.innerHTML = '<div class="item"><span class="no-match">No</span></div>'
      const handler = jest.fn()

      delegate('click', handler, '.btn', container)

      const span = container.querySelector('span')
      span.click()

      expect(handler).not.toHaveBeenCalled()
    })
  })

  describe('ready', () => {
    test('calls function when DOM is already loaded', () => {
      Object.defineProperty(document, 'readyState', {
        value: 'complete',
        configurable: true
      })

      const fn = jest.fn()
      ready(fn)

      expect(fn).toHaveBeenCalled()

      Object.defineProperty(document, 'readyState', {
        value: 'loading',
        configurable: true
      })
    })
  })

  describe('getNoScriptContent', () => {
    test('extracts content from noscript element', () => {
      container.innerHTML = '<div><noscript>Lazy Content</noscript></div>'

      const content = getNoScriptContent(container)

      expect(content).toBe('Lazy Content')
    })

    test('returns empty string when el is null', () => {
      expect(getNoScriptContent(null)).toBe('')
    })
  })

  describe('loadNoscriptContent', () => {
    test('replaces noscript content with actual content', () => {
      container.innerHTML = '<div class="is-not-loaded"><noscript>New Content</noscript></div>'
      const el = container.querySelector('.is-not-loaded')

      loadNoscriptContent(el)

      expect(el.innerHTML).toBe('New Content')
      expect(el.classList.contains('is-not-loaded')).toBe(false)
    })

    test('does nothing when class is absent', () => {
      container.innerHTML = '<div><noscript>Content</noscript></div>'

      loadNoscriptContent(container)

      expect(container.querySelector('noscript')).not.toBeNull()
    })
  })

  describe('onFocus', () => {
    test('attaches focusin listener', () => {
      const el = document.createElement('input')
      const callback = jest.fn()

      onFocus(el, callback)

      el.dispatchEvent(new Event('focusin', { bubbles: true }))

      expect(callback).toHaveBeenCalledWith(el)
    })
  })

  describe('onBlur', () => {
    test('attaches focusout listener', () => {
      const el = document.createElement('input')
      const callback = jest.fn()

      onBlur(el, callback)

      el.dispatchEvent(new Event('focusout', { bubbles: true }))

      expect(callback).toHaveBeenCalledWith(el)
    })
  })

  describe('onEscape', () => {
    test('calls callback on Escape key', () => {
      const el = document.createElement('div')
      const callback = jest.fn()

      onEscape(el, callback)

      el.dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape' }))

      expect(callback).toHaveBeenCalledWith(el)
    })

    test('does not call callback on other keys', () => {
      const el = document.createElement('div')
      const callback = jest.fn()

      onEscape(el, callback)

      el.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' }))

      expect(callback).not.toHaveBeenCalled()
    })
  })

  describe('onEnter', () => {
    test('calls callback on Enter key', () => {
      const el = document.createElement('div')
      const callback = jest.fn()

      onEnter(el, callback)

      el.dispatchEvent(new KeyboardEvent('keyup', { key: '13' }))

      expect(callback).toHaveBeenCalledWith(el)
    })
  })

  describe('loadScript', () => {
    test('creates and appends a script element, resolves on load', async () => {
      const appendSpy = jest.spyOn(document.body, 'appendChild').mockImplementation(el => {
        if (el.onload) el.onload()
        return el
      })

      const promise = loadScript('https://example.com/test.js')

      const tag = appendSpy.mock.calls[0][0]
      expect(tag.src).toBe('https://example.com/test.js')

      await expect(promise).resolves.toBeUndefined()

      appendSpy.mockRestore()
    })
  })

  describe('preventDefault', () => {
    test('prevents default event behavior', () => {
      const event = new Event('click')
      const spy = jest.spyOn(event, 'preventDefault')

      const result = preventDefault(event)

      expect(spy).toHaveBeenCalled()
      expect(result).toBe(event)
    })
  })

  describe('appendNode', () => {
    test('inserts node after a reference element', () => {
      container.innerHTML = '<div class="first"></div><div class="last"></div>'
      const ref = container.querySelector('.first')
      const newNode = document.createElement('div')
      newNode.className = 'middle'

      appendNode(ref, newNode)

      expect(container.children[1].className).toBe('middle')
    })
  })

  describe('triggerReflow', () => {
    test('triggers reflow by accessing offsetHeight', () => {
      const el = document.createElement('div')

      const result = triggerReflow(el)

      expect(result).toBe(el)
    })
  })

  describe('createElement', () => {
    test('creates an element with given tag', () => {
      const el = createElement('span')

      expect(el.tagName).toBe('SPAN')
    })
  })

  describe('getChildren', () => {
    test('returns children as array', () => {
      container.innerHTML = '<div>1</div><div>2</div>'

      const children = getChildren(container)

      expect(Array.isArray(children)).toBe(true)
      expect(children.length).toBe(2)
    })
  })

  describe('getParent', () => {
    test('returns parent node', () => {
      const child = document.createElement('div')
      container.appendChild(child)

      expect(getParent(child)).toBe(container)
    })
  })

  describe('hide', () => {
    test('sets display to none', () => {
      const el = document.createElement('div')

      hide(el)

      expect(el.style.display).toBe('none')
    })
  })

  describe('clickOrTouchStart', () => {
    test('returns click when no touch support', () => {
      Object.defineProperty(document, 'documentElement', {
        value: {},
        configurable: true
      })

      const result = clickOrTouchStart()

      expect(result).toBe('click')
    })
  })

  describe('onPassive', () => {
    test('attaches passive event listener', () => {
      const el = document.createElement('div')
      const handler = jest.fn()

      onPassive('scroll', handler, el)

      el.dispatchEvent(new Event('scroll'))

      expect(handler).toHaveBeenCalled()
    })
  })
})
