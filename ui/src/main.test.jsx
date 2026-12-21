import { createRoot } from 'react-dom/client'

jest.mock('react-dom/client', () => ({
  createRoot: jest.fn(() => ({ render: jest.fn() })),
}))

describe('main entry point', () => {
  it('mounts the app into the #root element', () => {
    document.body.innerHTML = '<div id="root"></div>'
    const rootEl = document.getElementById('root')

    jest.isolateModules(() => {
      require('./main.jsx')
    })

    expect(createRoot).toHaveBeenCalledWith(rootEl)
    const root = createRoot.mock.results[0].value
    expect(root.render).toHaveBeenCalledTimes(1)
  })
})
