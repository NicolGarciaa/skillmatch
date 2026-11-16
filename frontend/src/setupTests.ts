import "@testing-library/jest-dom/vitest";

/**
 * jsdom no implementa matchMedia ni ResizeObserver y Material UI los consulta
 * para sus puntos de corte y algunos componentes responsivos.
 */
Object.defineProperty(window, "matchMedia", {
  writable: true,
  configurable: true,
  value: (consulta: string) => ({
    matches: false,
    media: consulta,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  }),
});

class ObservadorRedimensionamiento {
  observe() {}
  unobserve() {}
  disconnect() {}
}

if (!("ResizeObserver" in globalThis)) {
  Object.defineProperty(globalThis, "ResizeObserver", {
    writable: true,
    configurable: true,
    value: ObservadorRedimensionamiento,
  });
}
