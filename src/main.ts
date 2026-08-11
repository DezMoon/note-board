import './styles.css'

if (import.meta.env.DEV) {
  const { worker } = await import('./mocks/browser')
  await worker.start({ onUnhandledRequest: 'bypass' })
}

// Import the note-board component AFTER MSW has started,
// so that the component's connectedCallback fetch happens against the mock.
import './note-board/note-board.js'
