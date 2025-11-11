import "@testing-library/jest-dom"

// Polyfill mínimo para Radix/ResizeObserver en JSDOM
class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// @ts-ignore
global.ResizeObserver = ResizeObserver
