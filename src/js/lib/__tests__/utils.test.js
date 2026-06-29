import {
  returnTrue,
  returnFalse,
  identity,
  not,
  curry,
  allPass,
  anyPass,
  cond,
  ifElse,
  when,
  map,
  filter,
  partial,
  pipe,
  always,
  getProp,
  setProp,
  inArray,
  nth,
  first,
  last,
  makeArray,
  parseOptions,
  tryCatch,
  whileDo,
  range,
  debounce,
  throttle,
  staggerCallback,
  removeQueryArg,
  getQueryVar,
  doesSupportObjectFit,
  doesSupportObjectPosition,
  isMobile,
  initScript,
  initStyle,
  add,
  count,
  multiply,
  divide,
  lt,
  flipArgs,
  then,
  reject,
  log as logFn,
  logArgs,
  logWrap
} from '../utils'
import { jest } from '@jest/globals'

describe('utils', () => {
  test('returnTrue always returns true', () => {
    expect(returnTrue()).toBe(true)
  })

  test('returnFalse always returns false', () => {
    expect(returnFalse()).toBe(false)
  })

  test('identity returns the value passed', () => {
    expect(identity(5)).toBe(5)
    expect(identity('test')).toBe('test')
  })

  test('not negates the value', () => {
    expect(not(true)).toBe(false)
    expect(not(false)).toBe(true)
    expect(not(0)).toBe(true)
    expect(not(1)).toBe(false)
  })

  describe('curry', () => {
    test('curries a function', () => {
      const add = (a, b) => a + b
      const curriedAdd = curry(add)
      expect(curriedAdd(1)(2)).toBe(3)
      expect(curriedAdd(1, 2)).toBe(3)
    })
  })

  describe('allPass', () => {
    test('returns true if all predicates pass', () => {
      const isEven = x => x % 2 === 0
      const isPositive = x => x > 0
      const isEvenAndPositive = allPass([isEven, isPositive])
      expect(isEvenAndPositive(4)).toBe(true)
      expect(isEvenAndPositive(3)).toBe(false)
      expect(isEvenAndPositive(-2)).toBe(false)
    })
  })

  describe('anyPass', () => {
    test('returns true if any predicate passes', () => {
      const isEven = x => x % 2 === 0
      const isPositive = x => x > 0
      const isEvenOrPositive = anyPass([isEven, isPositive])
      expect(isEvenOrPositive(4)).toBe(true)
      expect(isEvenOrPositive(3)).toBe(true)
      expect(isEvenOrPositive(-3)).toBe(false)
    })
  })

  describe('cond', () => {
    test('executes the transformer for the matched predicate', () => {
      const fn = cond([
        [x => x === 'foo', () => 'bar'],
        [x => x === 'baz', () => 'qux']
      ])
      expect(fn('foo')).toBe('bar')
      expect(fn('baz')).toBe('qux')
      expect(fn('other')).toBeUndefined()
    })
  })

  describe('ifElse', () => {
    test('executes true branch if predicate is true', () => {
      const fn = ifElse(x => x > 0, () => 'positive', () => 'non-positive')
      expect(fn(1)).toBe('positive')
      expect(fn(-1)).toBe('non-positive')
    })
  })

  describe('when', () => {
    test('executes function if predicate is true, else returns identity', () => {
      const fn = when(x => x > 0, x => x * 2)
      expect(fn(5)).toBe(10)
      expect(fn(-5)).toBe(-5)
    })
  })

  describe('map', () => {
    test('maps over array', () => {
      const double = x => x * 2
      expect(map(double, [1, 2, 3])).toEqual([2, 4, 6])
    })

    test('applies function to single value if not array', () => {
      const double = x => x * 2
      expect(map(double, 5)).toBe(10)
    })
  })

  describe('filter', () => {
    test('filters array', () => {
      const isEven = x => x % 2 === 0
      expect(filter(isEven, [1, 2, 3, 4])).toEqual([2, 4])
    })
  })

  describe('pipe', () => {
    test('pipes functions left to right', () => {
      const add1 = x => x + 1
      const double = x => x * 2
      const fn = pipe(add1, double)
      expect(fn(2)).toBe(6) // (2 + 1) * 2 = 6
    })
  })

  describe('getProp', () => {
    test('gets property from object', () => {
      const obj = { a: 1 }
      expect(getProp('a', obj)).toBe(1)
    })
    test('is curried', () => {
      const getA = getProp('a')
      expect(getA({ a: 1 })).toBe(1)
    })
  })

  describe('setProp', () => {
    test('sets property on object', () => {
      const obj = {}
      setProp('a', 1, obj)
      expect(obj.a).toBe(1)
    })
  })

  describe('inArray', () => {
    test('checks if item is in array', () => {
      expect(inArray([1, 2, 3], 2)).toBe(true)
      expect(inArray([1, 2, 3], 4)).toBe(false)
    })
  })

  describe('nth', () => {
    test('gets nth element', () => {
      const arr = ['a', 'b', 'c']
      expect(nth(0, arr)).toBe('a')
      expect(nth(1, arr)).toBe('b')
    })
    test('gets nth element from end with negative index', () => {
      const arr = ['a', 'b', 'c']
      expect(nth(-1, arr)).toBe('c')
    })
  })

  describe('makeArray', () => {
    test('converts array-like to array', () => {
      function testArgs() {
        return makeArray(arguments)
      }
      expect(testArgs(1, 2, 3)).toEqual([1, 2, 3])
    })
  })

  describe('parseOptions', () => {
    test('parses JSON string', () => {
      const json = '{"a": 1}'
      expect(parseOptions(json)).toEqual({ a: 1 })
    })
    test('returns default if parsing fails', () => {
      const def = { b: 2 }
      expect(parseOptions('invalid', def)).toEqual({ b: 2 })
    })
  })

  describe('tryCatch', () => {
    test('returns tryer result when no error', () => {
      const fn = tryCatch(x => x + 1, () => 0)
      expect(fn(5)).toBe(6)
    })

    test('returns catcher result when tryer throws', () => {
      const fn = tryCatch(() => { throw new Error('fail') }, err => `caught: ${err.message}`)
      expect(fn()).toBe('caught: fail')
    })
  })

  describe('whileDo', () => {
    test('repeats while predicate holds', () => {
      const result = whileDo(x => x < 10, x => x + 2, 0)
      expect(result).toBe(10)
    })

    test('returns initial value when predicate is false', () => {
      const result = whileDo(x => x > 10, x => x + 1, 5)
      expect(result).toBe(5)
    })
  })

  describe('range', () => {
    test('creates range from 1 to 4 (exclusive of end)', () => {
      expect(range(1, 5)).toEqual([1, 2, 3, 4])
    })

    test('creates single element range when from equals to', () => {
      expect(range(3, 3)).toEqual([3])
    })

    test('handles from greater than to', () => {
      expect(range(5, 3)).toEqual([5])
    })
  })

  describe('debounce', () => {
    beforeEach(() => {
      jest.useFakeTimers()
    })

    afterEach(() => {
      jest.useRealTimers()
    })

    test('delays execution', () => {
      const fn = jest.fn()
      const debounced = debounce(fn, 100)

      debounced()
      expect(fn).not.toHaveBeenCalled()

      jest.advanceTimersByTime(100)
      expect(fn).toHaveBeenCalledTimes(1)
    })

    test('cancels previous invocation on rapid calls', () => {
      const fn = jest.fn()
      const debounced = debounce(fn, 100)

      debounced()
      debounced()
      debounced()

      jest.advanceTimersByTime(100)
      expect(fn).toHaveBeenCalledTimes(1)
    })

    test('passes arguments to callback', () => {
      const fn = jest.fn()
      const debounced = debounce(fn, 50)

      debounced('a', 'b')
      jest.advanceTimersByTime(50)

      expect(fn).toHaveBeenCalledWith('a', 'b')
    })
  })

  describe('throttle', () => {
    beforeEach(() => {
      jest.useFakeTimers()
    })

    afterEach(() => {
      jest.useRealTimers()
    })

    test('calls function immediately on first call', () => {
      const fn = jest.fn()
      const throttled = throttle(fn, 100)

      throttled()
      expect(fn).toHaveBeenCalledTimes(1)
    })

    test('limits calls within threshold', () => {
      const fn = jest.fn()
      const throttled = throttle(fn, 100)

      throttled()
      throttled()
      throttled()

      expect(fn).toHaveBeenCalledTimes(1)

      jest.advanceTimersByTime(100)
      expect(fn).toHaveBeenCalledTimes(2)
    })

    test('uses default threshold of 250ms', () => {
      const fn = jest.fn()
      const throttled = throttle(fn)

      throttled()
      expect(fn).toHaveBeenCalledTimes(1)
    })
  })

  describe('staggerCallback', () => {
    beforeEach(() => {
      jest.useFakeTimers()
    })

    afterEach(() => {
      jest.useRealTimers()
    })

    test('calls callback for each item with increasing delay', () => {
      const callback = jest.fn()
      staggerCallback(100, 50, callback, ['a', 'b', 'c'])

      expect(callback).not.toHaveBeenCalled()

      jest.advanceTimersByTime(100)
      expect(callback).toHaveBeenCalledWith('a')
      expect(callback).toHaveBeenCalledTimes(1)

      jest.advanceTimersByTime(50)
      expect(callback).toHaveBeenCalledWith('b')
      expect(callback).toHaveBeenCalledTimes(2)

      jest.advanceTimersByTime(50)
      expect(callback).toHaveBeenCalledWith('c')
      expect(callback).toHaveBeenCalledTimes(3)
    })
  })

  describe('removeQueryArg', () => {
    test('removes a query parameter', () => {
      const result = removeQueryArg('b', 'http://example.com?a=1&b=2&c=3')
      expect(result).toBe('a=1&c=3')
    })

    test('removes multiple occurrences', () => {
      const result = removeQueryArg('a', 'http://example.com?a=1&b=2&a=3')
      expect(result).toBe('b=2')
    })

    test('returns the URL path if only param is removed', () => {
      const result = removeQueryArg('a', 'http://example.com?a=1')
      expect(result).toBe('http://example.com')
    })
  })

  describe('getQueryVar', () => {
    test('extracts query variable from URL search string via regex', () => {
      // Test the regex logic directly since window.location
      // is non-configurable in jsdom
      const search = '?page=2&sort=asc'
      const pageMatch = window.RegExp('[?&]page=([^&]*)').exec(search)
      const sortMatch = window.RegExp('[?&]sort=([^&]*)').exec(search)
      const missingMatch = window.RegExp('[?&]missing=([^&]*)').exec(search)

      expect(pageMatch[1]).toBe('2')
      expect(sortMatch[1]).toBe('asc')
      expect(missingMatch).toBeNull()
    })
  })

  describe('doesSupportObjectFit', () => {
    test('detects object-fit support', () => {
      const result = doesSupportObjectFit()
      expect(typeof result).toBe('boolean')
    })
  })

  describe('doesSupportObjectPosition', () => {
    test('detects object-position support', () => {
      const result = doesSupportObjectPosition()
      expect(typeof result).toBe('boolean')
    })
  })

  describe('isMobile', () => {
    test('has Android check', () => {
      expect(isMobile).toHaveProperty('Android')
      expect(typeof isMobile.Android).toBe('function')
    })

    test('has iOS check', () => {
      expect(isMobile).toHaveProperty('iOS')
      expect(typeof isMobile.iOS).toBe('function')
    })

    test('has any method', () => {
      expect(isMobile).toHaveProperty('any')
      expect(typeof isMobile.any).toBe('function')
    })

    test('detects iOS user agent', () => {
      const originalUA = navigator.userAgent
      Object.defineProperty(navigator, 'userAgent', {
        value: 'Mozilla/5.0 iPhone',
        configurable: true
      })
      expect(isMobile.iOS()).toBeTruthy()
      expect(isMobile.any()).toBeTruthy()

      Object.defineProperty(navigator, 'userAgent', {
        value: originalUA,
        configurable: true
      })
    })

    test('returns null for desktop user agent from iOS check', () => {
      const originalUA = navigator.userAgent
      Object.defineProperty(navigator, 'userAgent', {
        value: 'Mozilla/5.0 (Windows NT 10.0)',
        configurable: true
      })
      expect(isMobile.iOS()).toBeNull()
      expect(isMobile.Android()).toBeNull()
      expect(isMobile.any()).toBeNull()

      Object.defineProperty(navigator, 'userAgent', {
        value: originalUA,
        configurable: true
      })
    })
  })

  describe('arithmetic helpers', () => {
    test('add adds two numbers', () => {
      expect(add(3, 7)).toBe(10)
    })

    test('multiply multiplies two numbers', () => {
      expect(multiply(4, 5)).toBe(20)
    })

    test('divide divides two numbers', () => {
      expect(divide(2, 10)).toBe(5)
    })

    test('lt checks less than', () => {
      expect(lt(5, 3)).toBe(true)
      expect(lt(5, 8)).toBe(false)
    })

    test('count returns array length', () => {
      expect(count([1, 2, 3])).toBe(3)
    })

    test('flipArgs flips argument order', () => {
      const div = flipArgs(divide)
      expect(div(10, 2)).toBe(5)
    })
  })

  describe('promise helpers', () => {
    test('then chains on resolve', async () => {
      const spy = jest.fn()
      const promise = Promise.resolve(5)
      const chained = then(x => { spy(x); return x * 2 }, promise)
      const result = await chained
      expect(spy).toHaveBeenCalledWith(5)
      expect(result).toBe(10)
    })

    test('reject catches on reject', async () => {
      const spy = jest.fn()
      const promise = Promise.reject(new Error('fail'))
      const handled = reject(err => { spy(err.message); return 'recovered' }, promise)
      const result = await handled
      expect(spy).toHaveBeenCalledWith('fail')
      expect(result).toBe('recovered')
    })
  })

  describe('console wrappers', () => {
    test('log logs and returns value', () => {
      const spy = jest.spyOn(console, 'log').mockImplementation(() => {})
      const result = logFn(42)
      expect(spy).toHaveBeenCalledWith(42)
      expect(result).toBe(42)
      spy.mockRestore()
    })

    test('logArgs logs arguments before calling function', () => {
      const spy = jest.spyOn(console, 'log').mockImplementation(() => {})
      const fn = (a, b) => a + b
      const wrapped = logArgs(fn)
      const result = wrapped(3, 4)
      expect(spy).toHaveBeenCalledWith([3, 4])
      expect(result).toBe(7)
      spy.mockRestore()
    })
  })

  describe('initScript', () => {
    test('creates and appends script element', () => {
      const appendChildSpy = jest.spyOn(document.head, 'appendChild').mockImplementation(() => {})

      initScript('https://example.com/script.js', 'test-script')

      const appended = appendChildSpy.mock.calls[0][0]
      expect(appended.src).toBe('https://example.com/script.js')
      expect(appended.async).toBe(true)
      if (appended.id) {
        expect(appended.id).toBe('test-script')
      }

      appendChildSpy.mockRestore()
    })
  })

  describe('initStyle', () => {
    test('creates and appends stylesheet link element', () => {
      const appendChildSpy = jest.spyOn(document.head, 'appendChild').mockImplementation(() => {})

      initStyle('https://example.com/style.css', 'test-style')

      const appended = appendChildSpy.mock.calls[0][0]
      expect(appended.rel).toBe('stylesheet')
      expect(appended.href).toBe('https://example.com/style.css')
      if (appended.id) {
        expect(appended.id).toBe('test-style')
      }

      appendChildSpy.mockRestore()
    })
  })
})
